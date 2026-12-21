import React, { useState, useEffect } from "react";
import { Product } from "../types";
import { resolveProductImage } from "../utils/productImages";
import { AegisMonogram } from "./AegisMonogram";

interface ProductPackagingViewProps {
  product: Product;
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  className?: string;
}

export const ProductPackagingView: React.FC<ProductPackagingViewProps> = ({
  product,
  size = "md",
  className = "",
}) => {
  const cleanProductName = product.name
    .replace(/^THE AEGIS /i, "")
    .replace(/^AEGIS /i, "")
    .trim();
  const resolved = resolveProductImage(product.id, product.image);
  const [retryStage, setRetryStage] = useState<0 | 1 | 2>(0);
  const [imgSrc, setImgSrc] = useState(resolved);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setImgSrc(resolved);
    setRetryStage(0);
    setFailed(false);
  }, [resolved]);

  const handleImgError = () => {
    if (retryStage === 0 && product.image && product.image !== resolved && !product.image.includes("unsplash.com")) {
      setRetryStage(1);
      setImgSrc(product.image);
    } else if (retryStage < 2 && imgSrc !== `/${product.id}.jpg`) {
      setRetryStage(2);
      setImgSrc(`/${product.id}.jpg`);
    } else {
      setFailed(true);
    }
  };

  // Thumbnail sizes (xs, sm)
  if (size === "xs" || size === "sm") {
    return (
      <div
        className={`relative w-full h-full bg-[#181A19] overflow-hidden group/thumb ${className}`}
      >
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-[#181A19] text-[#F7F5F0]">
            <AegisMonogram size={14} showWordmark={false} decorative={true} color="#8C9B86" />
          </div>
        ) : (
          <img
            src={imgSrc}
            alt={product.name}
            onError={handleImgError}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end">
          <span className="text-[6px] font-mono-spec font-bold text-[#F7F5F0] uppercase truncate">
            {cleanProductName}
          </span>
        </div>
      </div>
    );
  }

  // Full sizes (md, lg, hero)
  const containerHeight =
    size === "hero"
      ? "h-72 sm:h-84"
      : size === "lg"
        ? "h-80 sm:h-96"
        : "h-64 sm:h-72";

  return (
    <div
      className={`relative w-full ${containerHeight} bg-[#181A19] rounded-[3px] overflow-hidden flex flex-col justify-end select-none border border-[#3E453D] shadow-inner group ${className}`}
    >
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#181A19] text-[#F7F5F0]">
          <AegisMonogram size={28} showWordmark={false} decorative={true} color="#8C9B86" />
          <span className="mt-2 font-serif-editorial text-sm">{product.name}</span>
        </div>
      ) : (
        <img
          src={imgSrc}
          alt={product.name}
          onError={handleImgError}
          className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.03]"
          referrerPolicy="no-referrer"
        />
      )}

      {/* Lighting / Gradient Overlay to ensure text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
    </div>
  );
};
