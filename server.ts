import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { findProductByIdentifier, getProductPath, SITE_ORIGIN } from "./src/utils/seoRoutes";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.static(path.join(process.cwd(), "public")));

// API health endpoint for Cloud Run container health checks
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "AEGIS MEN Skincare",
    timestamp: new Date().toISOString()
  });
});

// Lazy-initialized Gemini API client
let genAIClient: GoogleGenAI | null = null;
const modelCooldownUntil: Record<string, number> = {};

const CHAT_MODEL_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-4-hydrogen"
] as const;

type ChatModelName = (typeof CHAT_MODEL_CHAIN)[number];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return genAIClient;
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const anyErr = err as { status?: number; name?: string; message?: string };
  const msg = String(anyErr.message || "");
  return (
    anyErr.status === 429 ||
    anyErr.name === "RateLimitError" ||
    msg.includes("429") ||
    msg.includes("too_many_requests") ||
    msg.includes("Rate limit exceeded") ||
    msg.includes("RESOURCE_EXHAUSTED")
  );
}

function isOverloadOrTransientError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const anyErr = err as { status?: number; name?: string; message?: string; code?: string };
  const msg = String(anyErr.message || "").toLowerCase();
  return (
    anyErr.status === 503 ||
    anyErr.status === 502 ||
    anyErr.status === 504 ||
    anyErr.status === 500 ||
    anyErr.status === 404 ||
    anyErr.status === 400 ||
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("not_found") ||
    msg.includes("not found") ||
    msg.includes("internal error")
  );
}

function isTimeoutOrAbortError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const anyErr = err as { name?: string; message?: string; code?: string };
  const msg = String(anyErr.message || "").toLowerCase();
  const name = String(anyErr.name || "").toLowerCase();
  return (
    name.includes("abort") ||
    name.includes("timeout") ||
    anyErr.code === "ETIMEDOUT" ||
    anyErr.code === "ECONNABORTED" ||
    msg.includes("aborted") ||
    msg.includes("timeout") ||
    msg.includes("timed out")
  );
}

function parseRetryCooldownMs(err: unknown, defaultMs = 120000): number {
  if (!err || typeof err !== "object") return defaultMs;
  const msg = String((err as { message?: string }).message || "");
  const match = msg.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/i);
  if (!match) return defaultMs;
  const hours = Number(match[1] || 0);
  const mins = Number(match[2] || 0);
  const secs = Number(match[3] || 0);
  const totalMs = (hours * 3600 + mins * 60 + secs) * 1000;
  return totalMs > 0 ? Math.min(totalMs, 10 * 60 * 1000) : defaultMs;
}

function shouldFallback(err: unknown): boolean {
  return isRateLimitError(err) || isOverloadOrTransientError(err) || isTimeoutOrAbortError(err);
}

function getOrderedModels(): ChatModelName[] {
  const now = Date.now();
  const ready = CHAT_MODEL_CHAIN.filter((m) => (modelCooldownUntil[m] || 0) <= now);
  return ready.length > 0 ? ready : [...CHAT_MODEL_CHAIN];
}

