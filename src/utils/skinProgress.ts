import {
  SkinAnalystInput,
  SkinAnalystReport,
  SkinDimensionScores,
  RoutineStepPrescription
} from '../types';
import { PRODUCTS } from '../data/products';

export const LAST_ANALYST_REPORT_KEY = 'aegis_skin_analyst_last_report';

export function clampScore(val: number): number {
  const num = Number.isFinite(val) ? val : 5;
  return Math.round(Math.min(10, Math.max(1, num)) * 10) / 10;
}

export function calculateCompositeScore(scores: SkinDimensionScores): number {
  const avg =
    (scores.clarity +
      scores.oilControl +
      scores.hydrationBarrier +
      scores.texturePores +
      scores.underEyeFreshness) /
    5;
  return Math.round(avg * 10) / 10;
}

const VALID_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

export function sanitizePrescriptionList(
  list: unknown,
  fallbackList: RoutineStepPrescription[]
): RoutineStepPrescription[] {
  if (!Array.isArray(list) || list.length === 0) return fallbackList;
  const cleaned = list
    .filter(
      (item): item is RoutineStepPrescription =>
        Boolean(
          item &&
            typeof item.productId === 'string' &&
            VALID_PRODUCT_IDS.has(item.productId) &&
            typeof item.stepLabel === 'string' &&
            typeof item.instruction === 'string'
        )
    )
    .slice(0, 4);

  return cleaned.length > 0 ? cleaned : fallbackList;
}

