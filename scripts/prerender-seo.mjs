import fs from 'node:fs/promises';
import path from 'node:path';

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
              Purposeful formulas for the skin concerns that matter. Disclosed active concentrations at physiological pH 5.0–5.5 with zero synthetic fragrance.
            </p>
          </section>
          <section class="space-y-4">
            <h2 class="font-serif text-2xl text-[#121413]">Cleansers, Serums, Moisturizers, Sun Protection &amp; Bundles</h2>
            <ul class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#3F4540]">
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>THE STARTER SYSTEM (&#8377;1,699)</strong> — Wash 150ml + Hydra 50ml + Shield Matte SPF 50.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS CLEAR ROUTINE (&#8377;1,799)</strong> — Purify 150ml + Clear Serum 30ml + Shield Matte SPF 50.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS WASH (&#8377;499)</strong> — 15% Apple Amino Acids + 0.5% Salicylic Acid pH 5.5 daily cleanser.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS PURIFY (&#8377;529)</strong> — 1.5% Salicylic Acid + 1.0% Zinc PCA clarifying gel wash.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS CLEAR (&#8377;749)</strong> — 2.0% Salicylic Acid + 10.0% Niacinamide + 1.0% Zinc PCA serum.</li>
              <li class="p-4 bg-[#F7F5F0] border border-[#B8B2A4]"><strong>AEGIS SHIELD MATTE SPF 50 (&#8377;799)</strong> — Broad-Spectrum SPF 50 PA++++ invisible matte UV fluid.</li>
            </ul>
          </section>`
  },
  {
    routePath: 'skin-analysis',
    canonical: `${SITE_ORIGIN}/skin-analysis`,
    title: 'Skin Analysis & Ingredient Checker | AEGIS MEN',
    description:
      'Complete our 4-step on-device skin diagnostic or scan your at-home INCI ingredient list for barrier compatibility and active conflicts.',
    mainHtml: `
          <section class="space-y-4">
            <p class="text-xs uppercase tracking-widest text-[#3A4A2E]">PERSONALIZED ASSESSMENT · ON-DEVICE PRIVACY</p>
            <h1 class="font-serif text-4xl sm:text-5xl text-[#0B0D0C]">Skin Analysis</h1>
            <p class="text-base text-[#2D332E] max-w-2xl">
              Diagnose your sebum profile, local climate exposure, and shaving cadence inside browser memory, and cross-check active ingredients already in your bathroom cabinet.
            </p>
          </section>
          <section class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#2D332E]">
            <div class="p-5 bg-[#F7F5F0] border border-[#9E9788] space-y-2">
              <h2 class="font-serif text-xl text-[#0B0D0C]">01 · Diagnostic</h2>
              <p>Evaluate oil control, barrier resilience, shaving sensitivity, and sun exposure strictly inside browser memory.</p>
            </div>
            <div class="p-5 bg-[#F7F5F0] border border-[#9E9788] space-y-2">
              <h2 class="font-serif text-xl text-[#0B0D0C]">02 · Ingredient Checker</h2>
              <p>Select or enter any cleanser, serum, or moisturizer INCI list to detect harsh sulfates, drying alcohols, fragrance triggers, and active conflicts.</p>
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
            <p>Based in New Delhi, India (DIPSAR alumni), overseeing emulsion stability, physiological pH 5.0–5.5 buffering, and high-humidity sun defense.</p>
          </section>`
  }
];

function applySeoToHtml(html, snapshot) {
  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${snapshot.title}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${snapshot.description}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${snapshot.canonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${snapshot.title}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${snapshot.description}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${snapshot.canonical}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${snapshot.title}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${snapshot.description}" />`
  );
  out = out.replace(
    /<!--AEGIS_STATIC_MAIN_START-->[\s\S]*?<!--AEGIS_STATIC_MAIN_END-->/,
    `<!--AEGIS_STATIC_MAIN_START-->\n${snapshot.mainHtml}\n          <!--AEGIS_STATIC_MAIN_END-->`
  );
  return out;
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
}

run().catch((err) => {
  console.error('[prerender-seo] Failed:', err);
  process.exit(1);
});
