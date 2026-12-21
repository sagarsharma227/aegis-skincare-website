import React, { useState, useEffect } from "react";
import { JournalArticle, NavView, Product } from "../types";
import { JOURNAL_ARTICLES } from "../data/journal";
import { PRODUCTS } from "../data/products";
import {
  Clock,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  User,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Check,
  Sparkles,
  Layers,
  ShoppingBag,
} from "lucide-react";
import { motion, LayoutGroup, useReducedMotion } from "motion/react";

interface JournalViewProps {
  setCurrentView: (view: NavView) => void;
  onSelectProduct?: (productId: string) => void;
  onAddToCart?: (product: Product, quantity?: number) => void;
  initialArticleId?: string | null;
  onConsumeInitialArticle?: () => void;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const EXPAND_SPRING = {
  type: "spring" as const,
  stiffness: 280,
  damping: 30,
};

const JournalReadingHero: React.FC<{
  article: JournalArticle;
  prefersReducedMotion: boolean;
}> = ({ article, prefersReducedMotion }) => {
  return (
    <motion.div
      layoutId={prefersReducedMotion ? undefined : `journal-cover-${article.id}`}
      transition={prefersReducedMotion ? { duration: 0 } : EXPAND_SPRING}
      className="relative w-full aspect-16/9 lg:aspect-[21/9] bg-[#181A19] rounded-[4px] overflow-hidden border border-[#9E9788] shadow-md group/hero"
    >
      <img
        src={article.image}
        alt={article.title}
        loading="eager"
        className="w-full h-full object-cover object-[50%_22%] block"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121413]/45 via-transparent to-transparent" />
    </motion.div>
  );
};