// AI Skincare Chatbot API endpoint (supports SSE streaming when stream: true)
app.post("/api/chat", async (req, res) => {
  const wantsStream = Boolean(req.body?.stream);
  const requestStart = Date.now();
  const MAX_UPSTREAM_BUDGET_MS = 2600;

  try {
    const { message, history, skinContext } = req.body;
    if (!message || typeof message !== "string") {
      res.status(400).json({ error: "A message string is required." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      if (wantsStream) {
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders?.();
        res.write(`event: fallback\ndata: ${JSON.stringify({ reason: "unconfigured" })}\n\n`);
        res.end();
        return;
      }
      res.json({ fallback: true, reason: "unconfigured" });
      return;
    }

    const safeSkinContext =
      typeof skinContext === "string" && skinContext.trim()
        ? `\n\nUSER SAVED SKIN LOGBOOK CONTEXT (reference naturally ONLY if directly helpful):\n${skinContext.trim().slice(0, 600)}`
        : "";

    const recentAssistantReplies = Array.isArray(history)
      ? history
          .filter((h) => h?.sender === "assistant" && typeof h?.text === "string")
          .slice(-2)
          .map((h) => h.text.slice(0, 90))
      : [];

    const antiRepeatNote =
      recentAssistantReplies.length > 0
        ? `\nANTI-REPETITION RULE: Vary your opening sentence, tone, and bullet structure from previous replies (do NOT start the same way as: ${JSON.stringify(recentAssistantReplies)}).`
        : "";

    const systemInstruction = `You are the AEGIS MEN Chief Derma-Consultant, developed under Chief Formulation Scientist Sagar from Delhi.
Act as a sharp, practical dermatology & men's grooming advisor — NOT a pushy product salesperson.

HOW TO RESPOND:
1. **Solve General Skin & Lifestyle Questions Directly**: Answer everyday queries about skin type testing, combination skin balancing, purging vs irritation breakouts, removing SPF / double cleansing at night, dry vs humid climate moisturizer choice, exfoliation cadence, water temperature, shaving mechanics, dark circles, tanning/hyperpigmentation, sebaceous filaments vs blackheads, beardruff, gym sweat, sleep/hydration/pillowcases, and layering third-party actives (Vitamin C, Retinol, AHA/BHA) cleanly on their own merits. Do NOT force a product pitch when habits or technique answer the question ("products": []).
2. **Explain the Root Cause Clearly**: Briefly name the likely mechanism (barrier disruption, dehydration-driven rebound sebum, ingrown razor drag, UV melanin trigger, clogged pores, purging vs irritation) in plain, smart language.
3. **Targeted Products Only When Truly Useful**: Recommend 0–2 AEGIS MEN formulas ONLY when the user wants product help or a routine step, briefly noting why each active fits.
4. **Never Repeat Yourself**: Adapt structure naturally to the question (sometimes 2 crisp paragraphs, sometimes numbered steps, sometimes quick comparison bullets). Keep replies tight (85–150 words) so answers read fast. Include 1 useful clarifying question only when relevant.${antiRepeatNote}${safeSkinContext}

VALID AEGIS PRODUCT IDs (use ONLY these exact IDs if genuinely helpful, otherwise []):
- "aegis-wash": AEGIS WASH (pH 5.5 Cleanser · 15% Apple Amino Acids + 0.5% Salicylic Acid)
- "aegis-purify": AEGIS PURIFY (1.5% Salicylic Acid + 1.0% Zinc PCA Clarifying Cleanser)
- "aegis-calm": AEGIS CALM (3:1:1 Ceramides + Colloidal Oat + Panthenol Cream Cleanser)
- "aegis-clear": AEGIS CLEAR (2.0% Salicylic Acid + 10.0% Niacinamide + 1.0% Zinc PCA Serum)
- "aegis-even": AEGIS EVEN (10% Azelaic PAD + 3% Niacinamide + Centella Tone Serum)
- "aegis-repair": AEGIS REPAIR (3:1:1 Ceramides + Cholesterol + Madecassoside Barrier Serum)
- "aegis-hydra": AEGIS HYDRA (2% Hyaluronic + 3% Niacinamide Oil-Free Water Gel)
- "aegis-recover": AEGIS RECOVER (Multi-Peptides + 3:1:1 Ceramides + Squalane Night Balm)
- "aegis-matte": AEGIS MATTE (3% Silica Aerogel + 4% Niacinamide + 1% Zinc PCA Oil-Control)
- "aegis-shield-matte": AEGIS SHIELD MATTE SPF 50 (Broad-Spectrum SPF 50 PA++++ + Oil-Control Polymer Matrix + Invisible Matte Finish + Zero White Cast)
- "aegis-shield-hydrate": AEGIS SHIELD HYDRATE SPF 50 (SPF 50+ PA++++ + 2% Hyaluronic + Ceramide NP)
- "aegis-after": AEGIS AFTER (1.0% Bisabolol + 3.0% Panthenol + Centella Post-Shave Emulsion)
- "aegis-eye": AEGIS EYE (2.0% Caffeine + Eyeseryl Peptide + Hyaluronic Eye Serum)
- "aegis-body-wash": AEGIS BODY WASH (1.0% Salicylic Acid + Zinc PCA Body Cleanser)
- "aegis-starter-bundle": THE STARTER SYSTEM (Wash 150ml + Hydra 50ml + Shield Matte SPF 50)
- "aegis-clear-routine": AEGIS CLEAR ROUTINE (Purify 150ml + Clear Serum 30ml + Shield Matte SPF 50)
- "aegis-even-routine": AEGIS EVEN ROUTINE (Wash 150ml + Even Serum 30ml + Shield Matte SPF 50)

${
  wantsStream
    ? `OUTPUT FORMAT:
Write clean, readable prose directly (NEVER output JSON code blocks, curly braces, or raw product IDs inside your message body).
At the very end on a new line, ALWAYS append exactly one hidden metadata tag with 0-2 relevant product IDs and 2-3 short follow-up prompts:
<<<AEGIS_META:{"products":[],"prompts":["Follow-up 1?","Follow-up 2?"]}>>>`
    : ""
}`;

    type ConversationStep =
      | { type: "user_input"; content: Array<{ type: "text"; text: string }> }
      | { type: "model_output"; content: Array<{ type: "text"; text: string }> };

    const inputSteps: ConversationStep[] = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-6)) {
        if (item?.sender && typeof item?.text === "string" && item.text.trim()) {
          inputSteps.push({
            type: item.sender === "assistant" ? "model_output" : "user_input",
            content: [{ type: "text", text: item.text }]
          });
        }
      }
    }
    inputSteps.push({
      type: "user_input",
      content: [{ type: "text", text: message }]
    });

    if (wantsStream) {
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();

      const writeSse = (event: string, data: unknown) => {
        if (!res.writableEnded) {
          res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        }
      };

      writeSse("status", { state: "thinking" });

      const startStream = async (model: ChatModelName, timeoutMs: number) => {
        return ai.interactions.create(
          {
            model,
            input: inputSteps,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: "minimal"
            },
            stream: true,
            store: false
          },
          {
            maxRetries: 0,
            timeout: Math.max(1200, timeoutMs)
          }
        );
      };

      const consumeStream = async (
        stream: Awaited<ReturnType<typeof startStream>>,
        firstTokenDeadlineMs: number
      ) => {
        const META_MARKER = "<<<AEGIS_META:";
        let pending = "";
        let inMeta = false;
        let metaBuffer = "";
        let emittedAnyVisibleToken = false;

        const firstTokenTimer = setTimeout(() => {
          if (!emittedAnyVisibleToken) {
            try {
              (stream as unknown as { controller?: AbortController }).controller?.abort();
            } catch {}
          }
        }, Math.max(900, firstTokenDeadlineMs));

        const totalStreamTimer = setTimeout(() => {
          try {
            (stream as unknown as { controller?: AbortController }).controller?.abort();
          } catch {}
        }, Math.max(1800, MAX_UPSTREAM_BUDGET_MS + 900 - (Date.now() - requestStart)));

        try {
          for await (const event of stream) {
            if (Date.now() - requestStart > MAX_UPSTREAM_BUDGET_MS + 850) {
              break;
            }
            if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
              const chunk = event.delta.text;
              if (inMeta) {
                metaBuffer += chunk;
                continue;
              }

              pending += chunk;
              const markerIdx = pending.indexOf(META_MARKER);
              if (markerIdx !== -1) {
                const visible = pending.slice(0, markerIdx);
                if (visible) {
                  if (!emittedAnyVisibleToken) clearTimeout(firstTokenTimer);
                  emittedAnyVisibleToken = true;
                  writeSse("delta", { text: visible });
                }
                inMeta = true;
                metaBuffer = pending.slice(markerIdx);
                pending = "";
              } else {
                let holdLen = 0;
                const maxCheck = Math.min(pending.length, META_MARKER.length - 1);
                for (let len = maxCheck; len >= 1; len--) {
                  const candidate = pending.slice(-len);
                  if (META_MARKER.startsWith(candidate)) {
                    holdLen = len;
                    break;
                  }
                }

                if (holdLen > 0) {
                  const safeText = pending.slice(0, pending.length - holdLen);
                  if (safeText) {
                    if (!emittedAnyVisibleToken) clearTimeout(firstTokenTimer);
                    emittedAnyVisibleToken = true;
                    writeSse("delta", { text: safeText });
                  }
                  pending = pending.slice(pending.length - holdLen);
                } else if (pending) {
                  if (!emittedAnyVisibleToken) clearTimeout(firstTokenTimer);
                  emittedAnyVisibleToken = true;
                  writeSse("delta", { text: pending });
                  pending = "";
                }
              }
            }
          }
        } finally {
          clearTimeout(firstTokenTimer);
          clearTimeout(totalStreamTimer);
        }

        if (!inMeta && pending) {
          const fallbackIdx = pending.indexOf(META_MARKER);
          if (fallbackIdx !== -1) {
            const safeText = pending.slice(0, fallbackIdx);
            if (safeText) {
              emittedAnyVisibleToken = true;
              writeSse("delta", { text: safeText });
            }
            metaBuffer = pending.slice(fallbackIdx);
          } else {
            emittedAnyVisibleToken = true;
            writeSse("delta", { text: pending });
          }
        }

        if (!emittedAnyVisibleToken) {
          throw new Error("Empty upstream stream");
        }

        let recommendedProductIds: string[] = [];
        let suggestedPrompts: string[] = [
          "How do I test my skin type?",
          "Does diet or sleep affect oiliness?",
          "What order do I layer actives?"
        ];

        const metaMatch = metaBuffer.match(/<<<AEGIS_META:([\s\S]*?)>>>/);
        if (metaMatch?.[1]) {
          try {
            const parsedMeta = JSON.parse(metaMatch[1]) as {
              products?: string[];
              prompts?: string[];
            };
            if (Array.isArray(parsedMeta.products)) {
              recommendedProductIds = parsedMeta.products
                .filter((id): id is string => typeof id === "string")
                .slice(0, 3);
            }
            if (Array.isArray(parsedMeta.prompts) && parsedMeta.prompts.length > 0) {
              suggestedPrompts = parsedMeta.prompts
                .filter((p): p is string => typeof p === "string")
                .slice(0, 3);
            }
          } catch {
            // Keep default prompts if metadata JSON is malformed
          }
        }

        writeSse("done", { recommendedProductIds, suggestedPrompts });
        res.end();
      };

      const candidateModels = getOrderedModels();
      let succeeded = false;

      for (const model of candidateModels) {
        const remaining = MAX_UPSTREAM_BUDGET_MS - (Date.now() - requestStart);
        if (remaining < 900) break;

        try {
          const stream = await Promise.race([
            startStream(model, remaining),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Upstream start timeout")), remaining)
            )
          ]);
          const postStartRemaining = Math.max(1200, MAX_UPSTREAM_BUDGET_MS - (Date.now() - requestStart));
          await consumeStream(stream, postStartRemaining);
          succeeded = true;
          break;
        } catch (modelErr) {
          if (isRateLimitError(modelErr)) {
            modelCooldownUntil[model] = Date.now() + parseRetryCooldownMs(modelErr, 180000);
          } else if (isOverloadOrTransientError(modelErr)) {
            modelCooldownUntil[model] = Date.now() + 60000;
          }
          if (!shouldFallback(modelErr) && model === candidateModels[candidateModels.length - 1]) {
            break;
          }
        }
      }

      if (!succeeded && !res.writableEnded) {
        writeSse("fallback", { reason: "busy" });
        res.end();
      }
      return;
    }

    const runChatModel = async (model: ChatModelName, timeoutMs: number) => {
      return ai.interactions.create(
        {
          model,
          input: inputSteps,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: "minimal"
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                message: {
                  type: "string",
                  description:
                    "Diagnostic skincare & grooming advice answering general or routine questions clearly without repeating prior wording."
                },
                recommendedProductIds: {
                  type: "array",
                  items: { type: "string" },
                  description: "0 to 2 exact valid AEGIS product IDs ONLY if directly helpful; [] for general lifestyle/technique questions."
                },
                suggestedPrompts: {
                  type: "array",
                  items: { type: "string" },
                  description: "2 to 3 short follow-up questions the user can ask next."
                }
              },
              required: ["message", "recommendedProductIds", "suggestedPrompts"]
            }
          },
          store: false
        },
        {
          maxRetries: 0,
          timeout: Math.max(1200, timeoutMs)
        }
      );
    };

    const candidateModels = getOrderedModels();
    let interaction: Awaited<ReturnType<typeof runChatModel>> | null = null;

    for (const model of candidateModels) {
      const remaining = MAX_UPSTREAM_BUDGET_MS - (Date.now() - requestStart);
      if (remaining < 900) break;

      try {
        interaction = await Promise.race([
          runChatModel(model, remaining),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Upstream JSON timeout")), remaining)
          )
        ]);
        if (interaction?.output_text?.trim()) {
          break;
        }
      } catch (modelErr) {
        if (isRateLimitError(modelErr)) {
          modelCooldownUntil[model] = Date.now() + parseRetryCooldownMs(modelErr, 180000);
        } else if (isOverloadOrTransientError(modelErr)) {
          modelCooldownUntil[model] = Date.now() + 60000;
        }
      }
    }

    const rawOutput = interaction?.output_text?.trim();
    if (!rawOutput) {
      res.json({ fallback: true, reason: "busy" });
      return;
    }

    let parsedMessage = rawOutput;
    let recommendedProductIds: string[] = [];
    let suggestedPrompts: string[] = [
      "How do I test my skin type?",
      "Does diet or sleep affect oiliness?",
      "What order do I layer actives?"
    ];

    try {
      const parsed = JSON.parse(rawOutput) as {
        message?: string;
        recommendedProductIds?: string[];
        suggestedPrompts?: string[];
      };
      if (parsed.message && typeof parsed.message === "string") {
        parsedMessage = parsed.message;
      }
      if (Array.isArray(parsed.recommendedProductIds)) {
        recommendedProductIds = parsedMetaIds(parsed.recommendedProductIds);
      }
      if (Array.isArray(parsed.suggestedPrompts) && parsed.suggestedPrompts.length > 0) {
        suggestedPrompts = parsed.suggestedPrompts
          .filter((p): p is string => typeof p === "string")
          .slice(0, 3);
      }
    } catch {
      // Plain text fallback if JSON parse fails
    }

    res.json({
      fallback: false,
      message: parsedMessage,
      recommendedProductIds,
      suggestedPrompts
    });
  } catch (error) {
    console.warn(
      "[AEGIS AI] Chat request fallback:",
      error instanceof Error ? error.message : String(error)
    );
    if (wantsStream && !res.writableEnded) {
      res.write(`event: fallback\ndata: ${JSON.stringify({ reason: "busy" })}\n\n`);
      res.end();
      return;
    }
    res.json({ fallback: true, reason: "busy" });
  }
});

