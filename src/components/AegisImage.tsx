import React, { useState, useEffect, useMemo } from 'react';
import { AegisMonogram } from './AegisMonogram';
import { resolveProductImage } from '../utils/productImages';

interface AegisImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackSrc?: string;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
  children?: React.ReactNode;
}

export const AegisImage: React.FC<AegisImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  fallbackSrc,
  loading = 'lazy',
  priority = false,
  onClick,
  children
}) => {
  const candidates = useMemo(() => {
    const list: string[] = [];
    const addUnique = (url?: string) => {
      if (!url || url.includes('unsplash.com') || url.includes('/art-')) return;
      if (!list.includes(url)) list.push(url);
    };

    const resolvedStatic = resolveProductImage(undefined, src);
    if (resolvedStatic) addUnique(resolvedStatic);

    addUnique(src);
    addUnique(fallbackSrc);

    if (
      src &&
      !src.startsWith('data:') &&
      !src.startsWith('blob:') &&
      !src.startsWith('/assets/') &&
      !src.includes('/src/assets/')
    ) {
      const baseName = src.split('/').pop();
      if (baseName) {
        addUnique(`/${baseName}`);
        addUnique(`/images/products/${baseName}`);
        addUnique(`/images/bundles/${baseName}`);
      }
    }

    if (fallbackSrc && !fallbackSrc.includes('unsplash.com')) {
      const fbBase = fallbackSrc.split('/').pop();
      if (fbBase) {
        addUnique(`/images/products/${fbBase}`);
        addUnique(`/images/bundles/${fbBase}`);
      }
    }

    addUnique('/images/placeholder-product.jpg');
    return list;
  }, [src, fallbackSrc]);

  const [candidateIndex, setCandidateIndex] = useState(0);
  const [hasFatalError, setHasFatalError] = useState(false);

  useEffect(() => {
    setCandidateIndex(0);
    setHasFatalError(candidates.length === 0);
  }, [candidates]);

  const handleError = () => {
    if (candidateIndex + 1 < candidates.length) {
      setCandidateIndex((prev) => prev + 1);
    } else {
      setHasFatalError(true);
    }
  };

  const activeSrc = candidates[candidateIndex] || '';

  return (
    <span
      onClick={onClick}
      className={`block relative overflow-hidden bg-[#E2DCD0] ${containerClassName}`}
    >
      {hasFatalError || !activeSrc ? (
        <span className="w-full h-full min-h-[140px] bg-[#181A19] text-[#F7F5F0] flex flex-col items-center justify-center p-4 text-center border border-[#3E453D]">
          <AegisMonogram size={28} showWordmark={false} color="#A7B69F" accentColor="#D6D1C6" decorative={true} />
          <span className="mt-3 font-serif-editorial text-sm tracking-wide text-[#F7F5F0] leading-snug">
            {alt}
          </span>
          <span className="mt-1 font-mono-spec text-[9px] uppercase tracking-[0.2em] text-[#A7B69F]">
            AEGIS MEN FORMULATION
          </span>
        </span>
      ) : (
        <img
          src={activeSrc}
          alt={alt}
          loading={priority ? 'eager' : loading}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onError={handleError}
          className={`w-full h-full object-cover block ${className}`}
        />
      )}

      {children}
    </span>
  );
};
