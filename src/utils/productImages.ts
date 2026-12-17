// Static product image registry ensuring instant synchronous image availability
import purifyImg from '../assets/products/aegis-purify.jpg';
import clearImg from '../assets/products/aegis-clear.jpg';
import shieldMatteImg from '../assets/products/aegis-shield-matte.jpg';
import shieldImg from '../assets/products/aegis-shield.jpg';
import repairImg from '../assets/products/aegis-repair.jpg';
import washImg from '../assets/products/aegis-wash.jpg';
import recoverImg from '../assets/products/aegis-recover.jpg';
import brightImg from '../assets/products/aegis-bright.jpg';
import eyeImg from '../assets/products/aegis-eye.jpg';
import calmImg from '../assets/products/aegis-calm.jpg';
import matteImg from '../assets/products/aegis-matte.jpg';
import hydrateImg from '../assets/products/aegis-hydrate.jpg';
import hydraImg from '../assets/products/aegis-hydra.jpg';
import afterImg from '../assets/products/aegis-after.jpg';
import bodyWashImg from '../assets/products/aegis-body-wash.jpg';
import barrierImg from '../assets/products/aegis-barrier.jpg';
import evenImg from '../assets/products/aegis-even.jpg';
import spotImg from '../assets/products/aegis-spot.jpg';
import shieldHydrateImg from '../assets/products/aegis-shield-hydrate.jpg';
import shavingRecoveryImg from '../assets/products/aegis-shaving-recovery.jpg';
import clearRoutineImg from '../assets/products/aegis-clear-routine.jpg';
import starterBundleImg from '../assets/products/aegis-starter-bundle.jpg';
import oilControlSetImg from '../assets/products/aegis-oil-control-set.jpg';
import barrierResetImg from '../assets/products/aegis-barrier-reset.jpg';
import brightRoutineImg from '../assets/products/aegis-bright-routine.jpg';
import evenRoutineImg from '../assets/products/aegis-even-routine.jpg';

export const STATIC_PRODUCT_IMAGES: Record<string, string> = {
  'aegis-purify': purifyImg,
  'aegis-clear': clearImg,
  'aegis-shield-matte': shieldMatteImg,
  'aegis-shield': shieldMatteImg || shieldImg,
  'aegis-repair': repairImg,
  'aegis-wash': washImg,
  'aegis-recover': recoverImg,
  'aegis-bright': brightImg,
  'aegis-eye': eyeImg,
  'aegis-calm': calmImg,
  'aegis-matte': matteImg,
  'aegis-hydrate': hydrateImg,
  'aegis-hydra': hydraImg,
  'aegis-after': afterImg,
  'aegis-body-wash': bodyWashImg,
  'aegis-barrier': barrierImg,
  'aegis-even': evenImg,
  'aegis-spot': spotImg,
  'aegis-shield-hydrate': shieldHydrateImg,
  'aegis-shaving-recovery': shavingRecoveryImg,
  'aegis-clear-routine': clearRoutineImg,
  'aegis-starter-bundle': starterBundleImg,
  'aegis-oil-control-set': oilControlSetImg,
  'aegis-barrier-reset': barrierResetImg,
  'aegis-bright-routine': brightRoutineImg,
  'aegis-even-routine': evenRoutineImg,
};

/**
 * Synchronous, fail-safe product image resolver.
 * Always returns a valid, immediately accessible image URL.
 */
export function resolveProductImage(productId?: string, currentUrl?: string): string {
  if (productId) {
    const cleanId = productId.toLowerCase().trim();
    if (STATIC_PRODUCT_IMAGES[cleanId]) {
      return STATIC_PRODUCT_IMAGES[cleanId];
    }
  }

  if (currentUrl) {
    // If it's a bundled asset URL or data/blob, use it directly
    if (
      currentUrl.startsWith('data:') ||
      currentUrl.startsWith('blob:') ||
      currentUrl.includes('/assets/')
    ) {
      return currentUrl;
    }

    // Try matching filename to known static product image
    const fileName = currentUrl.split('/').pop()?.replace(/\.jpg|\.png/i, '');
    if (fileName && STATIC_PRODUCT_IMAGES[fileName]) {
      return STATIC_PRODUCT_IMAGES[fileName];
    }

    if (!currentUrl.includes('unsplash.com') && !currentUrl.includes('/art-')) {
      return currentUrl.startsWith('/') ? currentUrl : `/${currentUrl}`;
    }
  }

  if (productId) {
    return `/${productId}.jpg`;
  }

  return purifyImg;
}