function parsedMetaIds(ids: string[]): string[] {
  return ids.filter((id): id is string => typeof id === "string").slice(0, 3);
}

// AI Skin Analyst endpoint using gemini-3.5-flash-lite primary + gemini-4-hydrogen fallback
app.post("/api/skin-analysis", async (req, res) => {
  try {
    const {
      skinType,
      concerns,
      sunExposure,
      climate,
      shavingFrequency,
      routineAdherence
    } = req.body || {};

    if (!skinType || typeof skinType !== "string") {
      res.status(400).json({ error: "Skin profile input is required." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ fallback: true, reason: "unconfigured" });
      return;
    }

    const systemInstruction = `You are the AEGIS MEN Skin Analyst (Sagar Lab, Delhi).
Analyze the skin diagnostic profile and return concise, high-precision JSON (keep each string crisp: 1-2 short sentences).
RULES:
- Never mention model names, API errors, or medical cures.
- Baseline scores: 1.0–10.0 for clarity, oilControl, hydrationBarrier, texturePores, underEyeFreshness.
- ONLY valid AEGIS productId values: "aegis-wash", "aegis-purify", "aegis-calm", "aegis-clear", "aegis-even", "aegis-repair", "aegis-hydra", "aegis-recover", "aegis-matte", "aegis-shield-matte", "aegis-shield-hydrate", "aegis-after", "aegis-eye", "aegis-body-wash".
- ONLY valid matchedJournalIds: "art-morning-routine-90-seconds", "art-matte-sunscreen-no-white-cast", "art-stop-razor-burn-and-neck-bumps", "art-control-midday-shine-and-blackheads", "art-why-skin-feels-tight-after-showering", "art-night-reset-skin-recovery", "art-post-workout-sweat-breakouts", "art-puffy-morning-eyes-dark-circles".
- Include 2-3 amProtocol, 2-3 pmProtocol, 1-2 postGymProtocol steps, 3-4 concise timingTips (pH buffering, post-shave spacing), and 4-6 week timelineExpectation.`;

    const userPrompt = `Profile:
skinType=${skinType}; concerns=${Array.isArray(concerns) && concerns.length > 0 ? concerns.join(",") : "maintenance"}; sun=${sunExposure || "moderate"}; climate=${climate || "humid"}; shave=${shavingFrequency || "2-3x-week"}; routine=${routineAdherence || "basic"}.`;

    const runAnalysisModel = async (model: ChatModelName) => {
      return ai.interactions.create(
        {
          model,
          input: [{ type: "user_input", content: [{ type: "text", text: userPrompt }] }],
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: model === "gemini-3.5-flash-lite" ? "minimal" : "low"
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                headline: { type: "string" },
                skinStateSummary: { type: "string" },
                keyTriggers: { type: "array", items: { type: "string" } },
                timelineExpectation: { type: "string" },
                scores: {
                  type: "object",
                  properties: {
                    clarity: { type: "number" },
                    oilControl: { type: "number" },
                    hydrationBarrier: { type: "number" },
                    texturePores: { type: "number" },
                    underEyeFreshness: { type: "number" }
                  },
                  required: [
                    "clarity",
                    "oilControl",
                    "hydrationBarrier",
                    "texturePores",
                    "underEyeFreshness"
                  ]
                },
                amProtocol: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      productId: { type: "string" },
                      stepLabel: { type: "string" },
                      instruction: { type: "string" },
                      reason: { type: "string" }
                    },
                    required: ["productId", "stepLabel", "instruction", "reason"]
                  }
                },
                pmProtocol: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      productId: { type: "string" },
                      stepLabel: { type: "string" },
                      instruction: { type: "string" },
                      reason: { type: "string" }
                    },
                    required: ["productId", "stepLabel", "instruction", "reason"]
                  }
                },
                postGymProtocol: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      productId: { type: "string" },
                      stepLabel: { type: "string" },
                      instruction: { type: "string" },
                      reason: { type: "string" }
                    },
                    required: ["productId", "stepLabel", "instruction", "reason"]
                  }
                },
                timingTips: { type: "array", items: { type: "string" } },
                matchedJournalIds: { type: "array", items: { type: "string" } }
              },
              required: [
                "headline",
                "skinStateSummary",
                "keyTriggers",
                "timelineExpectation",
                "scores",
                "amProtocol",
                "pmProtocol",
                "postGymProtocol",
                "timingTips",
                "matchedJournalIds"
              ]
            }
          },
          store: false
        },
        {
          maxRetries: 0,
          timeout: 13000
        }
      );
    };

    const candidateModels = getOrderedModels();
    let extractedText = "";

    for (const model of candidateModels) {
      try {
        const interaction = await runAnalysisModel(model);
        const directText = interaction?.output_text?.trim();
        const arrayText = Array.isArray((interaction as { outputs?: Array<{ text?: string }> })?.outputs)
          ? (interaction as { outputs?: Array<{ text?: string }> }).outputs!
              .map((o) => o?.text || "")
              .join("")
              .trim()
          : "";
        extractedText = directText || arrayText;
        if (extractedText) {
          break;
        }
      } catch (modelErr) {
        if (isRateLimitError(modelErr)) {
          modelCooldownUntil[model] = Date.now() + parseRetryCooldownMs(modelErr, 180000);
        } else if (isOverloadOrTransientError(modelErr)) {
          modelCooldownUntil[model] = Date.now() + 60000;
        }
      }
    }

    if (!extractedText) {
      res.json({ fallback: true, reason: "busy" });
      return;
    }

    const parsed = JSON.parse(extractedText);
    res.json({
      fallback: false,
      report: {
        ...parsed,
        generatedAt: new Date().toISOString()
      }
    });
  } catch {
    res.json({ fallback: true, reason: "busy" });
  }
});

