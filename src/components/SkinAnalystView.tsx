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
  clearAnalystState,
  loadSavedAnalystInput,
  loadSavedAnalystReport,
  sanitizePrescriptionList,
  saveAnalystState
} from '../utils/skinProgress';
import { AegisMonogram } from './AegisMonogram';
import { AtHomeIngredientChecker } from './AtHomeIngredientChecker';
import { buildShareableRoutineSummary, exportSkinRoutinePdf } from '../utils/skinRoutinePdf';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileDown,
  Layers,
  Loader2,
  Lock,
  Moon,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  X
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

const TOTAL_STEPS = 6;
const AUTO_ADVANCE_MS = 200;
const WIZARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SKIN_TYPE_OPTIONS: {
  id: SkinTypeOption;
  label: string;
  spec: string;
  desc: string;
}[] = [
  {
    id: 'oily',
    label: 'Oily & Shiny',
    spec: 'SHINY T-ZONE',
    desc: 'Forehead or nose gets greasy a couple hours after washing, with larger pores or blackheads.'
  },
  {
    id: 'combination',
    label: 'Combination (Both)',
    spec: 'OILY + NORMAL/DRY',
    desc: 'Shiny forehead and nose, while cheeks feel normal, tight, or irritated after shaving.'
  },
  {
    id: 'normal',
    label: 'Normal & Balanced',
    spec: 'COMFORTABLE',
    desc: 'Rarely oily or tight; main goal is keeping skin healthy with simple daily sun protection.'
  },
  {
    id: 'dry',
    label: 'Dry or Tight',
    spec: 'NEEDS MOISTURE',
    desc: 'Feels tight right after washing, gets flaky spots, or looks dull during the day.'
  },
  {
    id: 'sensitive',
    label: 'Sensitive or Easily Irritated',
    spec: 'GENTLE CARE',
    desc: 'Turns red easily after shaving, stings with strong products, or gets neck bumps.'
  }
];

const CONCERN_OPTIONS: {
  id: SkinConcernOption;
  label: string;
  detail: string;
  exclusive?: boolean;
}[] = [
  {
    id: 'maintenance',
    label: 'No major problem — Daily healthy maintenance',
    detail: 'Keep healthy skin balanced with simple cleansing, light hydration, and SPF 50.',
    exclusive: true
  },
  {
    id: 'acne',
    label: 'Pimples & Breakouts',
    detail: 'Active pimples, whiteheads, or clogged forehead and cheek pores.'
  },
  {
    id: 'midday-shine',
    label: 'Midday Shine & Blackheads',
    detail: 'Oily nose/forehead by afternoon and dark clogged nose pores.'
  },
  {
    id: 'dullness',
    label: 'Dull Look & Dark Marks',
    detail: 'Tired-looking tone, sun tan, or old pimple marks that fade slowly.'
  },
  {
    id: 'dryness',
    label: 'Dryness & Tight Feeling',
    detail: 'Flaky patches, rough texture, or dryness from air conditioning.'
  },
  {
    id: 'razor-burn',
    label: 'Razor Burn & Neck Bumps',
    detail: 'Redness, stinging, or ingrown hairs after shaving.'
  },
  {
    id: 'puffy-eyes',
    label: 'Puffy Morning Eyes',
    detail: 'Tired, puffy, or shadowed skin under the eyes.'
  },
  {
    id: 'uv-matte',
    label: 'Daily Sun Protection (No Shine)',
    detail: 'Everyday SPF 50 that blends cleanly into beard stubble with zero white cast.'
  }
];

const SUN_OPTIONS: {
  id: SkinAnalystInput['sunExposure'];
  label: string;
  detail: string;
}[] = [
  { id: 'indoors', label: 'Mostly Indoors', detail: 'Less than 30 minutes of direct sunlight a day' },
  { id: 'moderate', label: 'Regular Commute (30–90 min)', detail: 'Walking, riding, or driving outdoors daily' },
  { id: 'high', label: 'Outdoors a Lot (90+ min)', detail: 'Long hours outside or in strong sun' }
];

const CLIMATE_OPTIONS: {
  id: SkinAnalystInput['climate'];
  label: string;
  detail: string;
}[] = [
  { id: 'humid', label: 'Hot & Humid', detail: 'Sweaty weather, heat, or city dust' },
  { id: 'temperate', label: 'Mild & Changing Seasons', detail: 'Balanced weather most of the year' },
  { id: 'dry', label: 'Dry or Heavy AC', detail: 'Low humidity indoors or dry outdoor air' }
];

const SHAVE_OPTIONS: {
  id: SkinAnalystInput['shavingFrequency'];
  label: string;
  detail: string;
}[] = [
  { id: 'daily', label: 'Every Day', detail: 'Clean wet shave across jaw and neck daily' },
  { id: '2-3x-week', label: '2–3 Times a Week', detail: 'Regular trimming or clean-up around the beard' },
  { id: 'rare', label: 'Rarely / Full Beard', detail: 'Very little razor contact on facial skin' }
];

