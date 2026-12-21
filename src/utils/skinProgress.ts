import {
  SkinAnalystInput,
  SkinAnalystReport,
  SkinDimensionScores,
  RoutineStepPrescription
} from '../types';
import { PRODUCTS } from '../data/products';
import { buildDeterministicSkinAnalystReport } from '../../api/_shared/localEngines';

export const LAST_ANALYST_REPORT_KEY = 'aegis_skin_analyst_last_report';
export const LAST_ANALYST_INPUT_KEY = 'aegis_skin_analyst_last_input';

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
  return buildDeterministicSkinAnalystReport(input);
}

export function loadSavedAnalystReport(): SkinAnalystReport | null {
  try {
    const raw = localStorage.getItem(LAST_ANALYST_REPORT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SkinAnalystReport;
    if (parsed?.headline && parsed?.scores && Array.isArray(parsed?.amProtocol)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function loadSavedAnalystInput(): SkinAnalystInput | null {
  try {
    const raw = localStorage.getItem(LAST_ANALYST_INPUT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SkinAnalystInput;
  } catch {
    return null;
  }
}

export function saveAnalystState(input: SkinAnalystInput, report: SkinAnalystReport): void {
  try {
    localStorage.setItem(LAST_ANALYST_INPUT_KEY, JSON.stringify(input));
    localStorage.setItem(LAST_ANALYST_REPORT_KEY, JSON.stringify(report));
  } catch {}
}

export function clearAnalystState(): void {
  try {
    localStorage.removeItem(LAST_ANALYST_INPUT_KEY);
    localStorage.removeItem(LAST_ANALYST_REPORT_KEY);
  } catch {}
}

export function getSkinProfileContextSummary(): string | null {
  try {
    const report = loadSavedAnalystReport();
    if (report?.headline && report?.scores) {
      return `Latest Skin Analysis: ${report.headline} (Clarity ${report.scores.clarity}/10, Oil Control ${report.scores.oilControl}/10, Barrier ${report.scores.hydrationBarrier}/10, Texture ${report.scores.texturePores}/10, Under-Eye ${report.scores.underEyeFreshness}/10).`;
    }
    return null;
  } catch {
    return null;
  }
}