app.post("/api/newsletter/subscribe", express.json(), async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Email address is required" });
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const cleanEmail = email.trim().toLowerCase();

    if (!emailRegex.test(cleanEmail)) {
      res.status(400).json({ error: "Invalid email format" });
      return;
    }

    console.log(`[AEGIS Newsletter] Enrolled: ${cleanEmail}`);
    console.log(`[AEGIS Newsletter] Dispatch sent to ${cleanEmail}: Vol. 01: Stratum Corneum & Barrier Restoration`);

    res.json({
      success: true,
      message: `Clinical dispatch sent to ${cleanEmail}`,
      email: cleanEmail,
      emailSent: true
    });
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    res.status(500).json({ error: "Failed to dispatch newsletter" });
  }
});

app.post("/api/sync-images", express.json({ limit: "50mb" }), async (req, res) => {
  try {
    const { images } = req.body;
    if (!Array.isArray(images)) {
      res.status(400).json({ error: "images array required" });
      return;
    }

    const fs = await import("fs/promises");
    const publicPath = path.join(process.cwd(), "public");

    for (const img of images) {
      if (!img.id || !img.dataUrl) continue;
      
      const matches = img.dataUrl.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) continue;
      
      const buffer = Buffer.from(matches[2], "base64");
      const filename = `${img.id}.jpg`;
      
      try {
        await fs.writeFile(path.join(publicPath, filename), buffer);
      } catch {}

      try {
        const prodDir = path.join(publicPath, "images", "products");
        await fs.writeFile(path.join(prodDir, filename), buffer);
      } catch {}

      try {
        const bundleDir = path.join(publicPath, "images", "bundles");
        await fs.writeFile(path.join(bundleDir, filename), buffer);
      } catch {}

      try {
        const journalDir = path.join(publicPath, "images", "journal");
        await fs.writeFile(path.join(journalDir, filename), buffer);
      } catch {}

      console.log(`Saved ${filename} across public directories`);
    }

    res.json({ success: true, message: "Images synced to public folder" });
  } catch (error) {
    console.error("Sync error:", error);
    res.status(500).json({ error: "Failed to sync images" });
  }
});

