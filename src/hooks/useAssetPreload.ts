import { useEffect } from 'react';
import { PRODUCTS } from '../data/products';
import { resolveProductImage } from '../utils/productImages';

const HERO_PRODUCT_IDS = [
  'aegis-clear-routine',
  'aegis-purify',
  'aegis-clear',
  'aegis-shield-matte'
] as const;

const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    img.src = src;
    img.onload = () => resolve();
    img.onerror = () => resolve();
  });
};

/**
 * Eagerly preloads only immediate Home/Hero images on mount.
 * Below-the-fold, Shop, and Journal images load lazily on demand.
 */
export const useAssetPreload = () => {
  useEffect(() => {
    HERO_PRODUCT_IDS.forEach((id) => {
      const product = PRODUCTS.find((p) => p.id === id);
      const src = resolveProductImage(id, product?.image);
      preloadImage(src);
    });
  }, []);
};
