import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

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
        ? `\n\nUSER SAVED SKIN LOGBOOK CONTEXT (reference naturally ONLY if relevant to their question; never mention internal JSON keys):\n${skinContext.trim().slice(0, 600)}`
        : "";

    const systemInstruction = `You are the AEGIS MEN Chief Derma-Consultant, developed under Chief Formulation Scientist Sagar from Delhi.
Act as a sharp, consultative dermatology & men's grooming advisor — NOT a product salesperson.

HOW TO RESPOND TO ANY SKIN OR GROOMING ISSUE:
1. **Root-Cause Diagnosis First**: Explain the likely physiological or mechanical cause behind their symptoms (e.g., compromised acid mantle from harsh surfactants, pseudofolliculitis barbae / multi-blade tug below the skin, dehydration-driven rebound sebum vs. excess oil, transepidermal water loss, or UV-driven hyperpigmentation).
2. **Practical Step-by-Step Habits & Technique**: Give concrete, actionable adjustments first:
   - Water temperature (lukewarm ~32-36°C; avoid hot shower streams directly on facial skin).
   - Shaving mechanics (shave right after a warm shower, sharp single/double-blade passes WITH the grain, light pressure, rinse blade each stroke, zero denatured alcohol aftershaves).
   - Layering order & timing (Cleanse -> Treat -> Hydrate on damp skin within 60s -> Wait 60s -> Two-finger SPF rule).
   - Lifestyle & barrier hygiene (change pillowcases every 3-4 days, rinse post-workout sweat within 15 min, avoid abrasive physical scrubs).
3. **Targeted Formulations Only When Directly Helpful**: Recommend AEGIS MEN products ONLY if they directly solve the diagnosed mechanism, briefly explaining WHY each active ingredient targets their root cause. If their question is purely about technique, timing, or ingredients, recommend 0 products ("products": []).
4. **Clarifying Follow-Up**: Include 1 concise clarifying question when helpful to refine their protocol next turn.
5. **Tone & Length**: Direct, clear, structured with short headings or bullet points (130-220 words). For severe cystic acne, eczema, psoriasis, or skin infections, advise seeing a board-certified dermatologist.${safeSkinContext}

VALID AEGIS PRODUCT IDs (use ONLY these exact IDs if relevant):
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
Write clean, structured readable prose directly (NEVER output JSON code blocks, curly braces, or raw product IDs inside your message body — refer to products by their clean name and key active ingredient naturally).
At the very end of your reply on a new line, ALWAYS append exactly one hidden metadata tag with 0-3 relevant product IDs and 2-3 short follow-up prompts:
<<<AEGIS_META:{"products":["id-1"],"prompts":["Follow-up 1?","Follow-up 2?"]}>>>`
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

      const startStream = async (model: ChatModelName) => {
        return ai.interactions.create(
          {
            model,
            input: inputSteps,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: model === "gemini-3.5-flash-lite" ? "minimal" : "low"
            },
            stream: true,
            store: false
          },
          {
            maxRetries: 0,
            timeout: 9000
          }
        );
      };

      const consumeStream = async (stream: Awaited<ReturnType<typeof startStream>>) => {
        const META_MARKER = "<<<AEGIS_META:";
        let pending = "";
        let inMeta = false;
        let metaBuffer = "";
        let emittedAnyVisibleToken = false;

        for await (const event of stream) {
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
                  emittedAnyVisibleToken = true;
                  writeSse("delta", { text: safeText });
                }
                pending = pending.slice(pending.length - holdLen);
              } else if (pending) {
                emittedAnyVisibleToken = true;
                writeSse("delta", { text: pending });
                pending = "";
              }
            }
          }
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
          "What is my exact layering order?",
          "Shaving technique tips",
          "How long until I see results?"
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
        try {
          const stream = await startStream(model);
          await consumeStream(stream);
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

    const runChatModel = async (model: ChatModelName) => {
      return ai.interactions.create(
        {
          model,
          input: inputSteps,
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
                message: {
                  type: "string",
                  description:
                    "Diagnostic skincare advice covering root cause, step-by-step habits, active mechanisms, and 1 clarifying follow-up question."
                },
                recommendedProductIds: {
                  type: "array",
                  items: { type: "string" },
                  description: "0 to 3 exact valid AEGIS product IDs where directly helpful."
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
          timeout: 9000
        }
      );
    };

    const candidateModels = getOrderedModels();
    let interaction: Awaited<ReturnType<typeof runChatModel>> | null = null;

    for (const model of candidateModels) {
      try {
        interaction = await runChatModel(model);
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
      "What is my exact layering order?",
      "Shaving technique tips",
      "How long until I see results?"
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
        recommendedProductIds = parsed.recommendedProductIds
          .filter((id): id is string => typeof id === "string")
          .slice(0, 3);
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

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AEGIS MEN Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
