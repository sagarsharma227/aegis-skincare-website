import React, { useState } from 'react';
import { Product, QuizDiagnosis } from '../types';
import { QUIZ_QUESTIONS, calculateQuizResults } from '../data/quizQuestions';
import { PRODUCTS } from '../data/products';
import { ArrowLeft, RotateCcw, ShoppingBag, Sun, Moon } from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';
import { ProductPackagingView } from './ProductPackagingView';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface RoutineQuizProps {
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddMultipleToCart: (products: Product[]) => void;
  onSelectProduct: (productId: string) => void;
  onShowToast: (msg: string) => void;
  isEmbedded?: boolean;
}

export const RoutineQuiz: React.FC<RoutineQuizProps> = ({
  onAddToCart,
  onAddMultipleToCart,
  onSelectProduct,
  onShowToast,
  isEmbedded = false
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>(() => {
    try {
      const saved = localStorage.getItem('aegis_quiz_answers');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [isCalculating, setIsCalculating] = useState(false);
  const [diagnosis, setDiagnosis] = useState<QuizDiagnosis | null>(() => {
    try {
      const saved = localStorage.getItem('aegis_quiz_diagnosis');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleSelectOption = (questionId: number, optionId: string) => {
    const updatedAnswers = { ...answers, [questionId]: optionId };
    setAnswers(updatedAnswers);
    try {
      localStorage.setItem('aegis_quiz_answers', JSON.stringify(updatedAnswers));
    } catch {}

    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsCalculating(true);
      setTimeout(() => {
        const result = calculateQuizResults(updatedAnswers);
        setDiagnosis(result);
        try {
          localStorage.setItem('aegis_quiz_diagnosis', JSON.stringify(result));
        } catch {}
        setIsCalculating(false);
      }, 500);
    }
  };

  const handleReset = () => {
    setDiagnosis(null);
    setCurrentStep(0);
    setAnswers({});
    try {
      localStorage.removeItem('aegis_quiz_diagnosis');
      localStorage.removeItem('aegis_quiz_answers');
    } catch {}
  };

  const recommendedProducts = diagnosis
    ? (diagnosis.recommendedProductIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter(Boolean) as Product[])
    : [];

  const totalPrice = recommendedProducts.reduce((sum, p) => sum + p.price, 0);
  const discountAmount = recommendedProducts.length >= 3 ? 348 : 0;
  const finalPrice = totalPrice - discountAmount;

  const question = QUIZ_QUESTIONS[currentStep];
  const progressPercent = Math.round(((currentStep + 1) / QUIZ_QUESTIONS.length) * 100);

  return (
    <div
      id={isEmbedded ? 'home-diagnostic-quiz' : undefined}
      className={`${
        isEmbedded
          ? 'bg-[#F7F5F0] py-16 sm:py-24 border-b border-[#9E9788]'
          : 'bg-[#EAE5D9] min-h-screen py-12 lg:py-20'
      } text-left text-[#121413]`}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          className="text-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-[#3A4A2E] text-[10px] font-mono-spec tracking-[0.2em] uppercase font-semibold">
            <AegisMonogram size={14} showWordmark={false} decorative={true} color="#3A4A2E" />
            <span>AEGIS DIAGNOSTIC MATRIX</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif-editorial font-normal text-[#121413]">
            Find Your Everyday Routine
          </h1>
          <p className="text-xs sm:text-sm text-[#2D332E] max-w-lg mx-auto leading-relaxed">
            Answer 6 quick questions about your skin, shaving habits, and daily sun exposure to receive a custom 3-minute regimen.
          </p>
        </motion.div>

        {isCalculating && (
          <div className="p-12 sm:p-16 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] text-center space-y-4">
            <div className="w-10 h-10 border-2 border-[#3A4A2E] border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="font-serif-editorial text-2xl text-[#121413]">
              Synthesizing Skin Profile...
            </h2>
            <p className="text-xs font-mono-spec text-[#2D332E]">
              Matching active molecules to your oil production and shaving frequency.
            </p>
          </div>
        )}

        {!isCalculating && diagnosis && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="space-y-8"
          >
            <div className="p-6 sm:p-8 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-6 text-left shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-[#9E9788] gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                    BASED ON YOUR ANSWERS · CUSTOM RECOMMENDATION
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif-editorial font-medium text-[#121413]">
                    {diagnosis.skinType}
                  </h2>
                  <p className="text-xs text-[#2D332E]">{diagnosis.mainIssue}</p>
                </div>

                <div className="flex gap-2">
                  <div className="p-2.5 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] text-center font-mono-spec">
                    <span className="text-lg font-bold text-[#3A4A2E] block tabular-nums">{diagnosis.barrierScore}/100</span>
                    <span className="text-[9px] text-[#2D332E] uppercase block">Barrier Health</span>
                  </div>
                  <div className="p-2.5 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] text-center font-mono-spec">
                    <span className="text-lg font-bold text-[#121413] block tabular-nums">{diagnosis.oilScore || 65}/100</span>
                    <span className="text-[9px] text-[#2D332E] uppercase block">Oil Level</span>
                  </div>
                  <div className="p-2.5 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] text-center font-mono-spec">
                    <span className="text-lg font-bold text-[#121413] block tabular-nums">{diagnosis.sensitivityScore || 50}/100</span>
                    <span className="text-[9px] text-[#2D332E] uppercase block">Sensitivity</span>
                  </div>
                </div>
              </div>

              {diagnosis.priorityTitle && (
                <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-1">
                  <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase block">
                    PRIMARY FOCUS: {diagnosis.priorityTitle}
                  </span>
                  <p className="text-xs text-[#121413] leading-relaxed">
                    {diagnosis.priorityDescription}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-[11px] font-mono-spec font-bold text-[#121413] uppercase block">
                  Recommended Active Ingredients:
                </span>
                <div className="flex flex-wrap gap-2">
                  {diagnosis.targetActives.map((act, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#3A4A2E] font-semibold text-xs font-mono-spec rounded-[2px]"
                    >
                      ✓ {act}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-3">
                  <div className="flex items-center gap-2 font-mono-spec text-xs font-bold text-[#3A4A2E] uppercase">
                    <Sun className="w-3.5 h-3.5" />
                    <span>MORNING PROTOCOL (~90s)</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {diagnosis.amSteps.map((step, idx) => (
                      <div key={idx} className="space-y-0.5">
                        <strong className="text-[#121413] block text-[11px] font-mono-spec">{step.step}: {step.product}</strong>
                        <p className="text-[#2D332E] text-[11px]">{step.instruction}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-3">
                  <div className="flex items-center gap-2 font-mono-spec text-xs font-bold text-[#121413] uppercase">
                    <Moon className="w-3.5 h-3.5" />
                    <span>EVENING PROTOCOL (~60s)</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {diagnosis.pmSteps.map((step, idx) => (
                      <div key={idx} className="space-y-0.5">
                        <strong className="text-[#121413] block text-[11px] font-mono-spec">{step.step}: {step.product}</strong>
                        <p className="text-[#2D332E] text-[11px]">{step.instruction}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {diagnosis.guidanceNote && (
                <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] text-xs font-mono-spec text-[#2D332E]">
                  <strong>Formulator Note:</strong> {diagnosis.guidanceNote}
                </div>
              )}

              <div className="pt-2 text-xs text-[#2D332E] italic leading-relaxed border-t border-[#9E9788]">
                "{diagnosis.clinicalExpectation}"
              </div>
            </div>

            <div className="space-y-4 text-left">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-editorial text-xl font-medium text-[#121413]">
                  Your Recommended Regimen ({recommendedProducts.length} Formulations)
                </h3>
                <button
                  id="quiz-retake-btn"
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-mono-spec text-[#2D332E] hover:text-[#121413] flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Retake Assessment</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recommendedProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="kinetic-card-trace p-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-3 flex flex-col justify-between hover:border-[#3A4A2E] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(prod.id)}
                      className="w-full text-left cursor-pointer space-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] rounded-[3px]"
                    >
                      <div className="aspect-square bg-[#181A19] rounded-[3px] overflow-hidden flex items-center justify-center border border-[#9E9788]">
                        <ProductPackagingView product={prod} size="sm" className="h-full border-none shadow-none" />
                      </div>
                      <span className="text-[9px] font-mono-spec text-[#3A4A2E] font-bold uppercase block">
                        {prod.stepNumber}
                      </span>
                      <h4 className="text-xs font-bold text-[#121413] leading-snug">{prod.name}</h4>
                      <p className="text-[10px] text-[#2D332E] leading-relaxed">
                        {prod.whyItExists ? prod.whyItExists.slice(0, 95) + '...' : prod.shortDescription}
                      </p>
                      <span className="font-mono-spec font-semibold text-xs text-[#121413] block tabular-nums">₹{prod.price.toLocaleString('en-IN')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToCart(prod)}
                      className="btn-liquid-olive w-full py-2 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-[11px] font-mono-spec uppercase tracking-wider rounded-[3px] transition-colors font-semibold cursor-pointer"
                    >
                      + Add Step
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[4px] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-0.5 text-left">
                  <span className="text-[9px] font-mono-spec text-[#8C9B86] uppercase tracking-widest block">
                    COMPLETE RECOMMENDED SYSTEM
                  </span>
                  <div className="text-lg font-serif-editorial text-[#F7F5F0] tabular-nums">
                    Complete Routine Protocol · ₹{finalPrice.toLocaleString('en-IN')}{' '}
                    {discountAmount > 0 && (
                      <span className="text-xs text-[#8C9B86] line-through font-mono-spec font-normal">₹{totalPrice.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                </div>
                <button
                  id="quiz-add-all-btn"
                  type="button"
                  onClick={() => {
                    onAddMultipleToCart(recommendedProducts);
                    onShowToast('Recommended routine added to bag with routine savings.');
                  }}
                  className="btn-liquid-olive w-full sm:w-auto px-6 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-widest font-semibold rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Complete Routine to Bag</span>
                </button>
              </div>

              <p className="text-[11px] font-mono-spec text-[#2D332E] text-center pt-2">
                * Note: Based on your answers. This assessment provides general cosmetic skincare guidance and is not a medical diagnosis.
              </p>
            </div>
          </motion.div>
        )}

        {!isCalculating && !diagnosis && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: -14 }}
              transition={{ duration: 0.22 }}
              className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-10 space-y-8 text-left shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-mono-spec text-[#2D332E]">
                  <span className="font-bold text-[#3A4A2E] uppercase tracking-wider tabular-nums">
                    {String(currentStep + 1).padStart(2, '0')} / {String(QUIZ_QUESTIONS.length).padStart(2, '0')}
                  </span>
                  <span className="tabular-nums">{progressPercent}% Completed</span>
                </div>
                <div className="w-full h-1.5 bg-[#EAE5D9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3A4A2E] transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-serif-editorial font-normal text-[#121413] leading-snug">
                  {question.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#2D332E]">
                  {question.subtitle}
                </p>
              </div>

              <div className="space-y-3">
                {question.options.map((opt) => {
                  const isSelected = answers[question.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`quiz-option-${opt.id}`}
                      type="button"
                      onClick={() => handleSelectOption(question.id, opt.id)}
                      className={`w-full text-left p-4 sm:p-5 rounded-[4px] border transition-colors duration-150 flex items-start justify-between gap-4 cursor-pointer ${
                        isSelected
                          ? 'bg-[#EAE5D9] border-[#3A4A2E]'
                          : 'bg-[#F7F5F0] border-[#9E9788] hover:border-[#3A4A2E] hover:bg-[#EAE5D9]/60'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[#121413] font-serif-editorial">
                          {opt.label}
                        </div>
                        <p className="text-xs text-[#2D332E] leading-relaxed">
                          {opt.description}
                        </p>
                      </div>

                      {opt.tag && (
                        <span className="shrink-0 text-[10px] font-mono-spec px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#3A4A2E] rounded-[2px] font-medium uppercase">
                          {opt.tag}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {currentStep > 0 && (
                <div className="pt-2">
                  <button
                    id="quiz-prev-btn"
                    type="button"
                    onClick={() => setCurrentStep(currentStep - 1)}
                    className="text-xs font-mono-spec text-[#2D332E] hover:text-[#121413] flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous Question</span>
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
