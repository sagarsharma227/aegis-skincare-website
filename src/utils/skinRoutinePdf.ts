import { PRODUCTS } from '../data/products';
import { SkinAnalystInput, SkinAnalystReport, RoutineStepPrescription } from '../types';
import { calculateCompositeScore } from './skinProgress';

const SKIN_TYPE_LABELS: Record<SkinAnalystInput['skinType'], string> = {
  oily: 'Oily / T-Zone Shine',
  combination: 'Combination (Dual-Zone)',
  normal: 'Normal',
  dry: 'Dry / Tight',
  sensitive: 'Sensitive / Razor-Prone'
};

export function buildShareableRoutineSummary(
  report: SkinAnalystReport,
  input: SkinAnalystInput
): string {

  const formatSteps = (label: string, steps: RoutineStepPrescription[]) => {
    const lines = steps.map((step, i) => {
      const product = PRODUCTS.find((p) => p.id === step.productId);
      const name = product ? `${product.name} (${product.formulaSpec})` : step.productId;
      return `  ${i + 1}. ${step.stepLabel}: ${name} — ${step.instruction}`;
    });
    return `${label}\n${lines.join('\n')}`;
  };

  const originUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/skin-analysis`
      : 'https://aegismen.vercel.app/skin-analysis';

  const snapshotScore =
    typeof report.snapshotScore === 'number'
      ? Math.round(report.snapshotScore)
      : Math.round((calculateCompositeScore(report.scores) / 10) * 100);

  return [
    `AEGIS MEN — Personalized Skin Routine`,
    `Profile: ${SKIN_TYPE_LABELS[input.skinType]} | Climate: ${input.climate} | Shave: ${input.shavingFrequency}`,
    `Skin Health Snapshot: ${snapshotScore} / 100 — ${report.headline}`,
    '',
    formatSteps('MORNING PROTOCOL (AM)', report.amProtocol),
    '',
    formatSteps('EVENING PROTOCOL (PM)', report.pmProtocol),
    '',
    `Generate or review your routine: ${originUrl}`
  ].join('\n');
}

export async function exportSkinRoutinePdf(
  report: SkinAnalystReport,
  input: SkinAnalystInput
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;
  let y = 0;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      doc.setFillColor(247, 245, 240);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      y = 16;
    }
  };

  // Page 1 warm-stone background
  doc.setFillColor(247, 245, 240);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top dark clinical header band
  doc.setFillColor(24, 26, 25);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(156, 175, 136);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('AEGIS MEN · SCIENCE x SIMPLICITY SKINCARE', marginX, 11.5);

  doc.setTextColor(247, 245, 240);
  doc.setFont('times', 'normal');
  doc.setFontSize(19);
  doc.text('Personalized Skin Analysis & Routine Sheet', marginX, 21.5);

  const generatedDate = new Date(report.generatedAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  doc.setTextColor(234, 229, 217);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `Profile: ${SKIN_TYPE_LABELS[input.skinType]}   |   Climate: ${input.climate.toUpperCase()}   |   Date: ${generatedDate}`,
    marginX,
    29
  );

  y = 43;

  // Profile Summary Card
  const summaryLines = doc.splitTextToSize(report.skinStateSummary, contentWidth - 10);
  const summaryBoxHeight = 20 + summaryLines.length * 4.5;
  doc.setFillColor(234, 229, 217);
  doc.setDrawColor(158, 151, 136);
  doc.rect(marginX, y, contentWidth, summaryBoxHeight, 'FD');

  const snapshotScore =
    typeof report.snapshotScore === 'number'
      ? Math.round(report.snapshotScore)
      : Math.round((calculateCompositeScore(report.scores) / 10) * 100);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(58, 74, 46);
  doc.text(`SKIN HEALTH SNAPSHOT: ${snapshotScore} / 100`, marginX + 5, y + 6.5);

  doc.setFont('times', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(11, 13, 12);
  doc.text(report.headline, marginX + 5, y + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(45, 51, 46);
  doc.text(summaryLines, marginX + 5, y + 19.5);

  y += summaryBoxHeight + 6;

  // Dimension Scorecard Row
  ensureSpace(28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(58, 74, 46);
  doc.text('AREA BREAKDOWN (FROM YOUR ANSWERS — NOT A MEDICAL SCORE)', marginX, y);
  y += 3.5;

  const dimensions: { label: string; score: number }[] = [
    { label: 'Clarity', score: report.scores.clarity },
    { label: 'Oil Control', score: report.scores.oilControl },
    { label: 'Barrier', score: report.scores.hydrationBarrier },
    { label: 'Pores', score: report.scores.texturePores },
    { label: 'Under-Eye', score: report.scores.underEyeFreshness }
  ];

  const colGap = 2.5;
  const colW = (contentWidth - colGap * 4) / 5;
  dimensions.forEach((dim, idx) => {
    const x = marginX + idx * (colW + colGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(158, 151, 136);
    doc.rect(x, y, colW, 15, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(45, 51, 46);
    doc.text(dim.label.toUpperCase(), x + 2.5, y + 5.5);

    doc.setFontSize(10.5);
    doc.setTextColor(58, 74, 46);
    doc.text(`${dim.score.toFixed(1)}/10`, x + 2.5, y + 11.5);
  });

  y += 22;

  // Helper to render AM / PM sections
  const renderSection = (sectionTitle: string, subtitle: string, steps: RoutineStepPrescription[]) => {
    ensureSpace(18);
    doc.setFillColor(58, 74, 46);
    doc.rect(marginX, y, contentWidth, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(247, 245, 240);
    doc.text(`${sectionTitle}  —  ${subtitle}`, marginX + 4, y + 5);
    y += 10;

    steps.forEach((step, idx) => {
      const product = PRODUCTS.find((p) => p.id === step.productId);
      const productTitle = product ? product.name : step.productId;
      const specText = product
        ? `${product.formulaSpec} · ${product.phLevel} · Rs. ${product.price.toLocaleString('en-IN')}`
        : '';
      const instructionLines = doc.splitTextToSize(`How to apply: ${step.instruction}`, contentWidth - 8);
      const reasonLines = doc.splitTextToSize(`Why it fits: ${step.reason}`, contentWidth - 8);
      const cardHeight = 14 + instructionLines.length * 4 + reasonLines.length * 3.8;

      ensureSpace(cardHeight + 3);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(158, 151, 136);
      doc.rect(marginX, y, contentWidth, cardHeight, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(58, 74, 46);
      doc.text(`${idx + 1}. ${step.stepLabel.toUpperCase()}`, marginX + 4, y + 5);

      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(11, 13, 12);
      doc.text(productTitle, marginX + 4, y + 10);

      if (specText) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(45, 51, 46);
        doc.text(specText, pageWidth - marginX - 4, y + 5.2, { align: 'right' });
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(18, 20, 19);
      doc.text(instructionLines, marginX + 4, y + 14.8);

      const reasonStartY = y + 15.2 + instructionLines.length * 4;
      doc.setFontSize(8);
      doc.setTextColor(58, 74, 46);
      doc.text(reasonLines, marginX + 4, reasonStartY);

      y += cardHeight + 3;
    });

    y += 3;
  };

  renderSection('MORNING PROTOCOL (AM)', 'Cleanse · Target · Matte UV Shield', report.amProtocol);
  renderSection('EVENING PROTOCOL (PM)', 'Reset Wash · Overnight Barrier Repair', report.pmProtocol);

  // Ingredient Safety Checks
  if (report.ingredientSafetyChecks && report.ingredientSafetyChecks.length > 0) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(58, 74, 46);
    doc.text('KEY INGREDIENTS & SAFETY CHECKS', marginX, y);
    y += 4;

    report.ingredientSafetyChecks.slice(0, 4).forEach((check) => {
      const checkLines = doc.splitTextToSize(`• ${check}`, contentWidth - 6);
      ensureSpace(checkLines.length * 4.2 + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(18, 20, 19);
      doc.text(checkLines, marginX + 2, y);
      y += checkLines.length * 4.2 + 1.5;
    });
    y += 2;
  }

  // What to Expect Timeline
  if (report.twoWeekExpectation || report.longTermExpectation) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(58, 74, 46);
    doc.text('WHAT TO EXPECT', marginX, y);
    y += 4;
    if (report.twoWeekExpectation) {
      const lines = doc.splitTextToSize(`Weeks 1–2: ${report.twoWeekExpectation}`, contentWidth - 4);
      ensureSpace(lines.length * 4.2 + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(18, 20, 19);
      doc.text(lines, marginX + 2, y);
      y += lines.length * 4.2 + 1.5;
    }
    if (report.longTermExpectation) {
      const lines = doc.splitTextToSize(`Weeks 4–8: ${report.longTermExpectation}`, contentWidth - 4);
      ensureSpace(lines.length * 4.2 + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(18, 20, 19);
      doc.text(lines, marginX + 2, y);
      y += lines.length * 4.2 + 2;
    }
  }

  // Everyday Application Tips
  if (report.timingTips.length > 0) {
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(58, 74, 46);
    doc.text('SIMPLE DAILY TIPS', marginX, y);
    y += 4;

    report.timingTips.slice(0, 4).forEach((tip) => {
      const tipLines = doc.splitTextToSize(`• ${tip}`, contentWidth - 6);
      ensureSpace(tipLines.length * 4.2 + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(18, 20, 19);
      doc.text(tipLines, marginX + 2, y);
      y += tipLines.length * 4.2 + 1.5;
    });
  }

  // Footer Notice
  ensureSpace(14);
  y += 2;
  doc.setDrawColor(158, 151, 136);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(45, 51, 46);
  const disclaimer = doc.splitTextToSize(
    'Cosmetic skincare guidance — not medical advice or diagnosis. https://aegismen.vercel.app/skin-analysis',
    contentWidth
  );
  doc.text(disclaimer, marginX, y);

  doc.save('aegis-skin-routine-summary.pdf');
}
