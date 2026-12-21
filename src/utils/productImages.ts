// Only eager-import immediate above-the-fold Home/Hero product images.
// All other catalog images load lazily from /images/products/<id>.jpg on scroll/navigation/hover.
import purifyImg from '../assets/products/aegis-purify.jpg';
import clearImg from '../assets/products/aegis-clear.jpg';
import shieldMatteImg from '../assets/products/aegis-shield-matte.jpg';
import clearRoutineImg from '../assets/products/aegis-clear-routine.jpg';

export const STATIC_PRODUCT_IMAGES: Record<string, string> = {
  'aegis-purify': purifyImg,
  'aegis-clear': clearImg,
  'aegis-shield-matte': shieldMatteImg,
  'aegis-clear-routine': clearRoutineImg
};

const KNOWN_PRODUCT_SLUGS = new Set([
  'aegis-purify',
  'aegis-clear',
  'aegis-shield-matte',
  'aegis-shield',
  'aegis-repair',
  'aegis-wash',
  'aegis-recover',
  'aegis-bright',
  'aegis-eye',
  'aegis-calm',
  'aegis-matte',
  'aegis-hydrate',
  'aegis-hydra',
  'aegis-after',
  'aegis-body-wash',
  'aegis-barrier',
  'aegis-even',
  'aegis-spot',
  'aegis-shield-hydrate',
  'aegis-shaving-recovery',
  'aegis-clear-routine',
  'aegis-starter-bundle',
  'aegis-oil-control-set',
  'aegis-barrier-reset',
  'aegis-bright-routine',
  'aegis-even-routine'
]);

const BUNDLE_SLUGS = new Set([
  'aegis-clear-routine',
  'aegis-starter-bundle',
  'aegis-oil-control-set',
  'aegis-barrier-reset',
  'aegis-bright-routine',
  'aegis-even-routine'
]);

const preloadedUrls = new Set<string>();

function getCatalogImagePath(slug: string): string {
  return BUNDLE_SLUGS.has(slug) ? `/images/bundles/${slug}.jpg` : `/images/products/${slug}.jpg`;
}

/**
 * Synchronous, fail-safe product image resolver.
 * Hero images use eager bundled assets; non-hero catalog images resolve lazily via /images/products/ or /images/bundles/.
 */
export function resolveProductImage(productId?: string, currentUrl?: string): string {
  if (productId) {
    const cleanId = productId.toLowerCase().trim();
    if (STATIC_PRODUCT_IMAGES[cleanId]) {
      return STATIC_PRODUCT_IMAGES[cleanId];
    }
    if (KNOWN_PRODUCT_SLUGS.has(cleanId)) {
      return getCatalogImagePath(cleanId);
    }
  }

  if (currentUrl) {
    if (
      currentUrl.startsWith('data:') ||
      currentUrl.startsWith('blob:') ||
      currentUrl.includes('/assets/')
    ) {
      return currentUrl;
    }

    const fileName = currentUrl.split('/').pop()?.replace(/\.(jpg|jpeg|png|webp)$/i, '').toLowerCase();
    if (fileName && STATIC_PRODUCT_IMAGES[fileName]) {
      return STATIC_PRODUCT_IMAGES[fileName];
    }
    if (fileName && KNOWN_PRODUCT_SLUGS.has(fileName)) {
      return getCatalogImagePath(fileName);
    }

    if (!currentUrl.includes('unsplash.com') && !currentUrl.includes('/art-')) {
      return currentUrl.startsWith('/') ? currentUrl : `/${currentUrl}`;
    }
  }

  if (productId) {
    return getCatalogImagePath(productId.toLowerCase().trim());
  }

  return purifyImg;
}

/**
 * Light on-demand hover/intent preload helper for lazy product images.
 */
export function preloadProductImage(productId?: string, currentUrl?: string): void {
  if (typeof window === 'undefined') return;
  const resolved = resolveProductImage(productId, currentUrl);
  if (!resolved || preloadedUrls.has(resolved)) return;
  preloadedUrls.add(resolved);
  const img = new Image();
  img.decoding = 'async';
  img.src = resolved;
}
