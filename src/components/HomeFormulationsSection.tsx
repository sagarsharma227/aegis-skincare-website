import React, { useState, useRef } from 'react';
import { NavView, Product } from '../types';
import { PRODUCTS } from '../data/products';
import { resolveProductImage } from '../utils/productImages';
import { AegisImage } from './AegisImage';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface HomeFormulationsSectionProps {
  setCurrentView: (view: NavView) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

const FAST_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26
};

const FormulationHomeCard: React.FC<{
  product: Product;
  stepTag: string;
  index: number;
  isAdded: boolean;
  prefersReducedMotion: boolean;
  onSelect: () => void;
  onAdd: () => void;
}> = ({
  product,
  stepTag,
  index,
  isAdded,
  prefersReducedMotion,
  onSelect,
  onAdd
}) => {
  const image = resolveProductImage(product.id, product.image);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        ...FAST_SPRING,
        delay: prefersReducedMotion ? 0 : index * 0.05
      }}
      onPointerDown={(e) => {
        pointerStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        const start = pointerStartRef.current;
        pointerStartRef.current = null;
        if (start) {
          const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
          if (dist > 12) return;
        }
        onSelect();
      }}
      className="kinetic-card-trace group bg-[#F7F5F0] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[4px] p-5 sm:p-6 flex flex-col justify-between text-left transition-colors shadow-[0_14px_34px_-22px_rgba(18,20,19,0.22)] cursor-pointer"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[10px] font-mono-spec uppercase tracking-wider text-[#3A4A2E] font-semibold">
          <span>{stepTag}</span>
          <span className="text-[#2D332E] tabular-nums">{product.phLevel || 'pH Balanced'}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="relative block w-full aspect-[4/3.2] rounded-[3px] overflow-hidden border border-[#9E9788] bg-[#EAE5D9] cursor-pointer"
          aria-label={`Inspect ${product.name}`}
        >
          <AegisImage
            src={image}
            alt={product.name}
            priority={true}
            containerClassName="w-full h-full pointer-events-none"
            className="w-full h-full object-cover block"
            fallbackSrc={`/${product.id}.jpg`}
          />
        </button>

        <div className="space-y-1.5">
          <h3 className="font-serif-editorial text-xl text-[#121413] font-normal">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="hover:text-[#3A4A2E] transition-colors cursor-pointer text-left"
            >
              {product.name}
            </button>
          </h3>
          <p className="text-xs text-[#2D332E] leading-relaxed">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[#9E9788] flex items-center justify-between gap-3">
        <div className="font-mono-spec tabular-nums">
          <span className="text-base font-semibold text-[#121413]">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.originalPrice && (
            <span className="ml-1.5 text-xs text-[#2D332E] line-through">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAdd();
          }}
          className="btn-liquid-olive px-3.5 py-2 rounded-[3px] bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-[10.5px] font-mono-spec uppercase tracking-wider font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {isAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export const HomeFormulationsSection: React.FC<HomeFormulationsSectionProps> = ({
  setCurrentView,
  onSelectProduct,
  onAddToCart
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const triadItems = [
    {
      stepTag: 'HERO 01 · PURIFY',
      product: PRODUCTS.find((p) => p.id === 'aegis-purify') || PRODUCTS[0]
    },
    {
      stepTag: 'HERO 02 · CLEAR',
      product: PRODUCTS.find((p) => p.id === 'aegis-clear') || PRODUCTS[0]
    },
    {
      stepTag: 'HERO 03 · SHIELD MATTE',
      product: PRODUCTS.find((p) => p.id === 'aegis-shield-matte') || PRODUCTS[0]
    }
  ];

  const handleAdd = (product: Product) => {
    onAddToCart(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1600);
  };

  return (
    <section
      id="aegis-home-formulations"
      aria-label="Shop Clarifying Formulations"
      className="relative bg-transparent text-[#121413] py-20 lg:py-24 border-b border-[#9E9788] overflow-hidden text-left"
    >

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] font-mono-spec tracking-[0.22em] uppercase text-[#3A4A2E] font-semibold">
              SHOP FORMULATIONS · CORE TRIAD
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-[2.75rem] text-[#121413] font-normal leading-[1.1] tracking-tight text-balance">
              Individual Clarifying Formulas.
            </h2>
            <p className="text-sm text-[#2D332E] leading-relaxed">
              Every bottle inside the AEGIS CLEAR ROUTINE is calibrated to operate standalone or in sequence without pilling or barrier irritation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('shop')}
            className="px-4 py-2.5 rounded-[3px] border border-[#9E9788] bg-[#F7F5F0] hover:border-[#121413] text-[#121413] text-xs font-mono-spec uppercase tracking-[0.14em] font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            <span>Open Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {triadItems.map((item, idx) => (
            <FormulationHomeCard
              key={item.product.id}
              product={item.product}
              stepTag={item.stepTag}
              index={idx}
              isAdded={!!addedIds[item.product.id]}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={() => onSelectProduct(item.product.id)}
              onAdd={() => handleAdd(item.product)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
