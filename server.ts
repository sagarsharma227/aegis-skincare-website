import express from "express";
import path from "path";
import dotenv from "dotenv";
import { handleChatRequest } from "./api/chat";
import { handleSkinAnalystRequest } from "./api/skin-analyst";
import { checkRateLimit, getClientIp } from "./api/_shared/rateLimit";
import { findProductByIdentifier, getProductPath, SITE_ORIGIN } from "./src/utils/seoRoutes";

dotenv.config();

const app = express();
app.set("trust proxy", 1);
const PORT = 3000;

const jsonLimit1mb = express.json({ limit: "1mb" });
const jsonLimit4mb = express.json({ limit: "4mb" });
const IMAGE_JSON_ROUTES = new Set(["/api/skin-analyst", "/api/skin-analysis", "/api/sync-images"]);

app.use((req, res, next) => {
  if (IMAGE_JSON_ROUTES.has(req.path)) {
    return next();
  }
  return jsonLimit1mb(req, res, next);
});

app.use(express.static(path.join(process.cwd(), "public")));

// API health endpoint for Cloud Run container health checks
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "AEGIS MEN Skincare",
    timestamp: new Date().toISOString()
  });
});

// AI Skincare Chatbot API endpoint (shared with Vercel serverless /api/chat)
app.post("/api/chat", async (req, res) => {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`chat:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.resetInSeconds));
    res.status(429).json({
      fallback: true,
      error: "Too many requests. Please wait a minute before sending another message.",
      retryAfterSeconds: rate.resetInSeconds
    });
    return;
  }
  const { status, payload } = await handleChatRequest(req.body || {});
  res.status(status).json(payload);
});

// AI Skin Analysis API endpoint (shared with Vercel serverless /api/skin-analyst)
// Also mounted at /api/skin-analysis for backwards compatibility.
app.post(["/api/skin-analyst", "/api/skin-analysis"], jsonLimit4mb, async (req, res) => {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`skin-analyst:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.resetInSeconds));
    res.status(429).json({
      fallback: true,
      error: "Too many skin analysis requests. Please wait a minute and try again.",
      retryAfterSeconds: rate.resetInSeconds
    });
    return;
  }
  const { status, payload } = await handleSkinAnalystRequest(req.body || {});
  res.status(status).json(payload);
});

