import { useEffect } from 'react';
import { PRODUCTS } from '../data/products';
import { JOURNAL_ARTICLES } from '../data/journal';
import { resolveProductImage } from '../utils/productImages';

/**
 * Preloads an image into browser cache using new Image()
 */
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
 * Preloads static bundled product and journal images once on mount for instant, zero-lag display.
 */
export const useAssetPreload = () => {
  useEffect(() => {
    PRODUCTS.forEach((product) => {
      preloadImage(resolveProductImage(product.id, product.image));
    });

    JOURNAL_ARTICLES.forEach((article) => {
      if (article.image) {
        preloadImage(article.image);
      }
    });
  }, []);
};
