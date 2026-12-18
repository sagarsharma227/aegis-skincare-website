import React, { useState, useRef, useEffect } from 'react';
import {
  NavView,
  Product,
  SkinAnalystInput,
  SkinAnalystReport,
  SkinConcernOption,
  SkinTypeOption,
  RoutineStepPrescription
} from '../types';
import { PRODUCTS } from '../data/products';
import { JOURNAL_ARTICLES } from '../data/journal';
import { resolveProductImage } from '../utils/productImages';
import { compressImageFile } from '../utils/imageCompression';
import {
  buildLocalSkinAnalysisReport,
  calculateCompositeScore,
  clampScore,
  LAST_ANALYST_REPORT_KEY,
  sanitizePrescriptionList
} from '../utils/skinProgress';
import { AegisMonogram } from './AegisMonogram';
import { AtHomeIngredientChecker } from './AtHomeIngredientChecker';
import { buildShareableRoutineSummary, exportSkinRoutinePdf } from '../utils/skinRoutinePdf';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Clock,
  Dumbbell,
  FileDown,
  Layers,
  Lock,
  Moon,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

export type SkinAnalysisTab = 'diagnostic' | 'ingredient-checker';

interface SkinAnalystViewProps {
  setCurrentView: (view: NavView) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddMultipleToCart: (products: Product[]) => void;
  onOpenJournalArticle?: (articleId: string) => void;
  onShowToast?: (msg: string) => void;
}

const SKIN_TYPE_OPTIONS: {
  id: SkinTypeOption;
  label: string;
  spec: string;
  desc: string;
}[] = [
  {
    id: 'oily',
    label: 'Oily / T-Zone Shine',
    spec: 'HIGH SEBUM FLUX',
    desc: 'Noticeable forehead or nose shine within 2–3 hours of washing, enlarged pores, or frequent blackheads.'
  },
  {
    id: 'combination',
    label: 'Combination',
    spec: 'DUAL-ZONE BALANCE',
    desc: 'Shiny forehead and nose bridge paired with normal, tight, or razor-reactive cheeks and jawline.'
  },
  {
    id: 'normal',
    label: 'Normal',
    spec: 'STABLE BARRIER',
    desc: 'Even hydration and minimal midday glare; primary focus is preventive sun care and clean maintenance.'
  },
  {
    id: 'dry',
    label: 'Dry / Tight',
    spec: 'LIPID-DEPLETED',
    desc: 'Tight, papery feeling right after showering, flaky patches around the beard or brow, or dull skin tone.'
  },
  {
    id: 'sensitive',
    label: 'Sensitive / Razor-Prone',
    spec: 'REACTIVE BARRIER',
    desc: 'Flushes easily after wet shaving, stings with standard drugstore products, or develops neck bumps.'
  }
];

const CONCERN_OPTIONS: {
  id: SkinConcernOption;
  label: string;
  detail: string;
}[] = [
  {
    id: 'midday-shine',
    label: 'Midday Shine & Blackheads',
    detail: '2 PM T-zone grease and congested nose pores'
  },
  {
    id: 'post-gym-breakouts',
    label: 'Post-Gym Breakouts',
    detail: 'Sweat salt and hairline/cheek blemishes after training'
  },
  {
    id: 'razor-burn',
    label: 'Razor Burn / Barrier Irritation',
    detail: 'Neck redness, stinging, or ingrown blade bumps'
  },
  {
    id: 'puffy-eyes',
    label: 'Puffy Morning Eyes / Dark Shadows',
    detail: '7 AM under-eye bags, fatigue, or dull orbital tone'
  },
  {
    id: 'uneven-texture',
    label: 'Uneven Texture / Pores',
    detail: 'Roughness, leftover post-blemish marks, or coarse grain'
  },
  {
    id: 'uv-matte',
    label: 'UV Protection / Matte Finish',
    detail: 'Invisible SPF 50 protection with zero white cast in stubble'
  }
];

const DIMENSION_LABELS: {
  key: keyof SkinAnalystReport['scores'];
  label: string;
  shortDesc: string;
}[] = [
  { key: 'clarity', label: 'Clarity', shortDesc: 'Breakout & congestion control' },
  { key: 'oilControl', label: 'Oil Control', shortDesc: 'T-zone sebum regulation' },
  { key: 'hydrationBarrier', label: 'Hydration & Barrier', shortDesc: 'Post-wash & razor resilience' },
  { key: 'texturePores', label: 'Texture & Pores', shortDesc: 'Follicular smoothness' },
  { key: 'underEyeFreshness', label: 'Under-Eye Freshness', shortDesc: 'Periorbital puffiness & tone' }
];

