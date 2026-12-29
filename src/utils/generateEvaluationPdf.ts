import { jsPDF } from 'jspdf';

export type MasteryLevel =
  | 'Non maîtrisé'
  | 'Insuffisamment maîtrisé'
  | 'Correctement maîtrisé'
  | 'Totalement maîtrisé';

export interface PdfCriterionDetail {
  label: string; // "Q1", "Q2", ...
  title: string;
  ok: boolean;
  studentAnswer: string;
  expectedAnswer: string;
  explanation: string;
}

export interface PdfStepDetail {
  stepNumber: number;
  title: string;
  competencyLabel: string;
  contextLine: string;
  score: number;
  mastery: MasteryLevel;
  criteria: PdfCriterionDetail[];
  dataRows?: { col1: string; col2: string; col3: string; col4?: string }[];
  dataHeaders?: string[];
}

export interface EvaluationPdfPayload {
  nom: string;
  prenom: string;
  classe: string;
  dateLabel: string;
  score20: number;
  appreciation: string;
  steps: PdfStepDetail[];
}

/**
 * Normalizes Unicode punctuation and narrow non-breaking spaces produced by
 * French Intl.NumberFormat so built-in jsPDF Helvetica renders cleanly.
 */
function pdfSafe(raw: string): string {
  return raw
    .replace(/[\u00A0\u202F\u2009]/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/[«»“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/·/g, '-')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/÷/g, '/')
    .replace(/×/g, 'x')
    .replace(/→/g, '->')
    .replace(/€/g, 'EUR')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .replace(/…/g, '...')
    .replace(/°/g, 'deg')
    .replace(/²/g, '2');
}

function masteryColors(level: MasteryLevel): {
  bg: [number, number, number];
  fg: [number, number, number];
  border: [number, number, number];
} {
  switch (level) {
    case 'Totalement maîtrisé':
      return { bg: [21, 128, 61], fg: [255, 255, 255], border: [21, 128, 61] };
    case 'Correctement maîtrisé':
      return { bg: [236, 253, 245], fg: [6, 95, 70], border: [110, 231, 183] };
    case 'Insuffisamment maîtrisé':
      return { bg: [255, 251, 235], fg: [146, 64, 14], border: [252, 211, 77] };
    default:
      return { bg: [255, 241, 242], fg: [159, 18, 57], border: [253, 164, 175] };
  }
}

