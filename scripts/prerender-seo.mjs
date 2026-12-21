import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const SITE_ORIGIN = 'https://aegismen.vercel.app';

const ROUTE_SNAPSHOTS = [
  {
    routePath: 'shop',
    canonical: `${SITE_ORIGIN}/shop`,
    title: 'Shop Formulations & Bundles | AEGIS MEN',
    description:
      'Browse AEGIS MEN pH-balanced cleansers, 2% Salicylic Acid serums, 3:1:1 Ceramide barrier repair, invisible SPF 50 matte sunscreen, and 3-step kits.',
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">AEGIS FORMULATION INDEX</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">Shop Formulations</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">
              Simple, focused formulas for real everyday skin needs. Clear active percentages, balanced pH 5.0–5.5, and zero added fragrance.
            </p>
          </section>
          <section class="space-y-4">
            <h2 class="font-serif text-2xl text-[#121413]">Cleansers, Serums, Moisturizers, Sun Protection &amp; Bundles</h2>
            <ul class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#3F4540]">
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>THE STARTER SYSTEM (&#8377;1,599)</strong> — Wash 150ml + Hydra 50ml + Shield SPF 50.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS CLEAR ROUTINE (&#8377;1,699)</strong> — Purify 150ml + Clear Serum 30ml + Shield Matte SPF 50.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS WASH (&#8377;399)</strong> — 15% Apple Amino Acids + 0.5% Salicylic Acid pH 5.5 daily cleanser.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS PURIFY (&#8377;429)</strong> — 1.5% Salicylic Acid + 1.0% Zinc PCA clarifying gel wash.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS CLEAR (&#8377;649)</strong> — 2.0% Salicylic Acid + 10.0% Niacinamide + 1.0% Zinc PCA serum.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS SHIELD MATTE SPF 50 (&#8377;699)</strong> — Broad-Spectrum SPF 50 PA++++ invisible matte UV fluid.</li>
            </ul>
          </section>`
  },
  {
    routePath: 'skin-analysis',
    canonical: `${SITE_ORIGIN}/skin-analysis`,
    title: 'Skin Analysis & Ingredient Checker | AEGIS MEN',
    description:
      'Complete our 6-question Skin Analysis or check your current product ingredients for harsh sulfates, drying alcohols, and ingredient clashes.',
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">PERSONALIZED ASSESSMENT · ON-DEVICE PRIVACY</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">Skin Analysis</h1>
            <p class="text-base text-[#2D332E] max-w-2xl">
              Understand your oil level, weather exposure, and shaving routine privately in your browser, and check the ingredients in products you already own.
            </p>
          </section>
          <section class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#2D332E]">
            <div class="p-5 bg-[#F7F5F0] border border-[#9E9788] space-y-2">
              <h2 class="font-serif text-xl text-[#0B0D0C]">01 · Guided Check</h2>
              <p>Review oil control, barrier strength, shaving sensitivity, and sun exposure privately in your browser.</p>
            </div>
            <div class="p-5 bg-[#F7F5F0] border border-[#9E9788] space-y-2">
              <h2 class="font-serif text-xl text-[#0B0D0C]">02 · Ingredient Checker</h2>
              <p>Select or paste any cleanser, serum, or moisturizer ingredient list to spot harsh sulfates, drying alcohols, fragrance triggers, and ingredient clashes.</p>
            </div>
          </section>`
  },
  {
    routePath: 'journal',
    canonical: `${SITE_ORIGIN}/journal`,
    title: 'The AEGIS Journal — Practical Men’s Skincare Guides | AEGIS MEN',
    description:
      'Straightforward field guides covering oil control, razor burn prevention, matte SPF 50 wear in facial hair, post-workout breakouts, and pH science.',
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">CLEAR HABITS. BETTER SKIN.</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">THE AEGIS JOURNAL</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">
              Straightforward, practical guides to daily men’s skin care, barrier resilience, and active ingredient pairing.
            </p>
          </section>
          <section class="space-y-3 text-sm text-[#3F4540]">
            <h2 class="font-serif text-2xl text-[#121413]">Featured Everyday Guides</h2>
            <ul class="space-y-2">
              <li>• The 90-Second Morning Routine That Actually Sticks</li>
              <li>• Invisible Matte SPF 50 Over Stubble With Zero White Cast</li>
              <li>• How to Stop Razor Burn and Neck Bumps</li>
              <li>• Controlling Midday Shine Without Stripping Your Skin</li>
              <li>• Why Skin Feels Tight After Showering — and How pH 5.5 Fixes It</li>
            </ul>
          </section>`
  },
  {
    routePath: 'about',
    canonical: `${SITE_ORIGIN}/about`,
    title: 'About AEGIS MEN & Formulation Standards | AEGIS MEN',
    description:
      'Discover how Founder & Chief Formulation Scientist Sagar in New Delhi engineered AEGIS MEN around 100% disclosed actives, pH 5.5 buffering, and 0% perfume.',
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">EST. 2024 · DELHI, INDIA</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#121413]">Why AEGIS exists.</h1>
            <p class="text-base text-[#3F4540] max-w-2xl">
              Skincare became unnecessarily complicated. AEGIS MEN was built around protecting the skin barrier, disclosing 100% of active percentages, eliminating synthetic perfume, and keeping routines under 3 minutes a day.
            </p>
          </section>
          <section class="p-6 bg-[#F7F5F0] border border-[#B8B2A4] space-y-2 text-sm text-[#3F4540]">
            <h2 class="font-serif text-2xl text-[#121413]">Sagar — Founder &amp; Chief Formulation Scientist</h2>
            <p>Based in New Delhi, India (DIPSAR alumni), focused on stable formulas, skin-friendly pH 5.0–5.5 balance, and sweat-resistant daily sun protection.</p>
          </section>`
  }
];

function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function applySeoToHtml(html, snapshot) {
  const safeTitle = escapeHtmlAttr(snapshot.title);
  const safeDesc = escapeHtmlAttr(snapshot.description);
  const safeCanonical = escapeHtmlAttr(snapshot.canonical);

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  if (snapshot.ogType) {
    out = out.replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtmlAttr(snapshot.ogType)}" />`
    );
  }
  if (snapshot.ogImage) {
    const safeImg = escapeHtmlAttr(snapshot.ogImage);
    out = out.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeImg}" />`
    );
    out = out.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeImg}" />`
    );
  }
  if (snapshot.jsonLd) {
    const ldJsonString = JSON.stringify(snapshot.jsonLd, null, 2).replace(/<\//g, '<\\/');
    out = out.replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">\n${ldJsonString}\n    </script>`
    );
  }

  out = out.replace(
    /<!--AEGIS_STATIC_MAIN_START-->[\s\S]*?<!--AEGIS_STATIC_MAIN_END-->/,
    `<!--AEGIS_STATIC_MAIN_START-->\n${snapshot.mainHtml}\n          <!--AEGIS_STATIC_MAIN_END-->`
  );
  return out;
}