const ADHERENCE_OPTIONS: {
  id: SkinAnalystInput['routineAdherence'];
  label: string;
  detail: string;
}[] = [
  { id: 'none', label: 'Just Water Right Now', detail: 'Starting fresh with a simple daily habit' },
  { id: 'basic', label: 'Face Wash Only', detail: 'Ready to add moisturizer and daily sunscreen' },
  { id: 'consistent', label: 'Wash + Moisturizer / SPF', detail: 'Already consistent — want to fine-tune results' }
];

const DIMENSION_LABELS: {
  key: keyof SkinAnalystReport['scores'];
  label: string;
  shortDesc: string;
}[] = [
  { key: 'clarity', label: 'Clear Skin', shortDesc: 'Breakouts and clogged pores' },
  { key: 'oilControl', label: 'Oil Balance', shortDesc: 'Midday shine on nose & forehead' },
  { key: 'hydrationBarrier', label: 'Moisture & Comfort', shortDesc: 'Tightness and shave recovery' },
  { key: 'texturePores', label: 'Smoothness', shortDesc: 'Even feel and visible pores' },
  { key: 'underEyeFreshness', label: 'Under-Eye Freshness', shortDesc: 'Morning puffiness and tired look' }
];

const DEFAULT_INPUT: SkinAnalystInput = {
  skinType: 'combination',
  concerns: [],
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
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const analysisAbortRef = useRef<AbortController | null>(null);

  const [activeMode, setActiveMode] = useState<SkinAnalysisTab>(() =>
    typeof window !== 'undefined' ? resolveHashToTab(window.location.hash) : 'diagnostic'
  );

  useEffect(() => {
    const onHashChange = () => setActiveMode(resolveHashToTab(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
      if (analysisAbortRef.current) {
        analysisAbortRef.current.abort();
      }
    };
  }, []);

  const switchMode = (nextMode: SkinAnalysisTab) => {
    setActiveMode(nextMode);
    if (typeof window !== 'undefined' && window.location.pathname === '/skin-analysis') {
      const targetHash = nextMode === 'diagnostic' ? '#diagnostic' : `#${nextMode}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', `/skin-analysis${targetHash}`);
      }
    }
  };

  const [step, setStep] = useState<number>(1);
  const [input, setInput] = useState<SkinAnalystInput>(
    () => loadSavedAnalystInput() || DEFAULT_INPUT
  );
  const [answeredSteps, setAnsweredSteps] = useState<Record<number, boolean>>(() => {
    const saved = loadSavedAnalystInput();
    if (!saved) return {};
    return {
      1: Boolean(saved.skinType),
      2: Array.isArray(saved.concerns) && saved.concerns.length > 0,
      3: Boolean(saved.sunExposure),
      4: Boolean(saved.climate),
      5: Boolean(saved.shavingFrequency),
      6: Boolean(saved.routineAdherence)
    };
  });
  const [revisitedViaBack, setRevisitedViaBack] = useState<Record<number, boolean>>({});
  const [validationError, setValidationError] = useState<string | null>(null);

  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(null);
  const [selfieError, setSelfieError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStartedFromPhoto, setAnalysisStartedFromPhoto] = useState(false);
  const [report, setReport] = useState<SkinAnalystReport | null>(() => loadSavedAnalystReport());
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isRoutineCopied, setIsRoutineCopied] = useState(false);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  const handleSingleChoice = (
    currentStep: number,
    updater: (prev: SkinAnalystInput) => SkinAnalystInput
  ) => {
    clearAutoAdvance();
    setValidationError(null);
    setInput(updater);
    setAnsweredSteps((prev) => ({ ...prev, [currentStep]: true }));

    if (currentStep < TOTAL_STEPS) {
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        setStep(currentStep + 1);
      }, prefersReducedMotion ? 40 : AUTO_ADVANCE_MS);
    }
  };

  const handleBack = () => {
    clearAutoAdvance();
    setValidationError(null);
    if (step > 1) {
      const target = step - 1;
      setRevisitedViaBack((prev) => ({ ...prev, [target]: true }));
      setStep(target);
    }
  };

  const handleNext = () => {
    clearAutoAdvance();
    if (step === 2 && input.concerns.length === 0) {
      setValidationError('Please select an option to continue');
      return;
    }
    if (step !== 2 && !answeredSteps[step]) {
      setValidationError('Please select an option to continue');
      return;
    }
    setValidationError(null);
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const toggleConcern = (concernId: SkinConcernOption) => {
    setValidationError(null);
    setInput((prev) => {
      if (concernId === 'maintenance') {
        const alreadyOnly = prev.concerns.includes('maintenance');
        const next: SkinConcernOption[] = alreadyOnly ? [] : ['maintenance'];
        setAnsweredSteps((a) => ({ ...a, 2: next.length > 0 }));
        return { ...prev, concerns: next };
      }

      const withoutMaintenance = prev.concerns.filter((c) => c !== 'maintenance');
      const exists = withoutMaintenance.includes(concernId);
      const next = exists
        ? withoutMaintenance.filter((c) => c !== concernId)
        : [...withoutMaintenance, concernId];
      setAnsweredSteps((a) => ({ ...a, 2: next.length > 0 }));
      return { ...prev, concerns: next };
    });
  };

  const handleCancelAnalysis = () => {
    if (analysisAbortRef.current) {
      analysisAbortRef.current.abort();
      analysisAbortRef.current = null;
    }
    setIsAnalyzing(false);
    setAnalysisStartedFromPhoto(false);
  };

  const handleRemoveSelfie = () => {
    if (isAnalyzing && analysisStartedFromPhoto) {
      handleCancelAnalysis();
    }
    setSelfiePreviewUrl(null);
    setSelfieError(null);
    setInput((prev) => ({ ...prev, hasSelfieReference: false }));
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const runAnalysis = async (options?: {
    imageDataUrl?: string | null;
    fromPhoto?: boolean;
  }) => {
    clearAutoAdvance();
    const fromPhoto = Boolean(options?.fromPhoto);
    if (!fromPhoto && !answeredSteps[6] && !input.routineAdherence) {
      setValidationError('Please select an option to continue');
      return;
    }

    if (analysisAbortRef.current) {
      analysisAbortRef.current.abort();
    }

    const controller = new AbortController();
    analysisAbortRef.current = controller;

    setValidationError(null);
    setIsAnalyzing(true);
    setAnalysisStartedFromPhoto(fromPhoto);

    const effectiveImageUrl =
      options && 'imageDataUrl' in options ? options.imageDataUrl : selfiePreviewUrl;

    const payloadInput: SkinAnalystInput = {
      ...input,
      concerns: input.concerns.length > 0 ? input.concerns : ['maintenance'],
      hasSelfieReference: Boolean(effectiveImageUrl)
    };

    const localFallback = buildLocalSkinAnalysisReport(payloadInput);
    if (effectiveImageUrl && !localFallback.photoObservation) {
      localFallback.photoObservation =
        'Photo received safely for this session. Live photo review was briefly unavailable, so your plan is based on your answers.';
    }
    let finalReport = localFallback;
    let wasAbortedByUser = false;

    const timeoutId = window.setTimeout(() => {
      if (analysisAbortRef.current === controller) {
        controller.abort('timeout');
      }
    }, 14000);

    try {
      const response = await fetch('/api/skin-analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payloadInput,
          ...(effectiveImageUrl ? { imageDataUrl: effectiveImageUrl } : {})
        }),
        signal: controller.signal
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.report) {
          const r = data.report;
          finalReport = {
            headline:
              typeof r.headline === 'string' && r.headline.trim()
                ? r.headline
                : localFallback.headline,
            skinStateSummary:
              typeof r.skinStateSummary === 'string' && r.skinStateSummary.trim()
                ? r.skinStateSummary
                : localFallback.skinStateSummary,
            ...(effectiveImageUrl
              ? {
                  photoObservation:
                    typeof r.photoObservation === 'string' && r.photoObservation.trim()
                      ? r.photoObservation.trim()
                      : localFallback.photoObservation
                }
              : {}),
            snapshotScore:
              typeof r.snapshotScore === 'number' && Number.isFinite(r.snapshotScore)
                ? Math.round(Math.min(100, Math.max(20, r.snapshotScore)))
                : localFallback.snapshotScore,
            snapshotFactors:
              Array.isArray(r.snapshotFactors) && r.snapshotFactors.length > 0
                ? r.snapshotFactors.slice(0, 4)
                : localFallback.snapshotFactors,
            ingredientSafetyChecks:
              Array.isArray(r.ingredientSafetyChecks) && r.ingredientSafetyChecks.length > 0
                ? r.ingredientSafetyChecks.slice(0, 4)
                : localFallback.ingredientSafetyChecks,
            twoWeekExpectation:
              typeof r.twoWeekExpectation === 'string' && r.twoWeekExpectation.trim()
                ? r.twoWeekExpectation.trim()
                : localFallback.twoWeekExpectation,
            longTermExpectation:
              typeof r.longTermExpectation === 'string' && r.longTermExpectation.trim()
                ? r.longTermExpectation.trim()
                : localFallback.longTermExpectation,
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
      if (controller.signal.aborted && controller.signal.reason !== 'timeout') {
        wasAbortedByUser = true;
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (analysisAbortRef.current === controller) {
        analysisAbortRef.current = null;
      }
    }

    if (wasAbortedByUser) {
      setIsAnalyzing(false);
      setAnalysisStartedFromPhoto(false);
      return;
    }

    setReport(finalReport);
    saveAnalystState(payloadInput, finalReport);
    setIsAnalyzing(false);
    setAnalysisStartedFromPhoto(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelfieFile = async (file: File | undefined | null) => {
    if (!file) return;
    setSelfieError(null);
    if (!file.type.startsWith('image/')) {
      setSelfieError('Please pick a clear photo (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setSelfieError('This photo is larger than 15 MB. Please choose a smaller image.');
      return;
    }
    try {
      const compressed = await compressImageFile(file, 1024, 0.85);
      setSelfiePreviewUrl(compressed);
      setInput((prev) => ({ ...prev, hasSelfieReference: true }));
      void runAnalysis({ imageDataUrl: compressed, fromPhoto: true });
    } catch (err) {
      setSelfieError(
        err instanceof Error ? err.message : 'Could not open this photo. Please try another one.'
      );
    }
  };

  const handleRetake = () => {
    clearAutoAdvance();
    handleCancelAnalysis();
    clearAnalystState();
    setReport(null);
    setInput(DEFAULT_INPUT);
    setAnsweredSteps({});
    setRevisitedViaBack({});
    setValidationError(null);
    setStep(1);
    handleRemoveSelfie();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
      } catch {}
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

  const handleAddSingleProduct = (product: Product) => {
    onAddToCart(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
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
    if (items.length > 0) onAddMultipleToCart(items);
  };

  const renderProtocolBlock = (
    title: string,
    subtitle: string,
    icon: React.ReactNode,
    steps: RoutineStepPrescription[]
  ) => (
    <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 sm:p-6 space-y-5 text-left">
      <div className="flex items-center justify-between pb-3 border-b border-[#9E9788]">
        <div className="flex items-center gap-2.5">
          {icon}
          <div>
            <h3 className="font-serif-editorial text-xl text-[#121413] leading-tight">
              {title}
            </h3>
            <span className="text-[10px] font-mono-spec uppercase text-[#2D332E] tracking-wider">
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
              className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-3"
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="w-14 h-16 shrink-0 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] overflow-hidden cursor-pointer hover:border-[#3A4A2E] transition-colors"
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
                  <p className="text-[11px] font-mono-spec text-[#2D332E]">
                    {product.formulaSpec}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#2D332E] leading-relaxed">
                <p>
                  <strong className="text-[#121413]">How to apply:</strong> {stepItem.instruction}
                </p>
                <p className="text-[11px] text-[#3A4A2E]">
                  <strong>Why it matches your answers:</strong> {stepItem.reason}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#9E9788]/80">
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
                      <Check className="w-3.5 h-3.5 text-[#9CAF88]" />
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
                  className="py-2 px-3 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] text-[#121413] rounded-[3px] text-[11px] font-mono-spec uppercase font-medium tracking-wider transition-colors cursor-pointer"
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

  const showNextButton =
    step === 2 || (step < TOTAL_STEPS && Boolean(revisitedViaBack[step]) && Boolean(answeredSteps[step]));
  const progressRatio = step / TOTAL_STEPS;

  return (
    <div
      id="aegis-skin-analyst-root"
      className="relative z-10 min-h-screen bg-transparent text-[#121413] pb-24"
    >
      {/* Top Clinical Banner */}
      <div className="bg-[#181A19] text-[#F7F5F0] py-2.5 px-4 border-b border-[#3E453D]">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] font-mono-spec">
          <div className="flex items-center gap-2">
            <AegisMonogram size={14} showWordmark={false} decorative={true} color="#9CAF88" />
            <span className="font-semibold tracking-wider uppercase">
              AEGIS SKIN ANALYSIS · GUIDED CHECK &amp; INGREDIENT CHECKER
            </span>
          </div>
          <span className="hidden sm:inline text-[#EAE5D9] tracking-widest text-[10px] uppercase">
            NO EMAIL REQUIRED · SAVED LOCALLY
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-10 text-left">
        {/* Masthead */}
        <div className="space-y-5 border-b border-[#9E9788] pb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#2B3821] font-bold">
                <span>SIMPLE SKIN ANALYSIS</span>
                <span>·</span>
                <span>OPTIONAL PHOTO OR 6 QUICK QUESTIONS</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#0B0D0C] leading-[1.1] tracking-tight">
                Skin Analysis
              </h1>
              <p className="text-sm sm:text-base text-[#232724] leading-relaxed">
                Add an optional daylight photo for instant analysis, or answer six quick questions in plain English to get a simple morning and night routine built around your skin.
              </p>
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
                  <span>{isRoutineCopied ? 'Copied' : 'Share'}</span>
                </button>
                <button
                  id="skin-analyst-retake-btn"
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#2B3821] rounded-[3px] text-xs font-mono-spec uppercase font-semibold text-[#0B0D0C] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#2B3821]" />
                  <span>Retake / Start Over</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sub-view Tabs */}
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

        {/* Content */}
        {activeMode === 'ingredient-checker' ? (
          <AtHomeIngredientChecker
            onSelectProduct={onSelectProduct}
            onGoToDiagnostic={() => {
              switchMode('diagnostic');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : report ? (
          (() => {
            const snapshotScore =
              typeof report.snapshotScore === 'number' && Number.isFinite(report.snapshotScore)
                ? Math.round(report.snapshotScore)
                : Math.round((calculateCompositeScore(report.scores) / 10) * 100);
            return (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: WIZARD_EASE }}
                className="space-y-8"
              >
                {/* 1. Plain-Language Skin Summary */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div
                    className={`${
                      selfiePreviewUrl ? 'lg:col-span-8' : 'lg:col-span-12'
                    } bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 flex flex-col justify-between space-y-5`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>01 · YOUR SKIN SUMMARY</span>
                        </span>
                        <span className="text-[#2D332E] tabular-nums">
                          Skin Health Snapshot: {snapshotScore} / 100
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                        {report.headline}
                      </h2>

                      <p className="text-sm text-[#2D332E] leading-relaxed">
                        {report.skinStateSummary}
                      </p>
                    </div>

                    {report.photoObservation && (
                      <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-1">
                        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold flex items-center gap-1.5 tracking-wider">
                          <Camera className="w-3.5 h-3.5" />
                          <span>What we noticed in your photo</span>
                        </span>
                        <p className="text-xs text-[#121413] leading-relaxed">
                          {report.photoObservation}
                        </p>
                      </div>
                    )}

                    {report.keyTriggers.length > 0 && (
                      <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2">
                        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold block tracking-wider">
                          Main Things Affecting Your Skin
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
                    )}
                  </div>

                  {selfiePreviewUrl && (
                    <div className="lg:col-span-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold">
                        <span>Your Photo</span>
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                      <div className="aspect-4/3 bg-[#181A19] rounded-[3px] overflow-hidden border border-[#9E9788]">
                        <img
                          src={selfiePreviewUrl}
                          alt="Uploaded skin photo"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <p className="text-[11px] font-mono-spec text-[#2D332E] leading-relaxed">
                        Used only for this analysis and not saved on our servers.
                      </p>
                    </div>
                  )}
                </section>

                {/* 2. Explained Skin Health Snapshot */}
                <section className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 space-y-6">
                  <div className="space-y-3 pb-4 border-b border-[#9E9788]">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                          02 · SKIN HEALTH SNAPSHOT
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                          Skin Health Snapshot: {snapshotScore} / 100
                        </h3>
                      </div>
                      <span className="text-xs font-mono-spec font-semibold text-[#3A4A2E] tabular-nums">
                        {snapshotScore >= 75
                          ? 'Healthy Baseline'
                          : snapshotScore >= 58
                            ? 'A Few Things to Balance'
                            : 'Needs Steady Daily Care'}
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-[#D6D1C6] rounded-[2px] overflow-hidden">
                      <div
                        className="h-full bg-[#3A4A2E] origin-left transition-transform duration-500"
                        style={{ transform: `scaleX(${Math.min(1, Math.max(0.1, snapshotScore / 100))})` }}
                      />
                    </div>

                    <p className="text-xs text-[#2D332E] leading-relaxed">
                      Calculated from your answers on oiliness, sensitivity, and concerns — higher means fewer active issues right now, not a medical score.
                    </p>

                    {report.snapshotFactors && report.snapshotFactors.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                        {report.snapshotFactors.map((factor, idx) => (
                          <div
                            key={`${factor.label}-${idx}`}
                            className={`p-3 rounded-[3px] border text-xs space-y-1 ${
                              factor.impact === 'positive'
                                ? 'bg-[#EAE5D9] border-[#3A4A2E]/45 text-[#121413]'
                                : 'bg-[#F2ECE2] border-[#9E9788] text-[#121413]'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 font-mono-spec text-[10px] uppercase font-bold tracking-wider">
                              {factor.impact === 'positive' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#3A4A2E] shrink-0" />
                              ) : (
                                <AlertCircle className="w-3.5 h-3.5 text-[#6B5B45] shrink-0" />
                              )}
                              <span>{factor.label}</span>
                            </div>
                            <p className="text-[11px] text-[#2D332E] leading-snug">{factor.note}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                            <p className="text-[11px] text-[#2D332E] leading-snug">{dim.shortDesc}</p>
                          </div>
                          <div className="w-full h-2 bg-[#D6D1C6] rounded-[2px] overflow-hidden">
                            <div
                              className="h-full bg-[#3A4A2E] origin-left transition-transform duration-500"
                              style={{ transform: `scaleX(${pct / 100})` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Step-by-Step AM / PM Routine */}
                <section className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                        03 · YOUR MORNING &amp; NIGHT PLAN
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-serif-editorial text-[#121413]">
                        Step-by-Step Daily Routine
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCoreProtocol}
                      className="btn-liquid-olive px-5 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase font-bold tracking-wider rounded-[3px] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add Routine to Bag</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    {renderProtocolBlock(
                      'Morning Routine (AM)',
                      'Wash · Balance · SPF 50',
                      <Sun className="w-5 h-5 text-[#3A4A2E]" />,
                      report.amProtocol
                    )}
                    {renderProtocolBlock(
                      'Night Routine (PM)',
                      'Wash Off SPF · Repair',
                      <Moon className="w-5 h-5 text-[#121413]" />,
                      report.pmProtocol
                    )}
                  </div>
                </section>

                {/* 4. Key Ingredients & Safety Checks */}
                {report.ingredientSafetyChecks && report.ingredientSafetyChecks.length > 0 && (
                  <section className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-7 space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                        04 · SAFETY &amp; COMPATIBILITY
                      </span>
                      <h3 className="text-2xl font-serif-editorial text-[#121413] flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#3A4A2E]" />
                        <span>Key Ingredients &amp; Safety Checks</span>
                      </h3>
                    </div>
                    <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {report.ingredientSafetyChecks.map((check, idx) => (
                        <li
                          key={idx}
                          className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs text-[#121413] leading-relaxed flex items-start gap-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#3A4A2E] shrink-0 mt-0.5" />
                          <span>{check}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* 5. What to Expect & Next Steps */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 space-y-5">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                        05 · REALISTIC TIMELINE
                      </span>
                      <h3 className="text-2xl font-serif-editorial text-[#121413] flex items-center gap-2">
                        <Clock className="w-5 h-5 text-[#3A4A2E]" />
                        <span>What to Expect</span>
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-1.5">
                        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold block tracking-wider">
                          Weeks 1–2
                        </span>
                        <p className="text-xs text-[#121413] leading-relaxed">
                          {report.twoWeekExpectation || report.timelineExpectation}
                        </p>
                      </div>
                      <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-1.5">
                        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold block tracking-wider">
                          Weeks 4–8
                        </span>
                        <p className="text-xs text-[#121413] leading-relaxed">
                          {report.longTermExpectation || report.timelineExpectation}
                        </p>
                      </div>
                    </div>

                    {report.timingTips.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-[#9E9788]/70">
                        <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-wider block">
                          Simple Daily Tips
                        </span>
                        <ul className="space-y-2 text-xs text-[#121413] leading-relaxed">
                          {report.timingTips.map((tip, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-[#3A4A2E] font-bold">·</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[4px] p-6 sm:p-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <span className="text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#9CAF88] font-bold block">
                        NEXT STEPS
                      </span>
                      <h3 className="text-2xl font-serif-editorial text-[#F7F5F0]">
                        Keep It Simple
                      </h3>
                      <p className="text-xs text-[#D6D1C6] leading-relaxed">
                        Read short guides matched to your skin type, browse products, or check bottles already on your shelf.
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
                        className="w-full py-3 px-4 bg-[#3A4A2E] hover:bg-[#526442] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Read Matched Guides</span>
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
                        <ShoppingBag className="w-4 h-4 text-[#9CAF88]" />
                        <span>Browse Full Shop</span>
                      </button>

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
                        <span>Ingredient Checker</span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* 6. Quiet Disclaimer */}
                <p className="text-[11px] font-mono-spec text-[#4A504B] text-center pt-2">
                  Cosmetic skincare guidance — not medical advice or diagnosis.
                </p>
              </motion.div>
            );
          })()
        ) : (
          <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 sm:p-8 space-y-6">
            {/* Hidden File + Selfie Inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleSelfieFile(e.target.files?.[0])}
              className="hidden"
              id="skin-analyst-selfie-input"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="user"
              onChange={(e) => handleSelfieFile(e.target.files?.[0])}
              className="hidden"
              id="skin-analyst-camera-input"
            />

            {/* Progress Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono-spec uppercase tracking-[0.14em]">
                <span className="font-bold text-[#2B3821]">
                  Step {step} of {TOTAL_STEPS}
                </span>
                <span className="text-[#4A504B] tabular-nums">
                  {Math.round(progressRatio * 100)}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={TOTAL_STEPS}
                aria-valuenow={step}
                aria-label="Skin Analysis progress"
                className="w-full h-1.5 bg-[#EAE5D9] rounded-[1px] overflow-hidden"
              >
                <motion.div
                  initial={false}
                  animate={{ scaleX: progressRatio }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: WIZARD_EASE }}
                  className="w-full h-full bg-[#3A4A2E] origin-left"
                />
              </div>
            </div>

            {/* Active Question Panel */}
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: WIZARD_EASE }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                      How does your skin feel by afternoon?
                    </h2>
                    <p className="text-xs text-[#2D332E]">
                      Pick one option to move to the next question.
                    </p>
                  </div>

                  <div className="space-y-2.5" role="radiogroup" aria-label="Skin type">
                    {SKIN_TYPE_OPTIONS.map((option) => {
                      const selected = Boolean(answeredSteps[1]) && input.skinType === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            handleSingleChoice(1, (prev) => ({ ...prev, skinType: option.id }))
                          }
                          className={`w-full text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-start justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                            selected
                              ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                              : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                          }`}
                        >
                          <span className="block space-y-1">
                            <span
                              className={`block text-[10px] font-mono-spec uppercase tracking-wider ${
                                selected ? 'text-[#D6D1C6]' : 'text-[#3A4A2E] font-bold'
                              }`}
                            >
                              {option.spec}
                            </span>
                            <span className="block font-serif-editorial text-lg">
                              {option.label}
                            </span>
                            <span
                              className={`block text-xs leading-relaxed ${
                                selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'
                              }`}
                            >
                              {option.desc}
                            </span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border shrink-0 mt-1 flex items-center justify-center ${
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
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: WIZARD_EASE }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                      What do you want help with?
                    </h2>
                    <p className="text-xs text-[#2D332E]">
                      Pick one or more goals, or choose daily healthy maintenance.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CONCERN_OPTIONS.map((concern) => {
                      const selected = input.concerns.includes(concern.id);
                      return (
                        <button
                          key={concern.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleConcern(concern.id)}
                          className={`text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-start justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                            concern.exclusive ? 'sm:col-span-2' : ''
                          } ${
                            selected
                              ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                              : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                          }`}
                        >
                          <span className="block space-y-1">
                            <span className="block font-serif-editorial text-base font-medium leading-snug">
                              {concern.label}
                            </span>
                            <span
                              className={`block text-xs leading-relaxed ${
                                selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'
                              }`}
                            >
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

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: WIZARD_EASE }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                      How much time do you spend in the sun?
                    </h2>
                    <p className="text-xs text-[#2D332E]">
                      Pick one option to move to the next question.
                    </p>
                  </div>

                  <div className="space-y-2.5" role="radiogroup" aria-label="Daily sun exposure">
                    {SUN_OPTIONS.map((opt) => {
                      const selected = Boolean(answeredSteps[3]) && input.sunExposure === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            handleSingleChoice(3, (p) => ({ ...p, sunExposure: opt.id }))
                          }
                          className={`w-full text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                            selected
                              ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                              : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                          }`}
                        >
                          <span className="block">
                            <span className="block font-serif-editorial text-lg">{opt.label}</span>
                            <span
                              className={`block text-xs mt-0.5 ${
                                selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'
                              }`}
                            >
                              {opt.detail}
                            </span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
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

              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: WIZARD_EASE }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                      What is the weather like where you live?
                    </h2>
                    <p className="text-xs text-[#2D332E]">
                      Pick one option to move to the next question.
                    </p>
                  </div>

                  <div className="space-y-2.5" role="radiogroup" aria-label="Local climate">
                    {CLIMATE_OPTIONS.map((opt) => {
                      const selected = Boolean(answeredSteps[4]) && input.climate === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            handleSingleChoice(4, (p) => ({ ...p, climate: opt.id }))
                          }
                          className={`w-full text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                            selected
                              ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                              : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                          }`}
                        >
                          <span className="block">
                            <span className="block font-serif-editorial text-lg">{opt.label}</span>
                            <span
                              className={`block text-xs mt-0.5 ${
                                selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'
                              }`}
                            >
                              {opt.detail}
                            </span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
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

              {step === 5 && (
                <motion.div
                  key="step-5"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: WIZARD_EASE }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                      How often do you shave?
                    </h2>
                    <p className="text-xs text-[#2D332E]">
                      Pick one option to move to the next question.
                    </p>
                  </div>

                  <div className="space-y-2.5" role="radiogroup" aria-label="Shaving frequency">
                    {SHAVE_OPTIONS.map((opt) => {
                      const selected =
                        Boolean(answeredSteps[5]) && input.shavingFrequency === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            handleSingleChoice(5, (p) => ({ ...p, shavingFrequency: opt.id }))
                          }
                          className={`w-full text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                            selected
                              ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                              : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                          }`}
                        >
                          <span className="block">
                            <span className="block font-serif-editorial text-lg">{opt.label}</span>
                            <span
                              className={`block text-xs mt-0.5 ${
                                selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'
                              }`}
                            >
                              {opt.detail}
                            </span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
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

              {step === 6 && (
                <motion.div
                  key="step-6"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: WIZARD_EASE }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
                      What are you using right now?
                    </h2>
                    <p className="text-xs text-[#2D332E]">
                      Pick your current routine, then click Generate Skin Analysis. No email needed.
                    </p>
                  </div>

                  <div className="space-y-2.5" role="radiogroup" aria-label="Current routine">
                    {ADHERENCE_OPTIONS.map((opt) => {
                      const selected =
                        Boolean(answeredSteps[6]) && input.routineAdherence === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            handleSingleChoice(6, (p) => ({ ...p, routineAdherence: opt.id }))
                          }
                          className={`w-full text-left p-4 rounded-[3px] border transition-colors cursor-pointer flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                            selected
                              ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E]'
                              : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                          }`}
                        >
                          <span className="block">
                            <span className="block font-serif-editorial text-lg">{opt.label}</span>
                            <span
                              className={`block text-xs mt-0.5 ${
                                selected ? 'text-[#EAE5D9]' : 'text-[#2D332E]'
                              }`}
                            >
                              {opt.detail}
                            </span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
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
            </AnimatePresence>

            {/* Optional Daylight Photo Check — Placed Below the MCQs */}
            <div className="bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-spec uppercase tracking-[0.16em] text-[#3A4A2E] font-bold">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Optional Daylight Photo · Merged With Your Questions</span>
                  </div>
                  <p className="text-xs text-[#2D332E]">
                    {selfiePreviewUrl
                      ? 'Photo attached — analysis combines your photo cues and answers.'
                      : 'Optional: attach or snap a clear daylight photo to combine with your answers.'}
                  </p>
                </div>

                {!selfiePreviewUrl && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-[11px] font-mono-spec uppercase font-bold tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] text-[#121413] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#3A4A2E]" />
                      <span>Take Selfie</span>
                    </button>
                  </div>
                )}
              </div>

              {selfiePreviewUrl ? (
                <div className="p-3 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] flex flex-col sm:flex-row sm:items-center gap-3.5">
                  <img
                    src={selfiePreviewUrl}
                    alt="Selected skin photo preview"
                    className="w-16 h-16 rounded-[2px] object-cover border border-[#9E9788] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    {isAnalyzing ? (
                      <p className="text-xs font-mono-spec text-[#3A4A2E] font-semibold flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>Analyzing your photo and building your detailed summary...</span>
                      </p>
                    ) : (
                      <p className="text-xs font-mono-spec text-[#121413] font-semibold">
                        Photo ready — not stored on our servers.
                      </p>
                    )}
                    <p className="text-[11px] text-[#2D332E]">
                      Cosmetic cues only (shine, dryness, redness). Not a medical diagnosis.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isAnalyzing && (
                      <button
                        type="button"
                        onClick={handleCancelAnalysis}
                        className="px-2.5 py-1.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] border border-[#9E9788] text-[#121413] rounded-[2px] text-[10px] font-mono-spec uppercase font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRemoveSelfie}
                      className="px-2.5 py-1.5 bg-[#F7F5F0] hover:bg-[#EFE2DF] border border-[#8B3A2E]/60 text-[#7A2E23] rounded-[2px] text-[10px] font-mono-spec uppercase font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                step === 1 && (
                  <div
                    role="button"
                    tabIndex={0}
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
                    className={`px-3.5 py-2.5 border border-dashed rounded-[3px] flex items-center justify-center gap-2 text-[11px] font-mono-spec cursor-pointer transition-colors ${
                      isDraggingFile
                        ? 'bg-[#3A4A2E]/15 border-[#3A4A2E] text-[#121413]'
                        : 'bg-[#F7F5F0]/80 border-[#9E9788] text-[#2D332E] hover:border-[#3A4A2E]'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5 text-[#3A4A2E]" />
                    <span>Or drag &amp; drop a clear daylight photo (JPG, PNG, or WebP — max 8 MB)</span>
                  </div>
                )
              )}

              {selfieError && (
                <p
                  role="alert"
                  className="text-xs font-mono-spec text-[#7A2E23] bg-[#F7ECEA] border border-[#8B3A2E]/60 rounded-[3px] px-3 py-2"
                >
                  {selfieError}
                </p>
              )}
            </div>

            {/* Inline Validation Message */}
            {validationError && (
              <p
                role="alert"
                className="text-xs font-mono-spec font-semibold text-[#8B3A2E] bg-[#F2E6E3] border border-[#8B3A2E]/40 rounded-[3px] px-3 py-2"
              >
                {validationError}
              </p>
            )}

            {/* Step Footer Navigation */}
            <div className="pt-5 border-t border-[#9E9788] flex flex-wrap items-center justify-between gap-3">
              <div>
                {step > 1 && (
                  <button
                    id="skin-analyst-back-btn"
                    type="button"
                    onClick={handleBack}
                    disabled={isAnalyzing}
                    className="px-4 py-2.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] disabled:opacity-40 border border-[#9E9788] rounded-[3px] text-xs font-mono-spec uppercase font-semibold text-[#121413] flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {showNextButton && (
                  <button
                    id="skin-analyst-next-btn"
                    type="button"
                    onClick={handleNext}
                    className="btn-liquid-olive px-6 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {step === TOTAL_STEPS && (
                  <button
                    id="skin-analyst-generate-btn"
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => runAnalysis({ fromPhoto: false })}
                    className="btn-liquid-olive px-6 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] disabled:opacity-65 text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isAnalyzing ? 'Analyzing your skin...' : 'Generate Skin Analysis'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] font-mono-spec text-[#4A504B] text-center">
              Cosmetic skincare guidance — not medical advice or diagnosis.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