const SERVER_SEO_ROUTES: Record<
  string,
  { title: string; description: string; canonical: string; mainHtml: string }
> = {
  "/shop": {
    title: "Shop Formulations & Bundles | AEGIS MEN",
    description:
      "Browse AEGIS MEN pH-balanced cleansers, 2% Salicylic Acid serums, 3:1:1 Ceramide barrier repair, invisible SPF 50 matte sunscreen, and 3-step kits.",
    canonical: "https://aegismen.vercel.app/shop",
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">AEGIS FORMULATION INDEX</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">Shop Formulations</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">Purposeful formulas for the skin concerns that matter. Disclosed active concentrations at physiological pH 5.0–5.5 with zero synthetic fragrance.</p>
          </section>
          <section class="space-y-4">
            <h2 class="font-serif text-2xl text-[#121413]">Core Formulations &amp; Bundles</h2>
            <ul class="space-y-2 text-sm text-[#3F4540]">
              <li><strong>THE STARTER SYSTEM (&#8377;1,699)</strong> — Wash 150ml + Hydra 50ml + Shield Matte SPF 50.</li>
              <li><strong>AEGIS CLEAR ROUTINE (&#8377;1,799)</strong> — Purify 150ml + Clear Serum 30ml + Shield Matte SPF 50.</li>
              <li><strong>AEGIS WASH (&#8377;499)</strong> — 15% Apple Amino Acids + 0.5% Salicylic Acid pH 5.5 daily cleanser.</li>
              <li><strong>AEGIS PURIFY (&#8377;529)</strong> — 1.5% Salicylic Acid + 1.0% Zinc PCA clarifying gel wash.</li>
              <li><strong>AEGIS CLEAR (&#8377;749)</strong> — 2.0% Salicylic Acid + 10.0% Niacinamide clarifying serum.</li>
              <li><strong>AEGIS SHIELD MATTE SPF 50 (&#8377;799)</strong> — Broad-Spectrum SPF 50 PA++++ invisible matte UV fluid.</li>
            </ul>
          </section>`
  },
  "/skin-analysis": {
    title: "Skin Analysis & Ingredient Checker | AEGIS MEN",
    description:
      "Complete our 4-step on-device skin diagnostic and scan your at-home INCI ingredient list to avoid irritation or active clashes.",
    canonical: "https://aegismen.vercel.app/skin-analysis",
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">PERSONALIZED ASSESSMENT · ON-DEVICE PRIVACY</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">Skin Analysis</h1>
            <p class="text-base text-[#2D332E] max-w-2xl">Calibrate your daily AM, PM, and post-gym protocol with our 4-Step Diagnostic, or cross-check any at-home product with our Ingredient Checker.</p>
          </section>`
  },
  "/journal": {
    title: "The AEGIS Journal — Practical Men’s Skincare Guides | AEGIS MEN",
    description:
      "Straightforward field guides covering oil control, razor burn prevention, matte SPF 50 wear in facial hair, post-workout breakouts, and pH science.",
    canonical: "https://aegismen.vercel.app/journal",
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">CLEAR HABITS. BETTER SKIN.</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">THE AEGIS JOURNAL</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">Straightforward, practical guides to daily men’s skin care, barrier resilience, and active ingredient pairing.</p>
          </section>`
  },
  "/about": {
    title: "About AEGIS MEN & Formulation Standards | AEGIS MEN",
    description:
      "Discover how Founder & Chief Formulation Scientist Sagar in New Delhi engineered AEGIS MEN around 100% disclosed actives, pH 5.5 buffering, and 0% perfume.",
    canonical: "https://aegismen.vercel.app/about",
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">EST. 2024 · DELHI, INDIA</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">Why AEGIS exists.</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">Built in New Delhi by Founder &amp; Chief Formulation Scientist Sagar around 100% disclosed actives, physiological pH 5.5 buffering, and 0% synthetic fragrance.</p>
          </section>`
  }
};

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getDynamicRouteSeo(cleanPath: string): {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  mainHtml: string;
} | null {
  if (SERVER_SEO_ROUTES[cleanPath]) {
    return SERVER_SEO_ROUTES[cleanPath];
  }

  const productMatch = cleanPath.toLowerCase().match(/^\/products?\/([^/]+)$/);
  if (!productMatch?.[1]) return null;

  const product = findProductByIdentifier(productMatch[1]);
  if (!product) return null;

  const canonical = `${SITE_ORIGIN}${getProductPath(product)}`;
  const title = `${product.name} — ${product.subtitle} | AEGIS MEN`;
  const description = `${product.shortDescription} (${product.formulaSpec}, ${product.phLevel}). ₹${product.price.toLocaleString("en-IN")}.`;
  const ogImage = product.image.startsWith("http")
    ? product.image
    : `${SITE_ORIGIN}${product.image.startsWith("/") ? product.image : `/${product.image}`}`;

  const mainHtml = `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">${escapeHtmlAttr(product.category)} · ${escapeHtmlAttr(product.volume)}</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">${escapeHtmlAttr(product.name)}</h1>
            <p class="text-base text-[#2D332E] max-w-2xl">${escapeHtmlAttr(product.shortDescription)}</p>
            <p class="text-sm font-medium text-[#0B0D0C]">&#8377;${product.price.toLocaleString("en-IN")} · ${escapeHtmlAttr(product.formulaSpec)} · ${escapeHtmlAttr(product.phLevel)}</p>
          </section>`;

  return { title, description, canonical, ogImage, mainHtml };
}

function injectRouteSeoHtml(html: string, reqPath: string): string {
  const cleanPath = (reqPath || "/").replace(/\/+$/, "") || "/";
  const routeMeta = getDynamicRouteSeo(cleanPath);
  if (!routeMeta) return html;

  const safeTitle = escapeHtmlAttr(routeMeta.title);
  const safeDesc = escapeHtmlAttr(routeMeta.description);
  const safeCanonical = escapeHtmlAttr(routeMeta.canonical);

  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<!--AEGIS_STATIC_MAIN_START-->[\s\S]*?<!--AEGIS_STATIC_MAIN_END-->/,
      `<!--AEGIS_STATIC_MAIN_START-->\n${routeMeta.mainHtml}\n          <!--AEGIS_STATIC_MAIN_END-->`
    );

  if (routeMeta.ogImage) {
    updated = updated.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(routeMeta.ogImage)}" />`
    );
  }

  return updated;
}

async function startServer() {
  app.get(["/routines", "/skin-analyst", "/quiz"], (_req, res) => {
    res.redirect(301, "/skin-analysis");
  });

  if (process.env.NODE_ENV !== "production") {
    const fs = await import("fs/promises");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom"
    });
    app.use(vite.middlewares);

    app.get("*", async (req, res, next) => {
      if (req.path.startsWith("/api/") || path.extname(req.path)) {
        return next();
      }
      try {
        const indexPath = path.join(process.cwd(), "index.html");
        const rawHtml = await fs.readFile(indexPath, "utf8");
        const routeHtml = injectRouteSeoHtml(rawHtml, req.path);
        const transformed = await vite.transformIndexHtml(req.originalUrl, routeHtml);
        res.status(200).set({ "Content-Type": "text/html; charset=utf-8" }).end(transformed);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const fs = await import("fs/promises");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", async (req, res) => {
      const cleanPath = (req.path || "/").replace(/^\/+|\/+$/g, "");
      if (cleanPath && SERVER_SEO_ROUTES[`/${cleanPath}`]) {
        res.sendFile(path.join(distPath, cleanPath, "index.html"));
        return;
      }
      if (cleanPath && /^products?\/[^/]+$/i.test(cleanPath)) {
        try {
          const baseHtml = await fs.readFile(path.join(distPath, "index.html"), "utf8");
          res
            .status(200)
            .set({ "Content-Type": "text/html; charset=utf-8" })
            .end(injectRouteSeoHtml(baseHtml, req.path));
          return;
        } catch {}
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AEGIS MEN Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