async function loadCatalogProducts() {
  const entryPath = path.resolve(process.cwd(), 'src', 'data', 'products.ts');
  const tmpOut = path.resolve(process.cwd(), 'dist', '.prerender-products.cjs');
  await esbuild.build({
    entryPoints: [entryPath],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: tmpOut,
    logLevel: 'silent'
  });
  try {
    const require = createRequire(pathToFileURL(tmpOut).href);
    const mod = require(tmpOut);
    return Array.isArray(mod.PRODUCTS) ? mod.PRODUCTS : [];
  } finally {
    await fs.rm(tmpOut, { force: true }).catch(() => {});
  }
}

function buildProductSnapshot(product) {
  const canonical = `${SITE_ORIGIN}/products/${product.slug}`;
  const title = `${product.name} — ${product.subtitle} | AEGIS MEN`;
  const description = `${product.shortDescription} (${product.formulaSpec}, ${product.phLevel}). ₹${Number(product.price).toLocaleString('en-IN')}.`;
  const imagePath = product.image?.startsWith('/')
    ? product.image
    : `/${product.image || `${product.id}.jpg`}`;
  const ogImage = product.image?.startsWith('http') ? product.image : `${SITE_ORIGIN}${imagePath}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    image: ogImage,
    sku: product.id.toUpperCase(),
    brand: {
      '@type': 'Brand',
      name: 'AEGIS MEN'
    },
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: String(product.price),
      availability: 'https://schema.org/InStock'
    }
  };

  const mainHtml = `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">${escapeHtmlAttr(product.stepNumber)} · ${escapeHtmlAttr(product.volume)}</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">${escapeHtmlAttr(product.name)}</h1>
            <p class="text-sm font-mono uppercase tracking-wider text-[#3A4A2E]">${escapeHtmlAttr(product.subtitle)}</p>
            <p class="text-base text-[#2D332E] max-w-2xl">${escapeHtmlAttr(product.shortDescription)}</p>
            <p class="text-sm font-medium text-[#0B0D0C]">&#8377;${Number(product.price).toLocaleString('en-IN')} · ${escapeHtmlAttr(product.formulaSpec)} · ${escapeHtmlAttr(product.phLevel)}</p>
            <div class="pt-2 flex gap-4 text-sm">
              <a href="/shop" class="px-5 py-2.5 bg-[#3A4A2E] text-[#F7F5F0]">View All Formulations</a>
              <a href="/skin-analysis" class="px-5 py-2.5 border border-[#3A4A2E] text-[#121413]">Open Skin Analysis</a>
            </div>
          </section>`;

  return {
    routePath: path.join('products', product.slug),
    canonical,
    title,
    description,
    ogType: 'product',
    ogImage,
    jsonLd,
    mainHtml
  };
}

async function run() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const baseHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');

  for (const snapshot of ROUTE_SNAPSHOTS) {
    const routeDir = path.join(distDir, snapshot.routePath);
    await fs.mkdir(routeDir, { recursive: true });
    const rendered = applySeoToHtml(baseHtml, snapshot);
    await fs.writeFile(path.join(routeDir, 'index.html'), rendered, 'utf8');
    console.log(`[prerender-seo] Generated dist/${snapshot.routePath}/index.html`);
  }

  const products = await loadCatalogProducts();
  let productCount = 0;
  for (const product of products) {
    if (!product?.slug) continue;
    const snapshot = buildProductSnapshot(product);
    const productDir = path.join(distDir, snapshot.routePath);
    await fs.mkdir(productDir, { recursive: true });
    const rendered = applySeoToHtml(baseHtml, snapshot);
    await fs.writeFile(path.join(productDir, 'index.html'), rendered, 'utf8');
    productCount += 1;
  }
  console.log(`[prerender-seo] Generated ${productCount} product SEO snapshots under dist/products/<slug>/index.html`);
}

run().catch((err) => {
  console.error('[prerender-seo] Failed:', err);
  process.exit(1);
});