const RelatedJournalProductCard: React.FC<{
  product: Product;
  onSelectProduct?: (productId: string) => void;
  isAdded: boolean;
  onAddClick: (product: Product) => void;
}> = ({ product, onSelectProduct, isAdded, onAddClick }) => {
  return (
    <div className="kinetic-card-trace bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 space-y-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold pb-2 border-b border-[#9E9788]">
        <span>FEATURED FORMULA</span>
        <span>{product.stepNumber}</span>
      </div>

      {/* Clean Clinical Formula Specification (Zero Bottles / Clean Architecture) */}
      <button
        type="button"
        onClick={() => onSelectProduct && onSelectProduct(product.id)}
        className="w-full text-left p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1.5 cursor-pointer hover:border-[#3A4A2E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E]"
      >
        <div className="flex items-center justify-between text-[9px] font-mono-spec font-bold text-[#3A4A2E]">
          <span>{product.stepCategory || 'TARGETED ACTIVE'}</span>
          <span>{product.volume ? product.volume.split('/')[0].trim() : 'FULL SIZE'}</span>
        </div>
        <p className="font-mono-spec text-[10.5px] text-[#121413] font-semibold tracking-wide leading-tight">
          {product.formulaSpec}
        </p>
      </button>

      <div className="space-y-1">
        <h3 className="font-serif-editorial text-lg font-medium text-[#121413] leading-snug">
          <button
            type="button"
            onClick={() => onSelectProduct && onSelectProduct(product.id)}
            className="text-left hover:text-[#3A4A2E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] rounded-[2px]"
          >
            {product.name}
          </button>
        </h3>
        <p className="text-xs text-[#2D332E]">{product.subtitle}</p>
        <div className="flex items-baseline justify-between pt-2">
          <span className="font-mono-spec font-bold text-[#121413] text-base tabular-nums">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold truncate max-w-[140px]">
            {product.formulaSpec}
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-[#9E9788]">
        <button
          type="button"
          onClick={() => onAddClick(product)}
          className={`btn-liquid-olive w-full py-2.5 rounded-[3px] font-mono-spec text-xs uppercase tracking-wider font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer tabular-nums ${
            isAdded
              ? "bg-[#181A19] text-[#F7F5F0]"
              : "bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0]"
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#8C9B86]" />
              <span>ADDED TO BAG</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5 text-[#F7F5F0]" />
              <span>ADD TO BAG · ₹{product.price.toLocaleString("en-IN")}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

const JournalCard: React.FC<{
  article: JournalArticle;
  index: number;
  prefersReducedMotion: boolean;
  onSelect: (article: JournalArticle) => void;
}> = ({ article, index, prefersReducedMotion, onSelect }) => {
  return (
    <motion.article
      id={`journal-card-${article.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: "spring",
        stiffness: 250,
        damping: 26,
        delay: prefersReducedMotion ? 0 : (index % 3) * 0.05,
      }}
      className="kinetic-card-trace group bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] overflow-hidden flex flex-col justify-between hover:border-[#3A4A2E] transition-colors duration-200 shadow-[0_14px_30px_-22px_rgba(18,20,19,0.2)] text-left"
    >
      <button
        type="button"
        onClick={() => onSelect(article)}
        className="w-full text-left flex flex-col flex-1 justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3A4A2E]"
      >
        <div className="space-y-4 w-full">
          {/* Shared-Layout Expandable Cover Image */}
          <motion.div
            layoutId={prefersReducedMotion ? undefined : `journal-cover-${article.id}`}
            transition={prefersReducedMotion ? { duration: 0 } : EXPAND_SPRING}
            className="aspect-16/9 bg-[#181A19] overflow-hidden relative group/img border-b border-[#9E9788]"
          >
            <img
              src={article.image}
              alt={article.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_22%] block pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121413]/70 via-transparent to-transparent pointer-events-none" />

            {/* Category & Read Time Tags */}
            <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 z-10">
              <span className="px-2.5 py-1 bg-[#181A19]/92 text-[#F7F5F0] text-[9px] font-mono-spec tracking-wider font-bold rounded-[2px] border border-[#3E453D] uppercase">
                {article.category}
              </span>
              <span className="px-2 py-1 bg-[#3A4A2E] text-[#F7F5F0] text-[9px] font-mono-spec font-bold rounded-[2px] flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                {article.readTime}
              </span>
            </div>
          </motion.div>

          {/* Article Summary & Details */}
          <div className="p-6 sm:p-7 space-y-3">
            <div className="text-[11px] font-mono-spec text-[#2D332E] flex items-center gap-2">
              <span>{article.date}</span>
              <span>·</span>
              <span className="text-[#3A4A2E] font-semibold">Everyday Skin Guide</span>
            </div>

            <h3 className="font-serif-editorial text-xl sm:text-2xl font-normal text-[#121413] group-hover:text-[#3A4A2E] transition-colors leading-snug">
              {article.title}
            </h3>

            <p className="text-xs sm:text-sm text-[#2D332E] leading-relaxed pt-1">
              {article.summary}
            </p>

            {article.clinicalKeypoints && article.clinicalKeypoints.length > 0 && (
              <div className="mt-3 p-3.5 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1.5">
                <span className="text-[9px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider block">
                  ESSENTIALS TAKEAWAY
                </span>
                <p className="text-[11px] text-[#121413] leading-relaxed font-medium">
                  {article.clinicalKeypoints[0]}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer / Author & Read Action */}
        <div className="w-full p-6 sm:p-7 pt-4 border-t border-[#9E9788]/70 mt-2 flex items-center justify-between text-[11px] font-mono-spec text-[#2D332E]">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#3A4A2E]" />
            <span className="text-[#121413] font-medium">{article.author}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#3A4A2E] font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1.5">
              <span>Read Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  );
};

export const JournalView: React.FC<JournalViewProps> = ({
  setCurrentView,
  onSelectProduct,
  onAddToCart,
  initialArticleId,
  onConsumeInitialArticle,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [readingArticle, setReadingArticle] = useState<JournalArticle | null>(() => {
    if (!initialArticleId) return null;
    return JOURNAL_ARTICLES.find((a) => a.id === initialArticleId) || null;
  });
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  useEffect(() => {
    if (initialArticleId) {
      const target = JOURNAL_ARTICLES.find((a) => a.id === initialArticleId);
      if (target) {
        setReadingArticle(target);
      }
      onConsumeInitialArticle?.();
    }
  }, [initialArticleId, onConsumeInitialArticle]);

  const categories = [
    "ALL",
    "ROUTINES",
    "SUN CARE",
    "SHAVING",
    "INGREDIENTS",
    "DAILY HABITS",
  ];

  const filteredArticles =
    selectedCategory === "ALL"
      ? JOURNAL_ARTICLES
      : JOURNAL_ARTICLES.filter((a) => a.category === selectedCategory);

  useEffect(() => {
    if (readingArticle) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [readingArticle]);

  const handleCopyCitation = (article: JournalArticle) => {
    const citation = `${article.author}. "${article.title}." AEGIS Journal (${article.date}). https://aegismen.vercel.app/journal`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(citation);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleAddRelatedProduct = (product: Product) => {
    if (onAddToCart) {
      onAddToCart(product, 1);
      setAddedProductId(product.id);
      setTimeout(() => setAddedProductId(null), 1800);
    }
  };

  return (
    <div id="aegis-journal-root" className="relative z-10 min-h-screen bg-transparent text-[#121413] pb-24">
      {/* Editorial Journal Top Ribbon */}
      <div className="bg-[#181A19] text-[#F7F5F0] py-2.5 px-4 text-center border-b border-[#3E453D]">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] font-mono-spec">
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[#A7B69F]" />
            <span className="font-semibold tracking-wider uppercase">
              THE AEGIS JOURNAL · CLEAR HABITS. BETTER SKIN.
            </span>
          </div>
          <span className="hidden sm:inline text-[#D6D1C6] tracking-widest text-[10px]">
            PRACTICAL DAILY GROOMING GUIDES
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <LayoutGroup id="aegis-journal-layout-group">
          {readingArticle ? (
            <motion.div
              key={`article-${readingArticle.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EDITORIAL_EASE }}
              className="space-y-8 sm:space-y-10"
            >
              {/* Back to Index Navigation */}
              <div className="flex items-center justify-between border-b border-[#9E9788] pb-4">
                <button
                  id="journal-back-btn"
                  type="button"
                  onClick={() => setReadingArticle(null)}
                  className="flex items-center gap-2 text-xs font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider hover:text-[#121413] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to All Guides</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyCitation(readingArticle)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] text-[#121413] text-[11px] font-mono-spec uppercase rounded-[3px] transition-colors cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3A4A2E]" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-[#2D332E]" />
                        <span>Share Guide</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Full-Width Expanded Cover Photo Hero Banner */}
              <JournalReadingHero
                article={readingArticle}
                prefersReducedMotion={prefersReducedMotion}
              />

              {/* Main Reading Frame */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-8 space-y-10 text-left">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-spec font-bold uppercase text-[#3A4A2E]">
                      <span className="px-2 py-0.5 bg-[#F7F5F0] border border-[#9E9788] rounded-[2px]">
                        {readingArticle.category}
                      </span>
                      <span>·</span>
                      <span>{readingArticle.date}</span>
                      <span>·</span>
                      <span className="px-2 py-0.5 bg-[#3A4A2E] text-[#F7F5F0] rounded-[2px]">
                        {readingArticle.readTime}
                      </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif-editorial text-[#121413] leading-[1.12] tracking-tight">
                      {readingArticle.title}
                    </h1>

                    {readingArticle.subtitle && (
                      <p className="text-base sm:text-lg font-serif-editorial italic text-[#2D332E] leading-relaxed">
                        {readingArticle.subtitle}
                      </p>
                    )}

                    <div className="pt-3 flex items-center gap-3 border-t border-[#9E9788] text-xs font-mono-spec text-[#2D332E]">
                      <div className="w-8 h-8 rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center font-bold">
                        {readingArticle.author.charAt(0)}
                      </div>
                      <div>
                        <strong className="text-[#121413] block">{readingArticle.author}</strong>
                        {readingArticle.authorRole && (
                          <span className="text-[11px] text-[#2D332E]">{readingArticle.authorRole}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Key Takeaways Box (Full 1px Architectural Border, No Left Accent Bar) */}
                  {readingArticle.clinicalKeypoints && (
                    <div className="p-6 sm:p-7 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-4 shadow-xs">
                      <div className="flex items-center gap-2 text-[#3A4A2E] text-xs font-mono-spec font-bold uppercase tracking-wider">
                        <Sparkles className="w-4 h-4" />
                        <span>WHAT YOU WILL LEARN</span>
                      </div>
                      <p className="text-sm font-medium text-[#121413] leading-relaxed">
                        {readingArticle.summary}
                      </p>
                      <ul className="space-y-2.5 pt-2 border-t border-[#9E9788]">
                        {readingArticle.clinicalKeypoints.map((point, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs text-[#2D332E]">
                            <CheckCircle2 className="w-4 h-4 text-[#3A4A2E] shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Multi-Section Narrative */}
                  <div className="space-y-7 text-[#121413] font-serif-editorial leading-relaxed">
                    {readingArticle.content &&
                      readingArticle.content.map((block, idx) => {
                        if (block.startsWith("## ")) {
                          return (
                            <h2
                              key={idx}
                              className="text-2xl font-serif-editorial text-[#121413] font-semibold tracking-tight pt-4 border-b border-[#9E9788] pb-2"
                            >
                              {block.replace("## ", "")}
                            </h2>
                          );
                        }
                        if (block.startsWith("> ")) {
                          return (
                            <blockquote
                              key={idx}
                              className="p-5 my-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] italic text-[#121413] font-serif-editorial text-base sm:text-lg leading-relaxed"
                            >
                              “{block.replace("> ", "").replace(/^"|"$/g, "")}”
                            </blockquote>
                          );
                        }
                        if (block.startsWith("• ")) {
                          return (
                            <div
                              key={idx}
                              className="flex items-start gap-2.5 text-sm sm:text-base text-[#2D332E] font-sans leading-relaxed pl-2"
                            >
                              <span className="text-[#3A4A2E] font-bold mt-0.5">•</span>
                              <p>{block.replace("• ", "")}</p>
                            </div>
                          );
                        }
                        return (
                          <p
                            key={idx}
                            className="text-sm sm:text-base text-[#2D332E] font-sans leading-relaxed"
                          >
                            {block}
                          </p>
                        );
                      })}
                  </div>

                  {/* Further Reading / References */}
                  {((readingArticle.references && readingArticle.references.length > 0) ||
                    (readingArticle.studies && readingArticle.studies.length > 0)) && (
                    <div className="pt-6 border-t border-[#9E9788] space-y-3">
                      <h3 className="text-xs font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider">
                        SOURCES &amp; FURTHER READING
                      </h3>
                      <ul className="space-y-1.5 text-xs font-mono-spec text-[#2D332E]">
                        {(readingArticle.references || readingArticle.studies || []).map((ref, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span>[{idx + 1}]</span>
                            <span>{ref}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right: Recommended Formulas */}
                <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                  {(() => {
                    const productIds =
                      readingArticle.relatedProducts ||
                      (readingArticle.relatedProductId ? [readingArticle.relatedProductId] : []);
                    const matchedProducts = productIds
                      .map((id) => PRODUCTS.find((p) => p.id === id))
                      .filter((p): p is Product => !!p);

                    if (matchedProducts.length === 0) return null;

                    return (
                      <div className="space-y-4">
                        <div className="text-xs font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" />
                          <span>MENTIONED IN THIS GUIDE ({matchedProducts.length})</span>
                        </div>
                        {matchedProducts.map((relatedProduct) => (
                          <RelatedJournalProductCard
                            key={relatedProduct.id}
                            product={relatedProduct}
                            onSelectProduct={onSelectProduct}
                            isAdded={addedProductId === relatedProduct.id}
                            onAddClick={handleAddRelatedProduct}
                          />
                        ))}
                      </div>
                    );
                  })()}

                  <div className="p-5 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-2.5 text-xs font-mono-spec text-[#2D332E] text-left">
                    <div className="flex items-center gap-2 text-[#121413] font-bold uppercase text-[11px]">
                      <ShieldCheck className="w-4 h-4 text-[#3A4A2E]" />
                      <span>PLAIN-ENGLISH PROMISE</span>
                    </div>
                    <p className="text-[11px] text-[#2D332E] leading-relaxed">
                      Every guide is reviewed for practical accuracy so you know exactly what each ingredient does without deciphering lab jargon.
                    </p>
                    <div className="pt-2 border-t border-[#9E9788] flex items-center justify-between text-[10px] text-[#3A4A2E] font-bold uppercase">
                      <span>CLEAR GUIDANCE</span>
                      <span>ZERO FLUFF</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="catalog-index"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.24 }}
              className="space-y-12"
            >
              {/* Masthead */}
              <div className="text-left space-y-4 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-[10px] font-mono-spec uppercase font-bold text-[#3A4A2E]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>CLEAR HABITS. BETTER SKIN.</span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif-editorial font-normal text-[#121413] leading-[1.08] tracking-tight">
                  THE AEGIS JOURNAL
                </h1>
                <p className="text-base sm:text-lg text-[#2D332E] leading-relaxed">
                  Straightforward guides to daily skin care.
                </p>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#9E9788]">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#3A4A2E] text-[#F7F5F0]"
                        : "bg-[#F7F5F0] text-[#2D332E] hover:text-[#121413] hover:border-[#3A4A2E] border border-[#9E9788]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Journal Articles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredArticles.map((article, idx) => (
                  <JournalCard
                    key={article.id}
                    article={article}
                    index={idx}
                    prefersReducedMotion={prefersReducedMotion}
                    onSelect={(a) => setReadingArticle(a)}
                  />
                ))}
              </div>

              {/* Personalized Routine Diagnostic Prompt */}
              <div className="p-8 sm:p-10 bg-[#181A19] text-[#F7F5F0] rounded-[4px] border border-[#3E453D] relative overflow-hidden text-left shadow-md">
                <div className="max-w-2xl space-y-3 relative z-10">
                  <span className="text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#A7B69F] block font-bold">
                    60-SECOND ROUTINE CHECK
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#F7F5F0]">
                    Not sure where to start?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#D6D1C6] leading-relaxed">
                    Answer five quick questions about your oiliness, shaving schedule, and sun exposure to get a tailored 3-step routine.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView("skin-analysis");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="btn-liquid-olive px-6 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase font-bold tracking-wider rounded-[3px] transition-colors cursor-pointer"
                    >
                      OPEN SKIN ANALYSIS
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </LayoutGroup>
      </div>
    </div>
  );
};