const DEFAULT_INPUT: SkinAnalystInput = {
  skinType: 'combination',
  concerns: ['midday-shine', 'uv-matte'],
  sunExposure: 'moderate',
  climate: 'humid',
  shavingFrequency: '2-3x-week',
  routineAdherence: 'basic',
  hasSelfieReference: false
};

function resolveHashToTab(hash: string): SkinAnalysisTab {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'ingredient-checker' || clean === 'checker') return 'ingredient-checker';
  return 'diagnostic';
}

export const SkinAnalystView: React.FC<SkinAnalystViewProps> = ({
  setCurrentView,
  onSelectProduct,
  onAddToCart,
  onAddMultipleToCart,
  onOpenJournalArticle,
  onShowToast
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeMode, setActiveMode] = useState<SkinAnalysisTab>(() =>
    typeof window !== 'undefined' ? resolveHashToTab(window.location.hash) : 'diagnostic'
  );

  useEffect(() => {
    const onHashChange = () => {
      setActiveMode(resolveHashToTab(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const switchMode = (nextMode: SkinAnalysisTab) => {
    setActiveMode(nextMode);
    if (typeof window !== 'undefined') {
      const targetHash = nextMode === 'diagnostic' ? '#diagnostic' : `#${nextMode}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', `/skin-analysis${targetHash}`);
      }
    }
  };

  const [step, setStep] = useState<number>(0);
  const [input, setInput] = useState<SkinAnalystInput>(DEFAULT_INPUT);
  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(null);
  const [selfieError, setSelfieError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<SkinAnalystReport | null>(() => {
    try {
      const saved = sessionStorage.getItem(LAST_ANALYST_REPORT_KEY);
      return saved ? (JSON.parse(saved) as SkinAnalystReport) : null;
    } catch {
      return null;
    }
  });
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isRoutineCopied, setIsRoutineCopied] = useState(false);

  const handleDownloadPdf = async () => {
    if (!report || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await exportSkinRoutinePdf(report, input);
      onShowToast?.('Downloaded personalized PDF routine sheet.');
    } catch {
      onShowToast?.('Could not generate PDF. Try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleShareRoutine = async () => {
    if (!report) return;
    const summaryText = buildShareableRoutineSummary(report, input);
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/skin-analysis`
        : 'https://aegismen.vercel.app/skin-analysis';

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'My AEGIS MEN Skin Routine',
          text: summaryText,
          url: shareUrl
        });
        return;
      } catch {
        // Fallback to clipboard when share dialog is dismissed or unsupported
      }
    }

    try {
      await navigator.clipboard?.writeText(summaryText);
      setIsRoutineCopied(true);
      onShowToast?.('Copied routine summary to clipboard.');
      window.setTimeout(() => setIsRoutineCopied(false), 2200);
    } catch {
      onShowToast?.('Copy unavailable in this browser context.');
    }
  };

  const toggleConcern = (concernId: SkinConcernOption) => {
    setInput((prev) => {
      const exists = prev.concerns.includes(concernId);
      const next = exists
        ? prev.concerns.filter((c) => c !== concernId)
        : [...prev.concerns, concernId];
      return { ...prev, concerns: next };
    });
  };

  const handleSelfieFile = async (file: File | undefined | null) => {
    if (!file) return;
    setSelfieError(null);
    try {
      const compressed = await compressImageFile(file, 560, 0.78);
      setSelfiePreviewUrl(compressed);
      setInput((prev) => ({ ...prev, hasSelfieReference: true }));
    } catch (err) {
      setSelfieError(
        err instanceof Error ? err.message : 'Unable to process image in browser memory.'
      );
    }
  };

  const handleRemoveSelfie = () => {
    setSelfiePreviewUrl(null);
    setSelfieError(null);
    setInput((prev) => ({ ...prev, hasSelfieReference: false }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);

    const localFallback = buildLocalSkinAnalysisReport(input);
    let finalReport = localFallback;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('/api/skin-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skinType: input.skinType,
          concerns: input.concerns,
          sunExposure: input.sunExposure,
          climate: input.climate,
          shavingFrequency: input.shavingFrequency,
          routineAdherence: input.routineAdherence,
          hasSelfieReference: Boolean(selfiePreviewUrl)
        }),
        signal: controller.signal
      });

      if (response.ok) {
        const data = await response.json();
        if (!data?.fallback && data?.report) {
          const r = data.report;
          finalReport = {
            headline: typeof r.headline === 'string' && r.headline.trim() ? r.headline : localFallback.headline,
            skinStateSummary:
              typeof r.skinStateSummary === 'string' && r.skinStateSummary.trim()
                ? r.skinStateSummary
                : localFallback.skinStateSummary,
            keyTriggers:
              Array.isArray(r.keyTriggers) && r.keyTriggers.length > 0
                ? r.keyTriggers.slice(0, 4)
                : localFallback.keyTriggers,
            timelineExpectation:
              typeof r.timelineExpectation === 'string' && r.timelineExpectation.trim()
                ? r.timelineExpectation
                : localFallback.timelineExpectation,
            scores: r.scores
              ? {
                  clarity: clampScore(Number(r.scores.clarity)),
                  oilControl: clampScore(Number(r.scores.oilControl)),
                  hydrationBarrier: clampScore(Number(r.scores.hydrationBarrier)),
                  texturePores: clampScore(Number(r.scores.texturePores)),
                  underEyeFreshness: clampScore(Number(r.scores.underEyeFreshness))
                }
              : localFallback.scores,
            amProtocol: sanitizePrescriptionList(r.amProtocol, localFallback.amProtocol),
            pmProtocol: sanitizePrescriptionList(r.pmProtocol, localFallback.pmProtocol),
            postGymProtocol: sanitizePrescriptionList(
              r.postGymProtocol,
              localFallback.postGymProtocol
            ),
            timingTips:
              Array.isArray(r.timingTips) && r.timingTips.length > 0
                ? r.timingTips.slice(0, 5)
                : localFallback.timingTips,
            matchedJournalIds:
              Array.isArray(r.matchedJournalIds) && r.matchedJournalIds.length > 0
                ? r.matchedJournalIds.filter((id: string) =>
                    JOURNAL_ARTICLES.some((a) => a.id === id)
                  )
                : localFallback.matchedJournalIds,
            generatedAt: new Date().toISOString()
          };
        }
      }
    } catch {
      // Seamless local physiological fallback without surfacing error text
    } finally {
      window.clearTimeout(timeoutId);
    }

    setReport(finalReport);
    try {
      sessionStorage.setItem(LAST_ANALYST_REPORT_KEY, JSON.stringify(finalReport));
    } catch {}
    setIsAnalyzing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSingleProduct = (product: Product) => {
    onAddToCart(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1600);
  };

  const handleAddCoreProtocol = () => {
    if (!report) return;
    const ids = Array.from(
      new Set([
        ...report.amProtocol.map((s) => s.productId),
        ...report.pmProtocol.map((s) => s.productId)
      ])
    );
    const items = ids
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
    if (items.length > 0) {
      onAddMultipleToCart(items);
    }
  };

  const renderProtocolBlock = (
    title: string,
    subtitle: string,
    icon: React.ReactNode,
    steps: RoutineStepPrescription[]
  ) => (
    <div className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-5 sm:p-6 space-y-5 text-left">
      <div className="flex items-center justify-between pb-3 border-b border-[#B8B2A4]">
        <div className="flex items-center gap-2.5">
          {icon}
          <div>
            <h3 className="font-serif-editorial text-xl text-[#121413] leading-tight">
              {title}
            </h3>
            <span className="text-[10px] font-mono-spec uppercase text-[#3F4540] tracking-wider">
              {subtitle}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tabular-nums">
          {steps.length} {steps.length === 1 ? 'STEP' : 'STEPS'}
        </span>
      </div>

      <div className="space-y-4">
        {steps.map((stepItem, idx) => {
          const product = PRODUCTS.find((p) => p.id === stepItem.productId);
          if (!product) return null;
          const isAdded = Boolean(addedIds[product.id]);

          return (
            <div
              key={`${title}-${product.id}-${idx}`}
              className="p-4 bg-[#EAE5D9] border border-[#B8B2A4] rounded-[3px] space-y-3"
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="w-14 h-16 shrink-0 bg-[#F7F5F0] border border-[#B8B2A4] rounded-[3px] overflow-hidden cursor-pointer hover:border-[#3A4A2E] transition-colors"
                  aria-label={`Inspect ${product.name}`}
                >
                  <img
                    src={resolveProductImage(product.id, product.image)}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold">
                    <span>{stepItem.stepLabel}</span>
                    <span className="text-[#121413] tabular-nums">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h4 className="font-serif-editorial text-lg text-[#121413] leading-snug">
                    {product.name}
                  </h4>
                  <p className="text-[11px] font-mono-spec text-[#3F4540]">
                    {product.formulaSpec}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#3F4540] leading-relaxed">
                <p>
                  <strong className="text-[#121413]">How to apply:</strong> {stepItem.instruction}
                </p>
                <p className="text-[11px] text-[#3A4A2E]">
                  <strong>Why it fits:</strong> {stepItem.reason}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#B8B2A4]/80">
                <button
                  type="button"
                  onClick={() => handleAddSingleProduct(product)}
                  className={`flex-1 min-w-[140px] py-2 px-3 rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isAdded
                      ? 'bg-[#181A19] text-[#F7F5F0]'
                      : 'bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0]'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#8C9B86]" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="py-2 px-3 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#B8B2A4] hover:border-[#3A4A2E] text-[#121413] rounded-[3px] text-[11px] font-mono-spec uppercase font-medium tracking-wider transition-colors cursor-pointer"
                >
                  Inspect Formula
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      id="aegis-skin-analyst-root"
      className="relative z-10 min-h-screen bg-transparent text-[#121413] pb-24"
    >
      {/* Top Clinical Banner */}
      <div className="bg-[#181A19] text-[#F7F5F0] py-2.5 px-4 border-b border-[#3E453D]">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] font-mono-spec">
          <div className="flex items-center gap-2">
            <AegisMonogram size={14} showWordmark={false} color="#9CAF88" />
            <span className="font-semibold tracking-wider uppercase">
              AEGIS SKIN ANALYSIS · DIAGNOSTIC &amp; INGREDIENT CHECKER
            </span>
          </div>
          <span className="hidden sm:inline text-[#EAE5D9] tracking-widest text-[10px] uppercase">
            ON-DEVICE SELFIE PRIVACY · UNDER 3 MINUTES DAILY
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-10 text-left">
        {/* Masthead (Single Consolidated H1) */}
        <div className="space-y-6 border-b border-[#9E9788] pb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#2B3821] font-bold">
                <span>PERSONALIZED SKIN ANALYSIS</span>
                <span>·</span>
                <span>ON-DEVICE PRIVACY</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#0B0D0C] leading-[1.1] tracking-tight">
                Skin Analysis
              </h1>
              <p className="text-sm sm:text-base text-[#232724] leading-relaxed">
                Diagnose your sebum &amp; shaving profile in four clinical steps and cross-check active ingredients already in your bathroom cabinet.
              </p>
              <div className="flex items-center gap-2.5 p-2.5 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-[11px] font-mono-spec text-[#232724]">
                <ShieldCheck className="w-4 h-4 text-[#2B3821] shrink-0" />
                <span>
                  <strong>Educational Cosmetic Guidance:</strong> Formulated for everyday hygiene and barrier support. Does not constitute medical diagnosis or prescription.
                </span>
              </div>
            </div>

            {report && activeMode === 'diagnostic' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  id="skin-analyst-export-pdf-btn"
                  type="button"
                  disabled={isExportingPdf}
                  onClick={handleDownloadPdf}
                  className="px-4 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] disabled:opacity-65 text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>{isExportingPdf ? 'Preparing PDF...' : 'Download PDF'}</span>
                </button>
                <button
                  id="skin-analyst-share-routine-btn"
                  type="button"
                  onClick={handleShareRoutine}
                  className="px-4 py-2.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#2B3821] rounded-[3px] text-xs font-mono-spec uppercase font-semibold text-[#0B0D0C] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {isRoutineCopied ? (
                    <Check className="w-3.5 h-3.5 text-[#3A4A2E]" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5 text-[#2B3821]" />
                  )}
                  <span>{isRoutineCopied ? 'Routine Copied' : 'Share Routine'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReport(null);
                    setStep(0);
                  }}
                  className="px-4 py-2.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#2B3821] rounded-[3px] text-xs font-mono-spec uppercase font-semibold text-[#0B0D0C] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#2B3821]" />
                  <span>Retake Assessment</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Segmented Sub-Views / Anchor-Jump Tabs */}
        <div
          role="tablist"
          aria-label="Skin Analysis Tools"
          className="grid grid-cols-2 sm:flex border-b border-[#9E9788] gap-2 sm:gap-8 text-xs font-mono-spec uppercase tracking-wider"
        >
          <a
            id="skin-analysis-tab-diagnostic"
            href="#diagnostic"
            role="tab"
            aria-selected={activeMode === 'diagnostic'}
            onClick={(e) => {
              e.preventDefault();
              switchMode('diagnostic');
            }}
            className={`py-3.5 px-2 sm:px-1 border-b-2 transition-colors cursor-pointer flex items-center justify-center sm:justify-start gap-2 whitespace-nowrap ${
              activeMode === 'diagnostic'
                ? 'border-[#2B3821] text-[#0B0D0C] font-bold'
                : 'border-transparent text-[#2D332E] hover:text-[#0B0D0C]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#3A4A2E]" />
            <span>01 · Diagnostic</span>
          </a>

          <a
            id="skin-analysis-tab-ingredient-checker"
            href="#ingredient-checker"
            role="tab"
            aria-selected={activeMode === 'ingredient-checker'}
            onClick={(e) => {
              e.preventDefault();
              switchMode('ingredient-checker');
            }}
            className={`py-3.5 px-2 sm:px-1 border-b-2 transition-colors cursor-pointer flex items-center justify-center sm:justify-start gap-2 whitespace-nowrap ${
              activeMode === 'ingredient-checker'
                ? 'border-[#2B3821] text-[#0B0D0C] font-bold'
                : 'border-transparent text-[#2D332E] hover:text-[#0B0D0C]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#3A4A2E]" />
            <span>02 · Ingredient Checker</span>
          </a>
        </div>

        {/* Active Sub-View Content */}
        {activeMode === 'ingredient-checker' ? (
          <AtHomeIngredientChecker
            onSelectProduct={onSelectProduct}
            onGoToDiagnostic={() => {
              switchMode('diagnostic');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : report ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="space-y-10"
          >
            {/* 1. Clinical Profile Summary + Optional Selfie Preview */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div
                className={`${
                  selfiePreviewUrl ? 'lg:col-span-8' : 'lg:col-span-12'
                } bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 sm:p-8 flex flex-col justify-between space-y-6`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      PERSONALIZED DIAGNOSTIC REPORT
                    </span>
                    <span className="text-[#3F4540] tabular-nums">
                      COMPOSITE INDEX: {calculateCompositeScore(report.scores).toFixed(1)} / 10
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                    {report.headline}
                  </h2>

                  <p className="text-sm text-[#2D332E] leading-relaxed">
                    {report.skinStateSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#9E9788]">
                  <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2">
                    <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold block tracking-wider">
                      IDENTIFIED ROOT TRIGGERS
                    </span>
                    <ul className="space-y-1.5 text-xs text-[#121413] leading-relaxed">
                      {report.keyTriggers.map((trigger, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#3A4A2E] font-bold">·</span>
                          <span>{trigger}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2">
                    <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold block tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      REALISTIC 4–6 WEEK TIMELINE
                    </span>
                    <p className="text-xs text-[#121413] leading-relaxed">
                      {report.timelineExpectation}
                    </p>
                  </div>
                </div>
              </div>

              {selfiePreviewUrl && (
                <div className="lg:col-span-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold">
                    <span>LOCAL BASELINE REFERENCE</span>
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <div className="aspect-4/3 bg-[#181A19] rounded-[3px] overflow-hidden border border-[#9E9788]">
                    <img
                      src={selfiePreviewUrl}
                      alt="Local skin baseline reference"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <p className="text-[11px] font-mono-spec text-[#2D332E] leading-relaxed">
                    Kept strictly inside browser memory during your session—zero external server storage.
                  </p>
                </div>
              )}
            </section>

            {/* 2. Estimated Baseline Dimension Scores */}
            <section className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#9E9788]">
                <div>
                  <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                    BASELINE SKIN SCORECARD
                  </span>
                  <h3 className="text-2xl font-serif-editorial text-[#121413]">
                    Estimated Baseline Dimension Scores
                  </h3>
                </div>
                <span className="text-xs font-mono-spec text-[#2D332E] tabular-nums">
                  Overall Baseline: <strong className="text-[#121413]">{calculateCompositeScore(report.scores).toFixed(1)} / 10</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {DIMENSION_LABELS.map((dim) => {
                  const val = report.scores[dim.key];
                  const pct = Math.min(100, Math.max(10, Math.round((val / 10) * 100)));
                  return (
                    <div
                      key={dim.key}
                      className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-mono-spec uppercase font-bold text-[#121413]">
                            {dim.label}
                          </span>
                          <span className="text-sm font-mono-spec font-bold text-[#3A4A2E] tabular-nums">
                            {val.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#2D332E] leading-snug">
                          {dim.shortDesc}
                        </p>
                      </div>
                      <div className="w-full h-2 bg-[#D6D1C6] rounded-[2px] overflow-hidden">
                        <div
                          className="h-full bg-[#3A4A2E] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Tailored AM / PM / Post-Gym Prescription */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                    PRESCRIBED ARCHITECTURE
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                    Your AM, PM &amp; Post-Gym Routine
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleAddCoreProtocol}
                  className="btn-liquid-olive px-5 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase font-bold tracking-wider rounded-[3px] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Full AM/PM Protocol to Bag</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {renderProtocolBlock(
                  'Morning Protocol (AM)',
                  'Cleanse · Target · Matte UV Shield',
                  <Sun className="w-5 h-5 text-[#3A4A2E]" />,
                  report.amProtocol
                )}
                {renderProtocolBlock(
                  'Evening Protocol (PM)',
                  'Reset Wash · Overnight Barrier Repair',
                  <Moon className="w-5 h-5 text-[#121413]" />,
                  report.pmProtocol
                )}
                {renderProtocolBlock(
                  'Post-Gym Reset',
                  'Sweat Salt Clearance · Locker Room',
                  <Dumbbell className="w-5 h-5 text-[#3A4A2E]" />,
                  report.postGymProtocol
                )}
              </div>
            </section>

            {/* 4. Timing & Barrier Technique Rules + Handoff CTAs */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono-spec uppercase text-[#3A4A2E] font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>pH BUFFERING &amp; SHAVE SPACING PROTOCOL</span>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#2D332E] leading-relaxed">
                  {report.timingTips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="p-3 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-[#121413]"
                    >
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[4px] p-6 sm:p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#8C9B86] font-bold block">
                    NEXT CLINICAL STEPS
                  </span>
                  <h3 className="text-2xl font-serif-editorial text-[#F7F5F0]">
                    Build Your Daily Habit
                  </h3>
                  <p className="text-xs text-[#D6D1C6] leading-relaxed">
                    Read the dermatological field notes matched to your skin profile or add your prescribed AM/PM formulas directly from the store.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    id="analyst-read-journal-btn"
                    type="button"
                    onClick={() => {
                      const firstMatched = report.matchedJournalIds?.[0];
                      if (firstMatched && onOpenJournalArticle) {
                        onOpenJournalArticle(firstMatched);
                      } else {
                        setCurrentView('journal');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="w-full py-3.5 px-4 bg-[#3A4A2E] hover:bg-[#526442] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Matched Guides in Journal</span>
                  </button>

                  <button
                    id="analyst-shop-formulas-btn"
                    type="button"
                    onClick={() => {
                      setCurrentView('shop');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-3 px-4 bg-[#222623] hover:bg-[#2A2E2B] text-[#F7F5F0] border border-[#3E453D] rounded-[3px] text-xs font-mono-spec uppercase font-semibold tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#8C9B86]" />
                    <span>Shop Prescribed Formulations</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={handleDownloadPdf}
                      className="py-3 px-3 bg-[#222623] hover:bg-[#2A2E2B] disabled:opacity-65 text-[#F7F5F0] border border-[#3E453D] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5 text-[#9CAF88]" />
                      <span>{isExportingPdf ? 'Exporting...' : 'PDF Sheet'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareRoutine}
                      className="py-3 px-3 bg-[#222623] hover:bg-[#2A2E2B] text-[#F7F5F0] border border-[#3E453D] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isRoutineCopied ? (
                        <Check className="w-3.5 h-3.5 text-[#9CAF88]" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5 text-[#9CAF88]" />
                      )}
                      <span>{isRoutineCopied ? 'Copied' : 'Share'}</span>
                    </button>
                  </div>

                  <button
                    id="analyst-check-home-btn"
                    type="button"
                    onClick={() => {
                      switchMode('ingredient-checker');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-3 px-4 bg-[#F7F5F0] hover:bg-[#E2DCD0] text-[#0B0D0C] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec uppercase font-semibold tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-[#3A4A2E]" />
                    <span>Cross-Check With At-Home Products</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Dermatological Clinical Guidance Notice */}
            <div className="p-4 sm:p-5 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] flex items-start gap-3 text-xs text-[#2D332E] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#3A4A2E] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#121413]">Dermatological Formulation Notice:</strong> This profile is an educational cosmetic skincare guide based on self-reported lifestyle attributes and cosmetic formulation principles. It does not replace clinical consultation, prescription medicines, or dermatological treatments. For severe cystic acne, eczema, or active lesions, please consult a qualified dermatologist.
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Stepper Navigation Rail */}
            <aside className="lg:col-span-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                  DIAGNOSTIC WORKFLOW
                </span>
                <h2 className="font-serif-editorial text-xl text-[#121413]">
                  4 Clinical Inputs
                </h2>
              </div>

              <div className="space-y-2">
                {[
                  { idx: 0, code: '01', title: 'Skin Type Profile', value: SKIN_TYPE_OPTIONS.find((s) => s.id === input.skinType)?.label },
                  {
                    idx: 1,
                    code: '02',
                    title: 'Primary Concerns',
                    value: `${input.concerns.length} selected`
                  },
                  {
                    idx: 2,
                    code: '03',
                    title: 'Lifestyle & Climate',
                    value: `${input.climate} · ${input.shavingFrequency}`
                  },
                  {
                    idx: 3,
                    code: '04',
                    title: 'Optional Selfie Reference',
                    value: selfiePreviewUrl ? 'Photo attached locally' : 'Optional step'
                  }
                ].map((item) => {
                  const isActive = step === item.idx;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => setStep(item.idx)}
                      className={`w-full text-left p-3.5 rounded-[3px] border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                          : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                      }`}
                    >
                      <span className="flex items-center justify-between text-[10px] font-mono-spec uppercase tracking-wider">
                        <span className={isActive ? 'text-[#D6D1C6]' : 'text-[#3A4A2E] font-bold'}>
                          STEP {item.code}
                        </span>
                        <span className={isActive ? 'text-[#F7F5F0]' : 'text-[#2D332E]'}>
                          {item.value}
                        </span>
                      </span>
                      <span className="block font-serif-editorial text-base pt-0.5">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-[11px] font-mono-spec text-[#2D332E] flex items-start gap-2 leading-relaxed">
                <Lock className="w-3.5 h-3.5 text-[#3A4A2E] shrink-0 mt-0.5" />
                <span>
                  Selfie uploads remain strictly inside browser Canvas memory and are never uploaded to external servers.
                </span>
              </div>
            </aside>

            {/* Right Active Step Panel */}
            <div className="lg:col-span-8 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 space-y-8">
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div
                    key="step-0"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider">
                        STEP 01 / 04 · DERMAL BASELINE
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                        How does your skin behave by midday?
                      </h2>
                    </div>

                    <div className="space-y-3">
                      {SKIN_TYPE_OPTIONS.map((option) => {
                        const selected = input.skinType === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setInput((prev) => ({ ...prev, skinType: option.id }))}
                            className={`w-full text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                              selected
                                ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                                : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                            }`}
                          >
                            <span className="block space-y-1">
                              <span className="flex items-center gap-2 text-[10px] font-mono-spec uppercase tracking-wider">
                                <span className={selected ? 'text-[#D6D1C6]' : 'text-[#3A4A2E] font-bold'}>
                                  {option.spec}
                                </span>
                              </span>
                              <span className="block font-serif-editorial text-lg font-normal">
                                {option.label}
                              </span>
                              <span className={`block text-xs leading-relaxed ${selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'}`}>
                                {option.desc}
                              </span>
                            </span>
                            <span
                              className={`w-5 h-5 rounded-[2px] border shrink-0 mt-1 flex items-center justify-center ${
                                selected
                                  ? 'bg-[#F7F5F0] border-[#F7F5F0] text-[#3A4A2E]'
                                  : 'bg-[#F7F5F0] border-[#9E9788]'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider">
                        STEP 02 / 04 · MULTI-SELECT TARGETS
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                        Select your primary skin concerns
                      </h2>
                      <p className="text-xs text-[#2D332E]">
                        Pick every factor you want your protocol to resolve over the next 4–6 weeks.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {CONCERN_OPTIONS.map((concern) => {
                        const selected = input.concerns.includes(concern.id);
                        return (
                          <button
                            key={concern.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleConcern(concern.id)}
                            className={`text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                              selected
                                ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                                : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                            }`}
                          >
                            <span className="block space-y-1">
                              <span className="block font-serif-editorial text-base font-medium leading-snug">
                                {concern.label}
                              </span>
                              <span className={`block text-xs leading-relaxed ${selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'}`}>
                                {concern.detail}
                              </span>
                            </span>
                            <span
                              className={`w-5 h-5 rounded-[2px] border shrink-0 mt-0.5 flex items-center justify-center ${
                                selected
                                  ? 'bg-[#F7F5F0] border-[#F7F5F0] text-[#3A4A2E]'
                                  : 'bg-[#F7F5F0] border-[#9E9788]'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider">
                        STEP 03 / 04 · ENVIRONMENTAL CALIBRATION
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                        Lifestyle, climate &amp; shaving cadence
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Daily Sun Exposure */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-mono-spec uppercase font-bold text-[#121413] block">
                          Daily Sun Exposure
                        </label>
                        <div className="space-y-2">
                          {[
                            { id: 'indoors', label: 'Mostly Indoors / Office Window' },
                            { id: 'moderate', label: 'Moderate Commute (30–90 min)' },
                            { id: 'high', label: 'High Outdoor / Field Exposure' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setInput((p) => ({
                                  ...p,
                                  sunExposure: opt.id as SkinAnalystInput['sunExposure']
                                }))
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-[3px] border text-xs font-mono-spec transition-colors cursor-pointer ${
                                input.sunExposure === opt.id
                                  ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-bold'
                                  : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Climate */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-mono-spec uppercase font-bold text-[#121413] block">
                          Local Climate &amp; Air
                        </label>
                        <div className="space-y-2">
                          {[
                            { id: 'humid', label: 'Humid / Urban Heat & Pollution' },
                            { id: 'temperate', label: 'Temperate / Seasonal Shifts' },
                            { id: 'dry', label: 'Dry / Heavy Air Conditioning' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setInput((p) => ({
                                  ...p,
                                  climate: opt.id as SkinAnalystInput['climate']
                                }))
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-[3px] border text-xs font-mono-spec transition-colors cursor-pointer ${
                                input.climate === opt.id
                                  ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-bold'
                                  : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Shaving Frequency */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-mono-spec uppercase font-bold text-[#121413] block">
                          Shaving Frequency
                        </label>
                        <div className="space-y-2">
                          {[
                            { id: 'daily', label: 'Daily Clean Wet Shave' },
                            { id: '2-3x-week', label: '2–3x Weekly Trim / Lineup' },
                            { id: 'rare', label: 'Full Beard / Rare Razor Pass' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setInput((p) => ({
                                  ...p,
                                  shavingFrequency: opt.id as SkinAnalystInput['shavingFrequency']
                                }))
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-[3px] border text-xs font-mono-spec transition-colors cursor-pointer ${
                                input.shavingFrequency === opt.id
                                  ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-bold'
                                  : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Routine Adherence */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-mono-spec uppercase font-bold text-[#121413] block">
                          Current Routine Adherence
                        </label>
                        <div className="space-y-2">
                          {[
                            { id: 'none', label: 'Water Only / Inconsistent' },
                            { id: 'basic', label: 'Face Wash Only (No SPF)' },
                            { id: 'consistent', label: 'Wash + Moisturizer / SPF Most Days' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setInput((p) => ({
                                  ...p,
                                  routineAdherence: opt.id as SkinAnalystInput['routineAdherence']
                                }))
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-[3px] border text-xs font-mono-spec transition-colors cursor-pointer ${
                                input.routineAdherence === opt.id
                                  ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-bold'
                                  : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider">
                        STEP 04 / 04 · OPTIONAL SELFIE REFERENCE
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                        Attach a baseline photo (optional)
                      </h2>
                      <p className="text-xs text-[#2D332E] leading-relaxed">
                        Optional · Resized locally via browser Canvas for your personal Baseline Summary. No photos are stored on external servers.
                      </p>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSelfieFile(e.target.files?.[0])}
                      className="hidden"
                      id="skin-analyst-selfie-input"
                    />

                    {selfiePreviewUrl ? (
                      <div className="p-5 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] flex flex-col sm:flex-row items-center gap-5">
                        <div className="w-40 h-40 shrink-0 rounded-[3px] overflow-hidden border border-[#9E9788] bg-[#181A19]">
                          <img
                            src={selfiePreviewUrl}
                            alt="Uploaded local reference"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-2 text-xs font-mono-spec font-bold text-[#3A4A2E] uppercase">
                            <Check className="w-4 h-4" />
                            <span>Local Reference Ready in Browser Memory</span>
                          </div>
                          <p className="text-xs text-[#2D332E] leading-relaxed">
                            This photo stays solely inside your browser session memory and is never sent to external storage.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-3 py-2 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold cursor-pointer"
                            >
                              Replace Photo
                            </button>
                            <button
                              type="button"
                              onClick={handleRemoveSelfie}
                              className="px-3 py-2 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] text-[#8B3A2E] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label="Upload optional daylight reference selfie"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingFile(true);
                        }}
                        onDragLeave={() => setIsDraggingFile(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingFile(false);
                          handleSelfieFile(e.dataTransfer.files?.[0]);
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        className={`p-8 border border-dashed rounded-[4px] text-center space-y-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                          isDraggingFile
                            ? 'bg-[#E2DCD0] border-[#3A4A2E]'
                            : 'bg-[#EAE5D9] border-[#9E9788] hover:border-[#3A4A2E]'
                        }`}
                      >
                        <div className="w-12 h-12 mx-auto rounded-[3px] bg-[#F7F5F0] border border-[#9E9788] flex items-center justify-center text-[#3A4A2E]">
                          <Camera className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-serif-editorial text-lg text-[#121413]">
                            Drop a daylight face photo here, or click to select
                          </p>
                          <p className="text-[11px] font-mono-spec text-[#2D332E]">
                            Optional · Automatic Canvas compression · 0% server upload
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold text-[#121413]">
                          <Upload className="w-3.5 h-3.5 text-[#3A4A2E]" />
                          <span>Choose Reference Image</span>
                        </div>
                      </div>
                    )}

                    {selfieError && (
                      <p className="text-xs font-mono-spec text-[#8B3A2E]">{selfieError}</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step Footer Navigation */}
              <div className="pt-6 border-t border-[#9E9788] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0 || isAnalyzing}
                  className="px-4 py-2.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] disabled:opacity-40 border border-[#B8B2A4] rounded-[3px] text-xs font-mono-spec uppercase font-semibold text-[#121413] flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {step < 3 ? (
                  <button
                    id="skin-analyst-next-btn"
                    type="button"
                    onClick={() => setStep((s) => Math.min(3, s + 1))}
                    className="btn-liquid-olive px-6 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    id="skin-analyst-generate-btn"
                    type="button"
                    disabled={isAnalyzing}
                    onClick={runAnalysis}
                    className="btn-liquid-olive px-6 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] disabled:opacity-65 text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAnalyzing ? 'Analyzing Profile...' : 'Generate Skin Analysis Report'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
