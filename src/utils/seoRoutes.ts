import { NavView, Product } from '../types';
import { PRODUCTS } from '../data/products';

export const SITE_ORIGIN = 'https://aegismen.vercel.app';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/aegis-clear-routine.jpg`;

export interface RouteSeoMetadata {
  view: NavView;
  path: string;
  title: string;
  description: string;
  ogType: 'website' | 'article';
}

export const ROUTE_SEO_CONFIG: Record<string, RouteSeoMetadata> = {
  home: {
    view: 'home',
    path: '/',
    title: 'AEGIS MEN — Science × Simplicity Skincare for Men',
    description:
      'Science-led skincare essentials engineered for male dermal physiology. Formulated at pH 5.0–5.5 with 100% disclosed actives and zero synthetic fragrance.',
    ogType: 'website'
  },
  shop: {
    view: 'shop',
    path: '/shop',
    title: 'Shop Formulations & Bundles | AEGIS MEN',
    description:
      'Browse AEGIS MEN pH-balanced cleansers, 2% Salicylic Acid serums, 3:1:1 Ceramide barrier repair, invisible SPF 50 matte sunscreen, and 3-step kits.',
    ogType: 'website'
  },
  'skin-analysis': {
    view: 'skin-analysis',
    path: '/skin-analysis',
    title: 'Skin Analysis & Ingredient Checker | AEGIS MEN',
    description:
      'Complete our 4-step on-device skin diagnostic or scan your at-home INCI ingredient list for barrier compatibility and active conflicts.',
    ogType: 'website'
  },
  journal: {
    view: 'journal',
    path: '/journal',
    title: 'The AEGIS Journal — Practical Men’s Skincare Guides | AEGIS MEN',
    description:
      'Straightforward field guides covering oil control, razor burn prevention, matte SPF 50 wear in facial hair, post-workout breakouts, and pH science.',
    ogType: 'website'
  },
  about: {
    view: 'about',
    path: '/about',
    title: 'About AEGIS MEN & Formulation Standards | AEGIS MEN',
    description:
      'Discover how Founder & Chief Formulation Scientist Sagar in New Delhi engineered AEGIS MEN around 100% disclosed actives, pH 5.5 buffering, and 0% perfume.',
    ogType: 'website'
  },
  ingredients: {
    view: 'ingredients',
    path: '/ingredients',
    title: 'Active Ingredients & Formulation Index | AEGIS MEN',
    description:
      'Explore the exact percentages and physiological mechanisms behind Salicylic Acid, Niacinamide, Apple Amino Acids, 3:1:1 Ceramides, Ectoin, and Zinc PCA.',
    ogType: 'website'
  }
};

export function findProductByIdentifier(slugOrId: string | undefined | null): Product | undefined {
  if (!slugOrId) return undefined;
  const clean = decodeURIComponent(slugOrId).trim().toLowerCase();
  const normalized = clean === 'aegis-shield' ? 'aegis-shield-matte' : clean;
  return PRODUCTS.find(
    (p) => p.slug.toLowerCase() === normalized || p.id.toLowerCase() === normalized
  );
}

export function getProductPath(product: Pick<Product, 'slug'>): string {
  return `/product/${product.slug}`;
}

export function getViewPath(view: NavView, product?: Product | null): string {
  if (view === 'product' && product) {
    return getProductPath(product);
  }
  if (
    view === 'skin-analysis' ||
    view === 'skin-analyst' ||
    view === 'routines' ||
    view === 'quiz'
  ) {
    return '/skin-analysis';
  }
  return ROUTE_SEO_CONFIG[view]?.path || '/';
}

export function resolveLocationToView(pathname: string, hash: string): {
  view: NavView;
  normalizedPath: string;
  shouldReplaceHistory: boolean;
  productId?: string;
} {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const lowerPath = cleanPath.toLowerCase();
  const cleanHash = (hash || '').replace(/^#/, '').toLowerCase();

  // Check dedicated shareable product URLs (/product/:slug or /products/:slug)
  const productMatch = lowerPath.match(/^\/products?\/([^/]+)$/);
  if (productMatch?.[1]) {
    const matchedProduct = findProductByIdentifier(productMatch[1]);
    if (matchedProduct) {
      const canonicalProductPath = getProductPath(matchedProduct);
      return {
        view: 'product',
        normalizedPath: canonicalProductPath,
        shouldReplaceHistory: cleanPath !== canonicalProductPath,
        productId: matchedProduct.id
      };
    }
    return {
      view: 'shop',
      normalizedPath: '/shop',
      shouldReplaceHistory: true
    };
  }

  // Check explicit clean path routes first
  switch (lowerPath) {
    case '/shop':
      return { view: 'shop', normalizedPath: '/shop', shouldReplaceHistory: false };
    case '/skin-analysis': {
      const preservedHash =
        cleanHash === 'ingredient-checker' || cleanHash === 'diagnostic'
          ? `#${cleanHash}`
          : '';
      return {
        view: 'skin-analysis',
        normalizedPath: `/skin-analysis${preservedHash}`,
        shouldReplaceHistory: false
      };
    }
    case '/routines':
      return {
        view: 'skin-analysis',
        normalizedPath: '/skin-analysis',
        shouldReplaceHistory: true
      };
    case '/skin-analyst':
    case '/quiz': {
      const targetHash =
        cleanHash === 'ingredient-checker' ? `#${cleanHash}` : '';
      return {
        view: 'skin-analysis',
        normalizedPath: `/skin-analysis${targetHash}`,
        shouldReplaceHistory: true
      };
    }
    case '/journal':
      return { view: 'journal', normalizedPath: '/journal', shouldReplaceHistory: false };
    case '/about':
    case '/sagar':
      return {
        view: 'about',
        normalizedPath: '/about',
        shouldReplaceHistory: lowerPath === '/sagar'
      };
    case '/ingredients':
      return { view: 'ingredients', normalizedPath: '/ingredients', shouldReplaceHistory: false };
    default:
      break;
  }

  // Fallback compatibility for legacy hash links (#shop, #routines, #skin-analyst, #quiz, #tracker, #sagar, etc.)
  if (cleanHash && cleanHash !== 'main-content' && cleanHash !== 'aegis-home-faq') {
    if (cleanHash.startsWith('product/')) {
      const matched = findProductByIdentifier(cleanHash.replace('product/', ''));
      if (matched) {
        return {
          view: 'product',
          normalizedPath: getProductPath(matched),
          shouldReplaceHistory: true,
          productId: matched.id
        };
      }
    }
    if (cleanHash === 'sagar') {
      return { view: 'about', normalizedPath: '/about', shouldReplaceHistory: true };
    }
    if (cleanHash === 'ingredient-checker') {
      return {
        view: 'skin-analysis',
        normalizedPath: '/skin-analysis#ingredient-checker',
        shouldReplaceHistory: true
      };
    }
    if (
      cleanHash === 'routines' ||
      cleanHash === 'routine-builder' ||
      cleanHash === 'quiz' ||
      cleanHash === 'skin-analyst' ||
      cleanHash === 'skin-analysis' ||
      cleanHash === 'tracker' ||
      cleanHash === 'diagnostic'
    ) {
      return { view: 'skin-analysis', normalizedPath: '/skin-analysis', shouldReplaceHistory: true };
    }
    if (cleanHash === 'home') {
      return { view: 'home', normalizedPath: '/', shouldReplaceHistory: true };
    }
    if (
      cleanHash === 'shop' ||
      cleanHash === 'journal' ||
      cleanHash === 'about' ||
      cleanHash === 'ingredients'
    ) {
      return {
        view: cleanHash as NavView,
        normalizedPath: `/${cleanHash}`,
        shouldReplaceHistory: true
      };
    }
  }

  return { view: 'home', normalizedPath: '/', shouldReplaceHistory: false };
}

function setMetaTag(selector: string, attributeName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attributeName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyDocumentSeo(view: NavView, product?: Product | null): void {
  if (typeof document === 'undefined') return;

  if (view === 'product' && product) {
    const title = `${product.name} — ${product.subtitle} | AEGIS MEN`;
    const description = `${product.shortDescription} (${product.formulaSpec}, ${product.phLevel}). ₹${product.price.toLocaleString('en-IN')}.`;
    const canonicalUrl = `${SITE_ORIGIN}${getProductPath(product)}`;
    const ogImage = product.image.startsWith('http')
      ? product.image
      : `${SITE_ORIGIN}${product.image.startsWith('/') ? product.image : `/${product.image}`}`;

    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
    return;
  }

  const normalizedKey =
    view === 'quiz' || view === 'skin-analyst' || view === 'routines'
      ? 'skin-analysis'
      : view;
  const meta = ROUTE_SEO_CONFIG[normalizedKey] || ROUTE_SEO_CONFIG.home;
  const canonicalUrl = `${SITE_ORIGIN}${meta.path}`;

  document.title = meta.title;
  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.ogType);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', DEFAULT_OG_IMAGE);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);
}
