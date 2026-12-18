import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Check,
  AlertTriangle,
  Clock,
  Sparkles,
  Info,
  Plus,
  Trash2,
  Search,
  ArrowRight,
  Flame,
  Droplets,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AegisMonogram } from './AegisMonogram';

export interface CabinetIngredient {
  id: string;
  name: string;
  category: 'actives' | 'retinoids' | 'shaving' | 'hydrators' | 'problematic';
  strength?: string;
  role: string;
  riskLevel: 'safe' | 'caution' | 'danger';
  conflictWith: string[];
  synergyWith: string[];
  verdict: string;
  amPmTiming: 'AM' | 'PM' | 'EITHER' | 'AVOID';
  aegisPairingTip: string;
}

export const COMMON_CABINET_INGREDIENTS: CabinetIngredient[] = [
  {
    id: 'retinol',
    name: 'Retinol / OTC Retinoid (0.1%–1.0%)',
    category: 'retinoids',
    role: 'Cellular turnover & texture renewal',
    riskLevel: 'caution',
    conflictWith: ['bha', 'benzoyl_peroxide', 'glycolic_aha', 'alcohol_aftershave', 'physical_scrub'],
    synergyWith: ['ceramides', 'hyaluronic', 'niacinamide'],
    verdict: 'Potent and effective, but increases transepidermal water loss and UV photosensitivity in early weeks.',
    amPmTiming: 'PM',
    aegisPairingTip: 'Use strictly at night on dry skin. Buffer with 3:1:1 Ceramides (AEGIS REPAIR). Always pair with AEGIS SHIELD MATTE SPF 50 every morning.'
  },
  {
    id: 'tretinoin',
    name: 'Tretinoin / Prescription Retinoid (0.025%–0.1%)',
    category: 'retinoids',
    role: 'Prescription-strength follicular normalization',
    riskLevel: 'caution',
    conflictWith: ['bha', 'benzoyl_peroxide', 'glycolic_aha', 'alcohol_aftershave', 'physical_scrub'],
    synergyWith: ['ceramides', 'hyaluronic', 'niacinamide'],
    verdict: 'Prescription active. Never stack with direct exfoliating acids in the same session.',
    amPmTiming: 'PM',
    aegisPairingTip: 'Cleanse with non-stripping pH 5.5 AEGIS WASH or CALM. Wait 20 mins before applying tretinoin, and never skip morning broad-spectrum SPF 50.'
  },
  {
    id: 'bha',
    name: 'Salicylic Acid (BHA 1%–2%)',
    category: 'actives',
    role: 'Lipophilic pore exfoliation & sebum clearance',
    riskLevel: 'safe',
    conflictWith: ['benzoyl_peroxide', 'retinol', 'tretinoin', 'physical_scrub'],
    synergyWith: ['niacinamide', 'zinc_pca', 'ceramides', 'hyaluronic'],
    verdict: 'Gold standard for men’s oily skin and blackheads. Do not double-stack with multiple leave-on acid toners.',
    amPmTiming: 'EITHER',
    aegisPairingTip: 'If your home cabinet already has a BHA toner, do not layer it with AEGIS CLEAR simultaneously. Alternate AM/PM or switch to AEGIS CLEAR which co-stabilizes 2% BHA with 10% Niacinamide.'
  },
  {
    id: 'benzoyl_peroxide',
    name: 'Benzoyl Peroxide (2.5%–5%)',
    category: 'actives',
    role: 'Antimicrobial acne spot treatment',
    riskLevel: 'caution',
    conflictWith: ['bha', 'retinol', 'tretinoin', 'alcohol_aftershave', 'vit_c'],
    synergyWith: ['niacinamide', 'ceramides', 'hyaluronic'],
    verdict: 'Strongly oxidizes and kills C. acnes bacteria, but causes acute peeling and barrier dehydration if overused.',
    amPmTiming: 'AM',
    aegisPairingTip: 'Use as a targeted spot treatment only on active blemishes. Never apply over freshly wet-shaved skin or in the same pass as AEGIS CLEAR serum.'
  },
  {
    id: 'glycolic_aha',
    name: 'Glycolic / Lactic Acid (AHA 5%–10%)',
    category: 'actives',
    role: 'Surface cell shedding & dead-skin dissolution',
    riskLevel: 'caution',
    conflictWith: ['retinol', 'tretinoin', 'bha', 'alcohol_aftershave', 'physical_scrub'],
    synergyWith: ['hyaluronic', 'ceramides'],
    verdict: 'Water-soluble acid. Exfoliates surface skin but can trigger razor sting and TEWL spikes if used post-shave.',
    amPmTiming: 'PM',
    aegisPairingTip: 'Limit to 1–2 evenings per week. Never apply on days you use a blade razor. Finish with AEGIS RECOVER balm.'
  },
  {
    id: 'vit_c',
    name: 'Pure Vitamin C (L-Ascorbic Acid 10%–15%)',
    category: 'actives',
    role: 'Antioxidant defense & post-acne mark brightening',
    riskLevel: 'safe',
    conflictWith: ['benzoyl_peroxide', 'alcohol_aftershave'],
    synergyWith: ['niacinamide', 'hyaluronic', 'sunscreen'],
    verdict: 'Powerful AM antioxidant. Formulated at low pH, so wait 60 seconds before applying subsequent moisturizers.',
    amPmTiming: 'AM',
    aegisPairingTip: 'Apply in the morning directly after washing with AEGIS WASH. Follow with AEGIS SHIELD MATTE SPF 50 for synergistic UV-free-radical protection.'
  },
  {
    id: 'niacinamide',
    name: 'Niacinamide (Vitamin B3 2%–10%)',
    category: 'hydrators',
    role: 'Sebum regulation, redness calming & barrier support',
    riskLevel: 'safe',
    conflictWith: [],
    synergyWith: ['bha', 'ceramides', 'hyaluronic', 'zinc_pca', 'retinol'],
    verdict: 'Universally compatible physiological active. Strengthens lipid synthesis and reduces shaving redness.',
    amPmTiming: 'EITHER',
    aegisPairingTip: 'AEGIS CLEAR co-formulates 10% Niacinamide with 2% BHA, eliminating the need for a standalone secondary niacinamide dropper.'
  },
  {
    id: 'hyaluronic',
    name: 'Hyaluronic Acid / Multi-Molecular HA',
    category: 'hydrators',
    role: 'Humectant water-binding hydration',
    riskLevel: 'safe',
    conflictWith: [],
    synergyWith: ['ceramides', 'niacinamide', 'bha', 'retinol'],
    verdict: 'Completely non-reactive water magnet. Draws moisture into the epidermis.',
    amPmTiming: 'EITHER',
    aegisPairingTip: 'Always apply to damp facial skin within 60 seconds of washing. Lock in with AEGIS HYDRA or AEGIS SHIELD MATTE.'
  },
  {
    id: 'ceramides',
    name: 'Ceramides & Fatty Acids (3:1:1 Matrix)',
    category: 'hydrators',
    role: 'Stratum corneum lipid bilayer restoration',
    riskLevel: 'safe',
    conflictWith: [],
    synergyWith: ['retinol', 'bha', 'hyaluronic', 'niacinamide'],
    verdict: 'Essential physiological building block. Mimics natural skin lipids to prevent post-wash tight skin.',
    amPmTiming: 'EITHER',
    aegisPairingTip: 'AEGIS REPAIR and AEGIS CALM are formulated at an optimal 3:1:1 physiological ceramide ratio for maximum barrier resilience.'
  },
  {
    id: 'alcohol_aftershave',
    name: 'Alcohol-Based Cologne Aftershave / Menthol Splash',
    category: 'problematic',
    role: 'Traditional post-shave antiseptic splash',
    riskLevel: 'danger',
    conflictWith: ['bha', 'retinol', 'tretinoin', 'benzoyl_peroxide', 'glycolic_aha'],
    synergyWith: [],
    verdict: '⚠️ HARMFUL TO BARRIER: Denatured alcohol coagulates cellular proteins, evaporates moisture, and triggers neurogenic stinging.',
    amPmTiming: 'AVOID',
    aegisPairingTip: 'Immediately swap out for an alcohol-free emulsion. Replace with AEGIS AFTER (1% Bisabolol + 3% Panthenol + Centella) to calm razor burn without stinging.'
  },
  {
    id: 'physical_scrub',
    name: 'Walnut / Apricot Kernel Grain Scrub',
    category: 'problematic',
    role: 'Coarse physical friction abrasion',
    riskLevel: 'danger',
    conflictWith: ['bha', 'retinol', 'tretinoin', 'glycolic_aha'],
    synergyWith: [],
    verdict: '⚠️ MICRO-TEAR HAZARD: Jagged nutshell granules cause micro-fissures in male skin and worsen razor bumps and folliculitis.',
    amPmTiming: 'AVOID',
    aegisPairingTip: 'Discontinue jagged physical scrubs completely. Use gentle chemical dissolution with AEGIS PURIFY (1.5% BHA) instead.'
  },
  {
    id: 'heavy_coconut_oil',
    name: 'Pure Coconut Oil / Heavy Mineral Grease',
    category: 'problematic',
    role: 'Heavy occlusive plant oil',
    riskLevel: 'danger',
    conflictWith: ['bha'],
    synergyWith: [],
    verdict: '⚠️ HIGHLY COMEDOGENIC: Pore-clogging rating of 4/5. Traps sebum and oxidized lipids in male follicular openings.',
    amPmTiming: 'AVOID',
    aegisPairingTip: 'Avoid on facial skin prone to shine or blackheads. Replace with weightless squalane or oil-free AEGIS HYDRA gel.'
  }
];

