import { PRODUCTS } from '../../src/data/products';

export interface SiteManifest {
  brand: string;
  disclosure: {
    type: string;
    creator: string;
    email: string;
    github: string;
  };
  routes: { path: string; label: string; summary: string }[];
  policies: {
    shipping: string;
    returns: string;
    checkout: string;
    phonePlaceholder: string;
  };
  skinAnalystOverview: string;
  journalGuides: { id: string; title: string }[];
  products: {
    id: string;
    name: string;
    priceINR: number;
    size: string;
    ph: string;
    category: string;
    actives: string[];
    am: string;
    pm: string;
    concerns: string[];
    bundle: boolean;
  }[];
}

export const SITE_CONTACT = {
  creator: 'Sagar Sharma',
  email: 'sagarsharma227.india@gmail.com',
  github: 'https://github.com/sagarsharma227/aegis-skincare-website',
  origin: 'https://aegismen.vercel.app'
} as const;

export const JOURNAL_INDEX = [
  { id: 'art-morning-routine-90-seconds', title: 'The 90-Second Morning Routine That Actually Sticks' },
  { id: 'art-matte-sunscreen-no-white-cast', title: 'Invisible Matte SPF 50 Over Stubble With Zero White Cast' },
  { id: 'art-stop-razor-burn-and-neck-bumps', title: 'How to Stop Razor Burn and Neck Bumps' },
  { id: 'art-control-midday-shine-and-blackheads', title: 'Controlling Midday Shine Without Stripping Your Skin' },
  { id: 'art-why-skin-feels-tight-after-showering', title: 'Why Skin Feels Tight After Showering — and How pH 5.5 Fixes It' },
  { id: 'art-night-reset-skin-recovery', title: 'Night Reset: Supporting Overnight Barrier Recovery' },
  { id: 'art-post-workout-sweat-breakouts', title: 'Preventing Post-Workout Sweat Breakouts' },
  { id: 'art-puffy-morning-eyes-dark-circles', title: 'Puffy Morning Eyes & Dark Circles Explained' }
] as const;

let cachedManifest: SiteManifest | null = null;
let cachedManifestJson: string | null = null;

export function getLiveSiteManifest(): SiteManifest {
  if (cachedManifest) return cachedManifest;

  cachedManifest = {
    brand: 'AEGIS MEN',
    disclosure: {
      type: 'Interactive concept/portfolio skincare storefront',
      creator: SITE_CONTACT.creator,
      email: SITE_CONTACT.email,
      github: SITE_CONTACT.github
    },
    routes: [
      { path: '/', label: 'Home', summary: 'Flagship AEGIS CLEAR ROUTINE 3-step showcase and brand standards.' },
      { path: '/shop', label: 'Shop', summary: 'Full catalog with filters for Skin Type, Concern (including No Specific Concern / Daily Maintenance), Key Ingredient, Size (ml), and Price.' },
      { path: '/skin-analysis', label: 'Skin Analysis', summary: 'Guided 6-question check + At-Home Ingredient Checker (on-device privacy, no email gate).' },
      { path: '/journal', label: 'Journal', summary: 'Practical everyday skincare guides for men.' },
      { path: '/about', label: 'About', summary: 'Formulation standards, Sagar Sharma profile, GitHub repo & feedback contact.' },
      { path: '/ingredients', label: 'Ingredients', summary: 'Disclosed actives directory.' }
    ],
    policies: {
      shipping: 'Demo showcase copy: free express shipping over ₹999, 2–4 business day illustrative dispatch.',
      returns: 'Demo showcase copy: 14-day formulation guarantee (illustrative concept policy only).',
      checkout: 'Concept checkout only — no live card/UPI fields and no real payments or orders created.',
      phonePlaceholder: '+91 11 0000 0000 (non-routable placeholder)'
    },
    skinAnalystOverview:
      'Auto-advance guided diagnostic covering Skin Type, Concerns (including No Major Problem — Daily Maintenance), Sun Exposure, Climate, Shaving Cadence, and Current Routine. Generates personalized AM/PM protocols persisted in localStorage.',
    journalGuides: JOURNAL_INDEX.map((j) => ({ id: j.id, title: j.title })),
    products: PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      priceINR: p.price,
      size: p.volume,
      ph: p.phLevel,
      category: p.category,
      actives: p.keyActives.slice(0, 3).map((a) => `${a.concentration} ${a.name}`.trim()),
      am: p.protocolAM.slice(0, 90),
      pm: p.protocolPM.slice(0, 90),
      concerns: p.concerns.filter((c) => c !== 'all'),
      bundle: Boolean(p.isBundle)
    }))
  };

  return cachedManifest;
}

export function getLiveSiteManifestJson(): string {
  if (cachedManifestJson) return cachedManifestJson;
  cachedManifestJson = JSON.stringify(getLiveSiteManifest());
  return cachedManifestJson;
}