export function downloadEvaluationPdf(payload: EvaluationPdfPayload): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  let y = 14;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 14) {
      doc.addPage();
      y = 14;
    }
  };

  // Header banner
  doc.setFillColor(67, 56, 202); // indigo-700
  doc.roundedRect(margin, y, contentW, 24, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(pdfSafe('Bilan de compétences - Rendement et rentabilité du linéaire'), margin + 6, y + 9.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    pdfSafe(`${payload.prenom} ${payload.nom} (${payload.classe}) - ${payload.dateLabel}`),
    margin + 6,
    y + 17.5
  );
  y += 30;

  // Score box + appreciation
  const scoreColor: [number, number, number] =
    payload.score20 >= 15 ? [21, 128, 61] : payload.score20 >= 10 ? [67, 56, 202] : [190, 18, 60];
  doc.setDrawColor(...scoreColor);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, 42, 18, 2.5, 2.5, 'S');
  doc.setTextColor(...scoreColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`${payload.score20} / 20`, margin + 21, y + 11.5, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(pdfSafe('Note indicative de profil'), margin + 48, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const noteLines = doc.splitTextToSize(
    pdfSafe(
      `Cette note est donnée uniquement à titre indicatif de profil : dans une évaluation par compétences, le niveau de maîtrise ci-dessous fait foi. ${payload.appreciation}`
    ),
    contentW - 50
  );
  doc.text(noteLines, margin + 48, y + 11);
  y += 25;

  // Competency matrix table
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(pdfSafe('Évaluation par compétences'), margin, y);
  y += 4;

  // Table header
  const colLabelW = contentW - 4 * 12 - 42;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, contentW, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(pdfSafe("L'élève est capable de :"), margin + 3, y + 5.5);
  ['Q1', 'Q2', 'Q3', 'Q4'].forEach((q, idx) => {
    doc.text(q, margin + colLabelW + idx * 12 + 6, y + 5.5, { align: 'center' });
  });
  doc.text(pdfSafe('Niveau de maîtrise'), margin + colLabelW + 48 + 21, y + 5.5, {
    align: 'center',
  });
  y += 8;

  payload.steps.forEach((step) => {
    ensureSpace(12);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.rect(margin, y, contentW, 11, 'S');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const labelText = pdfSafe(`Étape ${step.stepNumber} - ${step.competencyLabel}`);
    const truncated = doc.splitTextToSize(labelText, colLabelW - 4)[0] ?? labelText;
    doc.text(truncated, margin + 3, y + 6.8);

    step.criteria.forEach((c, idx) => {
      const cx = margin + colLabelW + idx * 12 + 6;
      if (c.ok) {
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(52, 211, 153);
        doc.roundedRect(cx - 3.5, y + 2.5, 7, 6, 1, 1, 'FD');
        doc.setTextColor(5, 150, 105);
        doc.setFont('helvetica', 'bold');
        doc.text('OK', cx, y + 6.7, { align: 'center' });
      } else {
        doc.setFillColor(255, 241, 242);
        doc.setDrawColor(251, 113, 133);
        doc.roundedRect(cx - 3.5, y + 2.5, 7, 6, 1, 1, 'FD');
        doc.setTextColor(225, 29, 72);
        doc.setFont('helvetica', 'bold');
        doc.text('X', cx, y + 6.7, { align: 'center' });
      }
    });

    const mc = masteryColors(step.mastery);
    doc.setFillColor(...mc.bg);
    doc.setDrawColor(...mc.border);
    doc.roundedRect(margin + colLabelW + 50, y + 2.2, 38, 6.6, 1.5, 1.5, 'FD');
    doc.setTextColor(...mc.fg);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.text(pdfSafe(step.mastery), margin + colLabelW + 69, y + 6.5, { align: 'center' });
    y += 11;
  });

  y += 9;
  ensureSpace(14);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(pdfSafe('Corrigé détaillé des 5 étapes'), margin, y);
  y += 5;

  payload.steps.forEach((step) => {
    ensureSpace(28);
    // Dark step header
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin, y, contentW, 11, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(pdfSafe(`Étape ${step.stepNumber} - ${step.title}`), margin + 4, y + 6.8);
    doc.setFontSize(8.5);
    doc.text(`${step.score} / 4`, margin + contentW - 4, y + 6.8, { align: 'right' });
    y += 13;

    if (step.contextLine) {
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      const ctxLines = doc.splitTextToSize(pdfSafe(step.contextLine), contentW - 2);
      ensureSpace(ctxLines.length * 4 + 2);
      doc.text(ctxLines, margin + 1, y + 3);
      y += ctxLines.length * 4 + 2;
    }

    if (step.dataHeaders && step.dataRows && step.dataRows.length > 0) {
      const colCount = step.dataHeaders.length;
      const colW = contentW / colCount;
      ensureSpace(7 + step.dataRows.length * 6);
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, contentW, 6.2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(30, 41, 59);
      step.dataHeaders.forEach((h, i) => {
        doc.text(pdfSafe(h), margin + i * colW + 2, y + 4.3);
      });
      y += 6.2;

      doc.setFont('helvetica', 'normal');
      step.dataRows.forEach((row) => {
        doc.rect(margin, y, contentW, 5.8, 'S');
        const cells = [row.col1, row.col2, row.col3, ...(row.col4 ? [row.col4] : [])];
        cells.forEach((val, i) => {
          doc.text(pdfSafe(val), margin + i * colW + 2, y + 4.1);
        });
        y += 5.8;
      });
      y += 3;
    }

    step.criteria.forEach((c) => {
      const expLines = doc.splitTextToSize(pdfSafe(c.explanation), contentW - 8);
      const cardH = 14 + expLines.length * 3.8;
      ensureSpace(cardH + 3);
      if (c.ok) {
        doc.setFillColor(240, 253, 244);
        doc.setDrawColor(134, 239, 172);
      } else {
        doc.setFillColor(255, 241, 242);
        doc.setDrawColor(253, 164, 175);
      }
      doc.roundedRect(margin, y, contentW, cardH, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      doc.text(pdfSafe(`${c.label}. ${c.title}`), margin + 3.5, y + 5);

      doc.setTextColor(c.ok ? 21 : 190, c.ok ? 128 : 18, c.ok ? 61 : 60);
      doc.text(
        pdfSafe(c.ok ? 'Correct (+1 pt)' : 'Incorrect (0 pt)'),
        margin + contentW - 3.5,
        y + 5,
        { align: 'right' }
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(51, 65, 85);
      doc.text(
        pdfSafe(`Votre réponse : ${c.studentAnswer || '(non renseigné)'}  |  Attendu : ${c.expectedAnswer}`),
        margin + 3.5,
        y + 9.8
      );
      doc.text(expLines, margin + 3.5, y + 14);
      y += cardH + 2.5;
    });

    y += 4;
  });

  const safeSlug = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();

  const fileName = `evaluation-lineaire-${safeSlug(payload.nom || 'eleve')}-${safeSlug(
    payload.prenom || 'copie'
  )}.pdf`;
  doc.save(fileName);
}