interface AtHomeIngredientCheckerProps {
  onSelectProduct?: (productId: string) => void;
  onGoToDiagnostic?: () => void;
}

export const AtHomeIngredientChecker: React.FC<AtHomeIngredientCheckerProps> = ({
  onGoToDiagnostic
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['retinol', 'niacinamide', 'alcohol_aftershave']);
  const [customIngredients, setCustomIngredients] = useState<CabinetIngredient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [customInput, setCustomInput] = useState('');

  const allCabinetIngredients = useMemo(
    () => [...COMMON_CABINET_INGREDIENTS, ...customIngredients],
    [customIngredients]
  );

  const selectedIngredients = useMemo(() => {
    return selectedIds
      .map((id) => allCabinetIngredients.find((item) => item.id === id))
      .filter((item): item is CabinetIngredient => Boolean(item));
  }, [selectedIds, allCabinetIngredients]);

  const toggleIngredient = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customInput.trim();
    if (!clean) return;

    // Check if matches an existing item
    const match = allCabinetIngredients.find((c) =>
      c.name.toLowerCase().includes(clean.toLowerCase())
    );
    if (match) {
      if (!selectedIds.includes(match.id)) {
        setSelectedIds((prev) => [...prev, match.id]);
      }
    } else {
      // Add as custom caution active inside component state (never mutate module constant)
      const customId = `custom-${Date.now()}`;
      const newCustom: CabinetIngredient = {
        id: customId,
        name: clean,
        category: 'actives',
        role: 'User cabinet formula',
        riskLevel: 'caution',
        conflictWith: [],
        synergyWith: ['ceramides', 'hyaluronic'],
        verdict: 'Custom home ingredient: test on inner forearm for 24 hours. Pair with gentle cleanser and daily SPF 50.',
        amPmTiming: 'EITHER',
        aegisPairingTip: 'Ensure this formula is free of denatured alcohol and drying sulfates before layering with active serums.'
      };
      setCustomIngredients((prev) => [...prev, newCustom]);
      setSelectedIds((prev) => [...prev, customId]);
    }
    setCustomInput('');
  };

  // Conflict & Safety Calculation
  const analysis = useMemo(() => {
    const conflicts: { itemA: string; itemB: string; reason: string }[] = [];
    const dangerItems: CabinetIngredient[] = [];
    let score = 100;

    for (const item of selectedIngredients) {
      if (item.riskLevel === 'danger') {
        dangerItems.push(item);
        score -= 28;
      } else if (item.riskLevel === 'caution') {
        score -= 8;
      }

      for (const other of selectedIngredients) {
        if (item.id !== other.id && item.conflictWith.includes(other.id)) {
          const key = [item.id, other.id].sort().join('-');
          if (!conflicts.some((c) => [c.itemA, c.itemB].sort().join('-') === key)) {
            conflicts.push({
              itemA: item.name,
              itemB: other.name,
              reason: `Direct combination causes excessive barrier stripping, transepidermal water loss, or pH deactivation.`
            });
            score -= 15;
          }
        }
      }
    }

    const clampedScore = Math.max(10, Math.min(100, score));

    return {
      score: clampedScore,
      conflicts,
      dangerItems,
      hasDanger: dangerItems.length > 0 || conflicts.length > 0
    };
  }, [selectedIngredients]);

  const filteredPills = useMemo(() => {
    if (!searchQuery.trim()) return allCabinetIngredients;
    const q = searchQuery.toLowerCase();
    return allCabinetIngredients.filter(
      (c) => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q)
    );
  }, [searchQuery, allCabinetIngredients]);

  return (
    <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 space-y-8 text-left">
      {/* Header */}
      <div className="space-y-3 border-b border-[#9E9788] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#3A4A2E] font-bold">
            <Layers className="w-3.5 h-3.5" />
            <span>CABINET CROSS-REFERENCE PROTOCOL</span>
          </div>
          <span className="text-[10px] font-mono-spec uppercase text-[#2D332E] font-semibold">
            {selectedIds.length} INGREDIENTS SELECTED
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-serif-editorial text-[#0B0D0C]">
          At-Home Product &amp; Ingredient Compatibility Checker
        </h2>
        <p className="text-xs sm:text-sm text-[#2D332E] max-w-2xl leading-relaxed">
          Select or enter the active serums, creams, and aftershaves currently in your bathroom cabinet. Our derma engine cross-references them against male barrier physiology to flag harmful clashes, confirm synergies, and calculate your optimal AM/PM routine schedule.
        </p>
      </div>

      {/* Ingredient Selector & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#2D332E]" aria-hidden="true" />
            <input
              id="cabinet-ingredient-search"
              aria-label="Search common active ingredients"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search common actives (e.g. Retinol, BHA, Aftershave, Vitamin C)..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#121413] focus:border-[#3A4A2E] focus:outline-none placeholder:text-[#383E39]"
            />
          </div>

          <form onSubmit={handleAddCustom} className="flex gap-2">
            <input
              id="cabinet-custom-ingredient"
              aria-label="Add another home product or active ingredient"
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Add other product/active..."
              className="px-3 py-2.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#121413] focus:border-[#3A4A2E] focus:outline-none placeholder:text-[#383E39]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Quick Select Chips */}
        <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Select at-home ingredients">
          {filteredPills.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            const isDanger = item.riskLevel === 'danger';
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleIngredient(item.id)}
                className={`py-1.5 px-3 rounded-[3px] text-xs font-mono-spec transition-all cursor-pointer flex items-center gap-1.5 border ${
                  isSelected
                    ? isDanger
                      ? 'bg-[#9E382B] text-[#F7F5F0] border-[#9E382B]'
                      : 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                    : 'bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] border-[#9E9788]'
                }`}
              >
                {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3 opacity-60" />}
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] font-mono-spec text-[#2D332E]">
          Educational ingredient compatibility guidance only — not a substitute for prescription dermatological advice.
        </p>
      </div>

      {/* Real-Time Compatibility Assessment Results */}
      <div className="pt-4 border-t border-[#9E9788] space-y-6">
        {selectedIngredients.length === 0 ? (
          <div className="p-8 text-center bg-[#EAE5D9] border border-dashed border-[#9E9788] rounded-[3px] space-y-2">
            <Info className="w-6 h-6 text-[#2D332E] mx-auto" />
            <p className="font-serif-editorial text-base text-[#121413]">
              No at-home products selected yet
            </p>
            <p className="text-xs font-mono-spec text-[#2D332E]">
              Click any of the pills above or type what is on your shelf to see instant compatibility analysis.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Score & Verdict Bar */}
            <div className="p-5 sm:p-6 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] font-mono-spec uppercase text-[#2D332E] font-bold">
                  <span>DERMAL SAFETY &amp; TOLERANCE RATING</span>
                </div>
                <h3 className="font-serif-editorial text-2xl text-[#0B0D0C]">
                  {analysis.score >= 80
                    ? 'Barrier-Friendly Cabinet Profile'
                    : analysis.score >= 55
                    ? 'Moderate Conflict Risk Detected'
                    : 'High Irritation & Peeling Risk'}
                </h3>
                <p className="text-xs text-[#2D332E]">
                  {analysis.score >= 80
                    ? 'Your current products follow healthy physiological rules with minimal risk of micro-tears or pH clashes.'
                    : analysis.score >= 55
                    ? 'Certain ingredients clash when layered in the same session. Adjust your AM/PM timing to prevent redness.'
                    : 'Your routine contains abrasive products or conflicting active acids that compromise your lipid barrier and cause TEWL spikes.'}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] font-mono-spec uppercase text-[#2D332E] block">
                    SAFETY SCORE
                  </span>
                  <span
                    className={`font-mono-spec text-3xl font-bold tabular-nums ${
                      analysis.score >= 80
                        ? 'text-[#3A4A2E]'
                        : analysis.score >= 55
                        ? 'text-[#8B715E]'
                        : 'text-[#9E382B]'
                    }`}
                  >
                    {analysis.score}/100
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Active Conflict Warnings */}
            {analysis.conflicts.length > 0 && (
              <div className="p-4 sm:p-5 bg-[#FBF0EE] border border-[#9E382B] rounded-[3px] space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono-spec uppercase font-bold text-[#9E382B]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Direct Active Clashes Detected ({analysis.conflicts.length})</span>
                </div>
                <div className="space-y-2">
                  {analysis.conflicts.map((c, i) => (
                    <div key={i} className="text-xs text-[#121413] flex items-start gap-2">
                      <span className="text-[#9E382B] font-bold">•</span>
                      <span>
                        <strong>{c.itemA}</strong> + <strong>{c.itemB}</strong>: {c.reason}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* High-Risk Problematic Product Alerts */}
            {analysis.dangerItems.length > 0 && (
              <div className="p-4 sm:p-5 bg-[#FAF3EA] border border-[#8B715E] rounded-[3px] space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono-spec uppercase font-bold text-[#8B715E]">
                  <Flame className="w-4 h-4 shrink-0" />
                  <span>Items Recommended for Removal from Daily Men's Regimen</span>
                </div>
                <div className="space-y-2 text-xs text-[#121413]">
                  {analysis.dangerItems.map((item) => (
                    <div key={item.id} className="space-y-0.5">
                      <p className="font-semibold text-[#8B715E]">
                        ✕ {item.name}: {item.verdict}
                      </p>
                      <p className="text-[11px] text-[#2D332E] pl-3">
                        ↳ <strong>Recommended Replacement:</strong> {item.aegisPairingTip}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Individual Ingredient Breakdown & Timing Cards */}
            <div className="space-y-3">
              <h4 className="font-mono-spec text-xs uppercase font-bold tracking-wider text-[#3A4A2E]">
                Detailed Timing &amp; Integration Protocols
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedIngredients.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono-spec uppercase font-bold">
                        <span className="text-[#2D332E]">{item.role}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-[2px] ${
                            item.amPmTiming === 'PM'
                              ? 'bg-[#181A19] text-[#F7F5F0]'
                              : item.amPmTiming === 'AM'
                              ? 'bg-[#3A4A2E] text-[#F7F5F0]'
                              : item.amPmTiming === 'AVOID'
                              ? 'bg-[#9E382B] text-[#F7F5F0]'
                              : 'bg-[#9E9788] text-[#121413]'
                          }`}
                        >
                          {item.amPmTiming}
                        </span>
                      </div>
                      <h5 className="font-serif-editorial text-base text-[#121413]">
                        {item.name}
                      </h5>
                      <p className="text-xs text-[#2D332E] leading-relaxed">
                        {item.verdict}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#9E9788] text-[11px] text-[#3A4A2E] leading-relaxed">
                      <strong>AEGIS Integration:</strong> {item.aegisPairingTip}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Summary Callout */}
            <div className="p-4 sm:p-5 bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[3px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-mono-spec text-[#A7B69F] uppercase tracking-wider block font-semibold">
                  NEXT STEP
                </span>
                <p className="font-serif-editorial text-base text-[#F7F5F0]">
                  Calibrate your entire AM &amp; PM routine around your skin type
                </p>
                <p className="text-xs text-[#E4EAE3]">
                  Take the 4-step diagnostic to see how your selected at-home products fit into a streamlined 3-minute system.
                </p>
              </div>
              {onGoToDiagnostic && (
                <button
                  type="button"
                  onClick={onGoToDiagnostic}
                  className="btn-liquid-olive px-4 py-2.5 bg-[#3A4A2E] hover:bg-[#526442] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-bold tracking-wider inline-flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <span>Start 4-Step Diagnostic</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