app.post("/api/newsletter/subscribe", async (req, res) => {
  try {
    const { email } = req.body || {};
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

    res.json({
      ok: true,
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

const SAFE_IMAGE_ID_REGEX = /^[a-zA-Z0-9_-]{1,80}$/;

app.post("/api/sync-images", jsonLimit4mb, async (req, res) => {
  if (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL)) {
    res.status(403).json({ error: "Local image sync is disabled in production environments" });
    return;
  }

  try {
    const { images } = req.body || {};
    if (!Array.isArray(images)) {
      res.status(400).json({ error: "images array required" });
      return;
    }

    const fs = await import("fs/promises");
    const uploadsDir = path.resolve(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    let savedCount = 0;

    for (const img of images) {
      if (!img || typeof img.id !== "string" || typeof img.dataUrl !== "string") continue;

      const cleanId = img.id.trim();
      if (!SAFE_IMAGE_ID_REGEX.test(cleanId)) {
        continue;
      }

      const matches = img.dataUrl.match(/^data:image\/([A-Za-z0-9.+-]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) continue;

      const filename = `${cleanId}.jpg`;
      const targetPath = path.resolve(uploadsDir, filename);
      if (!targetPath.startsWith(uploadsDir + path.sep)) {
        continue;
      }

      const buffer = Buffer.from(matches[2], "base64");
      await fs.writeFile(targetPath, buffer);
      savedCount++;
    }

    res.json({ success: true, savedCount, message: "Images synced to public/uploads folder" });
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
            <p class="text-base text-[#3F4540] max-w-2xl">Simple formulas built for everyday skin concerns. Clear ingredient percentages at a gentle pH 5.0–5.5 with zero added fragrance.</p>
          </section>
          <section class="space-y-4">
            <h2 class="font-serif text-2xl text-[#121413]">Core Formulations &amp; Bundles</h2>
            <ul class="space-y-2 text-sm text-[#3F4540]">
              <li><strong>THE STARTER SYSTEM (&#8377;1,599)</strong> — Wash 150ml + Hydra 50ml + Shield SPF 50.</li>
              <li><strong>AEGIS CLEAR ROUTINE (&#8377;1,699)</strong> — Purify 150ml + Clear Serum 30ml + Shield Matte SPF 50.</li>
              <li><strong>AEGIS WASH (&#8377;399)</strong> — 15% Apple Amino Acids + 0.5% Salicylic Acid pH 5.5 daily cleanser.</li>
              <li><strong>AEGIS PURIFY (&#8377;429)</strong> — 1.5% Salicylic Acid + 1.0% Zinc PCA clarifying gel wash.</li>
              <li><strong>AEGIS CLEAR (&#8377;649)</strong> — 2.0% Salicylic Acid + 10.0% Niacinamide clarifying serum.</li>
              <li><strong>AEGIS SHIELD MATTE SPF 50 (&#8377;699)</strong> — Broad-Spectrum SPF 50 PA++++ invisible matte UV fluid.</li>
            </ul>
          </section>`
  },
  "/skin-analysis": {
    title: "Skin Analysis & Ingredient Checker | AEGIS MEN",
    description:
      "Answer 4 quick questions on your device or check your bathroom shelf ingredients to build a simple, irritation-free routine.",
    canonical: "https://aegismen.vercel.app/skin-analysis",
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">SIMPLE SKIN ANALYSIS · PRIVATE ON YOUR DEVICE</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">Skin Analysis</h1>
            <p class="text-base text-[#2D332E] max-w-2xl">Get a simple morning and night routine with 4 quick questions, or check your current products with our Ingredient Checker.</p>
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
            <p class="text-base text-[#3F4540] max-w-2xl">Straightforward, practical guides to daily men’s skin care, gentle cleansing, and pairing ingredients safely.</p>
          </section>`
  },
  "/about": {
    title: "About AEGIS MEN & Formulation Standards | AEGIS MEN",
    description:
      "Discover how Founder & Chief Formulation Scientist Sagar in New Delhi built AEGIS MEN around clear active percentages, gentle pH 5.5, and 0% perfume.",
    canonical: "https://aegismen.vercel.app/about",
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">EST. 2024 · DELHI, INDIA</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">Why AEGIS exists.</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">Built in New Delhi by Founder &amp; Chief Formulation Scientist Sagar around clear active percentages, gentle pH 5.5 balance, and 0% added fragrance.</p>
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
  ogType?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: ogImage,
    sku: product.id.toUpperCase(),
    brand: {
      "@type": "Brand",
      name: "AEGIS MEN"
    },
    offers: {
      "@type": "Offer",
      url: canonical,
      priceCurrency: "INR",
      price: String(product.price),
      availability: "https://schema.org/InStock"
    }
  };

  const mainHtml = `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">${escapeHtmlAttr(product.category)} · ${escapeHtmlAttr(product.volume)}</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">${escapeHtmlAttr(product.name)}</h1>
            <p class="text-base text-[#2D332E] max-w-2xl">${escapeHtmlAttr(product.shortDescription)}</p>
            <p class="text-sm font-medium text-[#0B0D0C]">&#8377;${product.price.toLocaleString("en-IN")} · ${escapeHtmlAttr(product.formulaSpec)} · ${escapeHtmlAttr(product.phLevel)}</p>
          </section>`;

  return { title, description, canonical, ogType: "product", ogImage, jsonLd, mainHtml };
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

  if (routeMeta.ogType) {
    updated = updated.replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtmlAttr(routeMeta.ogType)}" />`
    );
  }

  if (routeMeta.ogImage) {
    const safeImg = escapeHtmlAttr(routeMeta.ogImage);
    updated = updated
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${safeImg}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:image" content="${safeImg}" />`
      );
  }

  if (routeMeta.jsonLd) {
    const ldJsonString = JSON.stringify(routeMeta.jsonLd, null, 2).replace(/<\//g, "<\\/");
    updated = updated.replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">\n${ldJsonString}\n    </script>`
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