export function buildLocalSkinAnalysisReport(input: SkinAnalystInput): SkinAnalystReport {
  const { skinType, concerns, sunExposure, climate, shavingFrequency, routineAdherence } = input;

  const has = (c: SkinAnalystInput['concerns'][number]) => concerns.includes(c);

  const isOilyOrCombo = skinType === 'oily' || skinType === 'combination';
  const isDryOrSensitive = skinType === 'dry' || skinType === 'sensitive';

  // Calculate realistic physiological baseline scores (1-10)
  let clarity = isOilyOrCombo ? 5.6 : isDryOrSensitive ? 6.4 : 7.0;
  let oilControl = skinType === 'oily' ? 4.4 : skinType === 'combination' ? 5.4 : 7.4;
  let hydrationBarrier =
    skinType === 'dry' ? 4.5 : skinType === 'sensitive' ? 4.8 : isOilyOrCombo ? 6.2 : 7.2;
  let texturePores = has('uneven-texture') || has('midday-shine') ? 5.2 : 6.7;
  let underEyeFreshness = has('puffy-eyes') ? 4.8 : 6.9;

  if (has('post-gym-breakouts')) clarity -= 0.7;
  if (has('midday-shine')) oilControl -= 0.6;
  if (has('razor-burn')) hydrationBarrier -= 0.7;
  if (shavingFrequency === 'daily') hydrationBarrier -= 0.4;
  if (climate === 'humid' && isOilyOrCombo) oilControl -= 0.4;
  if (climate === 'dry') hydrationBarrier -= 0.5;
  if (routineAdherence === 'consistent') {
    clarity += 0.5;
    hydrationBarrier += 0.5;
  }

  const scores: SkinDimensionScores = {
    clarity: clampScore(clarity),
    oilControl: clampScore(oilControl),
    hydrationBarrier: clampScore(hydrationBarrier),
    texturePores: clampScore(texturePores),
    underEyeFreshness: clampScore(underEyeFreshness)
  };

  const cleanserId = isDryOrSensitive || has('razor-burn') ? 'aegis-wash' : 'aegis-purify';
  const treatmentAmId = has('puffy-eyes')
    ? 'aegis-eye'
    : isDryOrSensitive || has('razor-burn')
      ? 'aegis-repair'
      : 'aegis-clear';
  const spfId = isDryOrSensitive ? 'aegis-shield-hydrate' : 'aegis-shield-matte';

  const amProtocol: RoutineStepPrescription[] = [
    {
      productId: cleanserId,
      stepLabel: '01 · CLEANSE (30s)',
      instruction:
        cleanserId === 'aegis-purify'
          ? 'Massage 1 pump with lukewarm water across forehead, nose, and jawline for 30 seconds.'
          : 'Lather 1 pump gently with cool-to-lukewarm water to preserve surface skin lipids.',
      reason:
        cleanserId === 'aegis-purify'
          ? '1.5% BHA + 1% Zinc PCA lifts oxidized overnight sebum without sulfate tightness.'
          : 'pH 5.5 Apple Amino Acids clear overnight film without triggering post-wash rebound dryness.'
    },
    {
      productId: treatmentAmId,
      stepLabel: '02 · TARGET (20s)',
      instruction:
        treatmentAmId === 'aegis-eye'
          ? 'Tap a half-grain drop of AEGIS EYE gently along the orbital bone using your ring finger.'
          : treatmentAmId === 'aegis-repair'
            ? 'Smooth 1 pump onto slightly damp skin to stabilize shaving friction and micro-fissures.'
            : 'Press 2–3 drops onto dry T-zone and cheeks; wait 20 seconds before sunscreen.',
      reason:
        treatmentAmId === 'aegis-eye'
          ? '2% Caffeine + Eyeseryl Peptides reduce pooled morning fluid and brighten orbital tone.'
          : treatmentAmId === 'aegis-repair'
            ? '3:1:1 Ceramides + Madecassoside cushion razor abrasion and prevent transepidermal water loss.'
            : '2% Salicylic Acid + 10% Niacinamide clears blackheads while moderating midday oil output.'
    },
    {
      productId: spfId,
      stepLabel: '03 · DEFEND (30s)',
      instruction:
        'Apply two finger-lengths evenly across face, neck, and stubble direction 15 minutes before sun exposure.',
      reason:
        spfId === 'aegis-shield-matte'
          ? 'Oil-Control Polymer Matrix locks in an Invisible Matte Finish with Zero White Cast in stubble.'
          : 'Broad-spectrum SPF 50+ PA++++ paired with Ceramides shields sensitized skin without chalky streaks.'
    }
  ];

  const pmTreatmentId = has('razor-burn')
    ? 'aegis-after'
    : isOilyOrCombo || has('midday-shine') || has('uneven-texture')
      ? 'aegis-clear'
      : 'aegis-recover';

  const pmProtocol: RoutineStepPrescription[] = [
    {
      productId: cleanserId,
      stepLabel: '01 · RESET WASH (30s)',
      instruction:
        'Dissolve UV filters, city particulate grime, and daytime oil with lukewarm water—never hot shower spray.',
      reason: 'Prevents daytime sunscreen and traffic grime from settling into follicles overnight.'
    },
    {
      productId: pmTreatmentId,
      stepLabel: '02 · OVERNIGHT TARGET (25s)',
      instruction:
        pmTreatmentId === 'aegis-after'
          ? 'Apply 1 pump along freshly trimmed jawline and neck before adding a light hydration layer.'
          : pmTreatmentId === 'aegis-clear'
            ? 'Apply 3 drops across congested zones on non-shave evenings to loosen trapped sebum plugs.'
            : 'Smooth a pea-sized layer over damp cheeks and neck to lock in nocturnal lipid repair.',
      reason:
        pmTreatmentId === 'aegis-after'
          ? '1% Bisabolol + 3% Panthenol visibly calms razor redness and ingrown bump discomfort.'
          : pmTreatmentId === 'aegis-clear'
            ? 'Targets nocturnal follicular turnover without thick comedogenic oils.'
            : 'Multi-Peptides + 3:1:1 Ceramides rebuild barrier density during overnight repair peaks.'
    },
    {
      productId: isDryOrSensitive ? 'aegis-recover' : 'aegis-hydra',
      stepLabel: '03 · BARRIER SEAL (15s)',
      instruction: 'Lock in treatment while skin remains slightly supple; zero SPF needed before sleep.',
      reason: 'Prevents overnight dehydration driven by bedroom air conditioning or ceiling fans.'
    }
  ];

  const postGymProtocol: RoutineStepPrescription[] = [
    {
      productId: has('post-gym-breakouts') ? 'aegis-purify' : 'aegis-wash',
      stepLabel: 'WITHIN 15 MIN POST-WORKOUT',
      instruction:
        'Rinse sweat and friction bacteria promptly in the locker room with lukewarm water; use a separate clean face towel.',
      reason:
        'Sweat salts evaporate quickly and trap gym-bench oils inside warm, dilated pores along forehead and jaw.'
    },
    {
      productId: 'aegis-hydra',
      stepLabel: 'LIGHTWEIGHT REHYDRATION',
      instruction: 'Press in 1 pump over damp skin; add SHIELD MATTE SPF 50 if commuting outdoors in daylight.',
      reason: 'Water-gel hydration calms post-cardio flushing without feeling heavy or sticky.'
    }
  ];

  const triggers: string[] = [];
  if (isOilyOrCombo || has('midday-shine')) {
    triggers.push(
      `Excess androgen-driven sebum in ${climate === 'humid' ? 'humid heat' : 'midday indoor cycles'} oxidizing along the T-zone`
    );
  }
  if (shavingFrequency === 'daily' || has('razor-burn')) {
    triggers.push('Frequent razor friction creating microscopic stratum corneum tears and barrier redness');
  }
  if (has('post-gym-breakouts')) {
    triggers.push('Delayed sweat clearance and damp gym towels trapping salt + bacteria inside dilated pores');
  }
  if (sunExposure !== 'indoors' || has('uv-matte')) {
    triggers.push('Cumulative UVA exposure darkening post-blemish marks and stressing surface collagen');
  }
  if (has('puffy-eyes')) {
    triggers.push('Overnight fluid pooling beneath thin periorbital skin amplified by screen fatigue');
  }
  if (triggers.length < 2) {
    triggers.push('Hot shower water and inconsistent night cleansing destabilizing surface acid mantle pH');
  }

  const timingTips: string[] = [
    'pH Buffering: Rinse for a full 20–30 seconds with lukewarm (~34°C) water so pH 5.0–5.5 cleansers do not leave residue.',
    'Post-Shave Spacing: Wait 6–8 hours after wet shaving before applying Salicylic Acid (BHA); use calming AEGIS REPAIR or AFTER right after rinsing blades.',
    '60-Second Damp Rule: Smooth hydration onto subtly damp skin immediately after patting dry to cut transepidermal water loss.',
    'Two-Finger UV Cadence: Apply SPF 50+ 15 minutes prior to sun exposure and pat—never aggressively rub—along stubble growth.'
  ];

  const matchedJournalSet = new Set<string>(['art-morning-routine-90-seconds']);
  if (has('midday-shine') || has('uneven-texture')) {
    matchedJournalSet.add('art-control-midday-shine-and-blackheads');
  }
  if (has('post-gym-breakouts')) {
    matchedJournalSet.add('art-post-workout-sweat-breakouts');
  }
  if (has('razor-burn') || shavingFrequency === 'daily') {
    matchedJournalSet.add('art-stop-razor-burn-and-neck-bumps');
  }
  if (has('puffy-eyes')) {
    matchedJournalSet.add('art-puffy-morning-eyes-dark-circles');
  }
  if (has('uv-matte') || sunExposure !== 'indoors') {
    matchedJournalSet.add('art-matte-sunscreen-no-white-cast');
  }

  const skinLabelMap: Record<SkinAnalystInput['skinType'], string> = {
    oily: 'Sebum-Active / Oily T-Zone',
    combination: 'Combination Sebum + Cheek Dehydration',
    normal: 'Balanced Male Architecture',
    dry: 'Lipid-Depleted / Tight Barrier',
    sensitive: 'Shave-Reactive / Sensitive Barrier'
  };

  return {
    headline: `Clinical Profile: ${skinLabelMap[skinType]}`,
    skinStateSummary:
      `Your diagnostic inputs point to ${skinLabelMap[skinType].toLowerCase()} operating under ${
        climate === 'humid' ? 'humid thermal stress' : climate === 'dry' ? 'dry/AC moisture draw' : 'temperate daily cycling'
      }. Prioritizing a 3-step physiological pH sequence with zero harsh sulfates or alcohol restores balance cleanly without heavy layering.`,
    keyTriggers: triggers.slice(0, 4),
    timelineExpectation:
      'Days 3–7: Noticeable drop in post-wash tightness and midday glare. Weeks 2–4: Calmer neck grain and clearer nasal/forehead pores. Weeks 4–6: Full 28-day barrier turnover and resilient texture.',
    scores,
    amProtocol,
    pmProtocol,
    postGymProtocol,
    timingTips,
    matchedJournalIds: Array.from(matchedJournalSet).slice(0, 4),
    generatedAt: new Date().toISOString()
  };
}

export function getSkinProfileContextSummary(): string | null {
  try {
    const reportRaw = sessionStorage.getItem(LAST_ANALYST_REPORT_KEY);
    if (!reportRaw) return null;
    const report = JSON.parse(reportRaw) as SkinAnalystReport;
    if (report?.headline && report?.scores) {
      return `Latest Skin Analyst: ${report.headline} (Clarity ${report.scores.clarity}/10, Oil Control ${report.scores.oilControl}/10, Barrier ${report.scores.hydrationBarrier}/10, Texture ${report.scores.texturePores}/10, Under-Eye ${report.scores.underEyeFreshness}/10).`;
    }
    return null;
  } catch {
    return null;
  }
}
