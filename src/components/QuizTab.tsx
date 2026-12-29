import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  calcRendement,
  calcRentabilite,
  checkNumericAnswer,
  formatEuro,
  formatLinear,
  formatNumber,
} from '../utils/formatAndMath';
import {
  downloadEvaluationPdf,
  MasteryLevel,
  PdfStepDetail,
} from '../utils/generateEvaluationPdf';

export interface QuizResultSummary {
  score20: number;
  correctCount: number;
  total: number;
  dateIso: string;
}

interface QuizTabProps {
  bestScore20: number | null;
  history: QuizResultSummary[];
  onFinishQuiz: (result: QuizResultSummary) => void;
}

type EvalPhase = 'intro' | 'running' | 'results';
type ShelfDecision = 'augmenter' | 'maintenir' | 'reduire';

interface EvalProduct {
  id: string;
  name: string;
  ca: number;
  marge: number;
  lineaire: number;
  rdt: number;
  rtb: number;
}

interface EvalRayon {
  familyName: string;
  products: EvalProduct[];
  avgRdt: number;
  avgRtb: number;
}

interface EvalDataset {
  step2Rayon: EvalRayon;
  step3Rayon: EvalRayon;
  step4Rayon: EvalRayon;
  step5Rayon: EvalRayon;
  step4ExtremeMode: 'below_both' | 'above_both';
  step4ExtremeId: string;
  step4ExtremeLabel: string;
}

const CLASSE_OPTIONS = [
  '1ère Bac Professionnel MCV (Métiers du Commerce et de la Vente)',
  '2nde Bac Professionnel MCV (Métiers du Commerce et de la Vente)',
  'Terminale Bac Professionnel MCV (Métiers du Commerce et de la Vente)',
  'BTS MCO (Management Commercial Opérationnel)',
  'CAP Équipier Polyvalent du Commerce',
];

const EVAL_FAMILIES: { familyName: string; items: string[] }[] = [
  {
    familyName: 'Boissons fraîches',
    items: ['Eau minérale plate 1,5 L', 'Pur jus d’orange 1 L', 'Soda cola classique'],
  },
  {
    familyName: 'Épicerie sucrée',
    items: ['Tablettes chocolat noir', 'Biscuits sablés pur beurre', 'Céréales croustillantes'],
  },
  {
    familyName: 'Conserves de légumes',
    items: ['Haricots verts extra-fins', 'Maïs doux en grains', 'Carottes en rondelles'],
  },
  {
    familyName: 'Hygiène & soin',
    items: ['Shampoing doux familial', 'Gel douche amande douce', 'Dentifrice blancheur'],
  },
  {
    familyName: 'Produits laitiers',
    items: ['Yaourts nature brassés', 'Fromage blanc lissé 1 kg', 'Crèmes dessert chocolat'],
  },
  {
    familyName: 'Entretien maison',
    items: ['Lessive liquide couleurs', 'Liquide vaisselle citron', 'Spray vitres sans traces'],
  },
];

const LINEAR_POOL = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5];
const round2 = (n: number) => Math.round(n * 100) / 100;

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function buildRandomRayon(familyIndex: number, guaranteeClearExtreme = false): EvalRayon {
  const family = EVAL_FAMILIES[familyIndex % EVAL_FAMILIES.length];
  const linears = shuffle(LINEAR_POOL).slice(0, 3);
  const usedRdt = new Set<number>();
  const usedRtb = new Set<number>();

  let products: EvalProduct[] = [];
  for (let outer = 0; outer < 15; outer++) {
    usedRdt.clear();
    usedRtb.clear();
    products = family.items.map((name, idx) => {
      const lineaire = linears[idx];
      let ca = 0;
      let marge = 0;
      let rdt = 0;
      let rtb = 0;
      for (let attempt = 0; attempt < 25; attempt++) {
        const rdtTarget = (Math.floor(Math.random() * 18) + 8) * 100;
        const rtbRate = 0.15 + Math.random() * 0.36;
        ca = Math.round((rdtTarget * lineaire) / 10) * 10;
        marge = Math.max(60, Math.round((ca * rtbRate) / 10) * 10);
        rdt = round2(calcRendement(ca, lineaire));
        rtb = round2(calcRentabilite(marge, lineaire));
        if (!usedRdt.has(Math.round(rdt)) && !usedRtb.has(Math.round(rtb))) break;
      }
      usedRdt.add(Math.round(rdt));
      usedRtb.add(Math.round(rtb));
      return {
        id: `p-${idx}`,
        name,
        ca,
        marge,
        lineaire,
        rdt,
        rtb,
      };
    });

    const avgRdt = round2(products.reduce((s, p) => s + p.rdt, 0) / 3);
    const avgRtb = round2(products.reduce((s, p) => s + p.rtb, 0) / 3);
    const belowBoth = products.filter((p) => p.rdt < avgRdt && p.rtb < avgRtb);
    const aboveBoth = products.filter((p) => p.rdt >= avgRdt && p.rtb >= avgRtb);
    if (!guaranteeClearExtreme || belowBoth.length === 1 || aboveBoth.length === 1) {
      return { familyName: family.familyName, products, avgRdt, avgRtb };
    }
  }

  const avgRdt = round2(products.reduce((s, p) => s + p.rdt, 0) / 3);
  const avgRtb = round2(products.reduce((s, p) => s + p.rtb, 0) / 3);
  return { familyName: family.familyName, products, avgRdt, avgRtb };
}

function generateEvaluationDataset(seed: number): EvalDataset {
  const step2Rayon = buildRandomRayon(seed);
  const step3Rayon = buildRandomRayon(seed + 1);
  const step4Rayon = buildRandomRayon(seed + 2, true);
  const step5Rayon = buildRandomRayon(seed + 3);

  const belowBoth = step4Rayon.products.filter(
    (p) => p.rdt < step4Rayon.avgRdt && p.rtb < step4Rayon.avgRtb
  );
  const aboveBoth = step4Rayon.products.filter(
    (p) => p.rdt >= step4Rayon.avgRdt && p.rtb >= step4Rayon.avgRtb
  );

  let step4ExtremeMode: 'below_both' | 'above_both' = 'below_both';
  let step4ExtremeProduct = step4Rayon.products[0];
  let step4ExtremeLabel =
    'Quel produit se situe sous les deux moyennes (rendement ET rentabilité) ?';

  if (belowBoth.length === 1) {
    step4ExtremeMode = 'below_both';
    step4ExtremeProduct = belowBoth[0];
    step4ExtremeLabel =
      'Quel produit se situe sous les deux moyennes (rendement ET rentabilité) ?';
  } else if (aboveBoth.length === 1) {
    step4ExtremeMode = 'above_both';
    step4ExtremeProduct = aboveBoth[0];
    step4ExtremeLabel =
      'Quel produit se situe au-dessus des deux moyennes (rendement ET rentabilité) ?';
  } else {
    // Fallback strictly pointing to the worst rentabilité if random fell in rare edge case
    step4ExtremeMode = 'below_both';
    step4ExtremeProduct = [...step4Rayon.products].sort((a, b) => a.rtb - b.rtb)[0];
    step4ExtremeLabel =
      'Quel produit cumule le plus faible rendement ou la plus faible rentabilité ?';
  }

  return {
    step2Rayon,
    step3Rayon,
    step4Rayon,
    step5Rayon,
    step4ExtremeMode,
    step4ExtremeId: step4ExtremeProduct.id,
    step4ExtremeLabel,
  };
}

function getMasteryLevel(score: number): MasteryLevel {
  if (score === 4) return 'Totalement maîtrisé';
  if (score === 3) return 'Correctement maîtrisé';
  if (score === 2) return 'Insuffisamment maîtrisé';
  return 'Non maîtrisé';
}

function getMasteryBadgeClass(level: MasteryLevel): string {
  switch (level) {
    case 'Totalement maîtrisé':
      return 'bg-emerald-700 text-white border-emerald-700';
    case 'Correctement maîtrisé':
      return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    case 'Insuffisamment maîtrisé':
      return 'bg-amber-50 text-amber-800 border-amber-300';
    default:
      return 'bg-rose-50 text-rose-700 border-rose-200';
  }
}

function decisionForProduct(p: EvalProduct, avgRdt: number, avgRtb: number): ShelfDecision {
  if (p.rdt >= avgRdt && p.rtb >= avgRtb) return 'augmenter';
  if (p.rdt < avgRdt && p.rtb < avgRtb) return 'reduire';
  return 'maintenir';
}

const DECISION_LABELS: Record<ShelfDecision, string> = {
  augmenter: 'Envisager d’augmenter',
  maintenir: 'Maintenir / ajuster',
  reduire: 'Envisager de réduire',
};

const STEP1_QUESTIONS = [
  {
    id: 's1q1',
    title: 'Quelle est la bonne formule pour calculer le rendement d’un produit (ou du rayon) ?',
    options: [
      'CA HT ÷ Linéaire développé',
      'Marge brute HT ÷ Linéaire développé',
      'CA HT × Linéaire développé',
      'Linéaire développé ÷ CA HT',
    ],
    correctIndex: 0,
    explanation:
      'Rendement = CA HT ÷ Linéaire développé (en € / mld). Il mesure les ventes en euros par mètre linéaire développé.',
  },
  {
    id: 's1q2',
    title: 'Quelle est la bonne formule pour calculer la rentabilité d’un produit (ou du rayon) ?',
    options: [
      'CA HT ÷ Linéaire développé',
      'Marge brute HT ÷ Linéaire développé',
      'Marge brute HT × Linéaire développé',
      'Linéaire développé ÷ Marge brute HT',
    ],
    correctIndex: 1,
    explanation:
      'Rentabilité = Marge brute HT ÷ Linéaire développé (en € / mld). Elle mesure la marge rapportée par mètre linéaire développé.',
  },
  {
    id: 's1q3',
    title: 'Quel est l’intérêt de calculer le rendement et la rentabilité d’un linéaire ?',
    options: [
      'Connaître le nombre exact de clients entrés dans le magasin',
      'Repérer les produits qui génèrent le plus de ventes et de marge par rapport à la place qu’ils occupent',
      'Calculer uniquement le salaire des employés de rayon',
      'Fixer automatiquement le loyer du point de vente',
    ],
    correctIndex: 1,
    explanation:
      'Ces deux indicateurs permettent de comparer objectivement les produits entre eux par rapport à la place occupée en rayon.',
  },
  {
    id: 's1q4',
    title: 'Que signifie l’unité « € / mld » utilisée dans le cours ?',
    options: [
      'Euros par mètre carré de magasin',
      'Euros par mètre linéaire développé',
      'Euros par million de produits livrés',
      'Euros par mois de livraison',
    ],
    correctIndex: 1,
    explanation:
      'mld signifie « mètre linéaire développé ». On exprime donc le rendement et la rentabilité en € / mld.',
  },
];

export function QuizTab({ bestScore20, history, onFinishQuiz }: QuizTabProps) {
  const [phase, setPhase] = useState<EvalPhase>('intro');
  const [currentStep, setCurrentStep] = useState(1); // 1..5
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000));

  // Student identity
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [classe, setClasse] = useState(CLASSE_OPTIONS[0]);
  const [dateLabel, setDateLabel] = useState('');

  // Answers state across the 5 steps
  const [s1Answers, setS1Answers] = useState<Record<string, number>>({});
  const [s2Inputs, setS2Inputs] = useState<Record<string, string>>({});
  const [s3Inputs, setS3Inputs] = useState<Record<string, string>>({});
  const [s4Answers, setS4Answers] = useState<Record<string, string>>({});
  const [s5Decisions, setS5Decisions] = useState<Record<string, ShelfDecision>>({});
  const [s5GlobalReco, setS5GlobalReco] = useState<string>('');

  const dataset = useMemo(() => generateEvaluationDataset(seed), [seed]);

  const canStart = nom.trim().length > 0 && prenom.trim().length > 0;

  const startEvaluation = () => {
    if (!canStart) return;
    setDateLabel(
      new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    );
    setPhase('running');
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForNewEvaluation = () => {
    setSeed((s) => s + 1);
    setS1Answers({});
    setS2Inputs({});
    setS3Inputs({});
    setS4Answers({});
    setS5Decisions({});
    setS5GlobalReco('');
    setCurrentStep(1);
    setPhase('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compute full detailed evaluation results (used both on results screen & PDF)
  const evaluationDetails = useMemo((): PdfStepDetail[] => {
    // Étape 1 : Formules et unités
    const s1Criteria = STEP1_QUESTIONS.map((q, idx) => {
      const picked = s1Answers[q.id];
      const ok = picked === q.correctIndex;
      return {
        label: `Q${idx + 1}`,
        title: q.title,
        ok,
        studentAnswer: picked !== undefined ? q.options[picked] : '(non renseigné)',
        expectedAnswer: q.options[q.correctIndex],
        explanation: q.explanation,
      };
    });
    const s1Score = s1Criteria.filter((c) => c.ok).length;

    // Étape 2 : Calculer le rendement (€ / mld)
    const r2 = dataset.step2Rayon;
    const s2Criteria = [
      ...r2.products.map((p, idx) => {
        const raw = s2Inputs[p.id] ?? '';
        const st = checkNumericAnswer(raw, p.rdt);
        const ok = st === 'exact' || st === 'rounded';
        return {
          label: `Q${idx + 1}`,
          title: `Rendement de « ${p.name} »`,
          ok,
          studentAnswer: raw ? `${raw} € / mld` : '(non renseigné)',
          expectedAnswer: `${formatNumber(p.rdt)} € / mld`,
          explanation: `${formatEuro(p.ca, 0)} ÷ ${formatLinear(p.lineaire)} mld = ${formatNumber(p.rdt)} € / mld.`,
        };
      }),
      (() => {
        const raw = s2Inputs['avg'] ?? '';
        const st = checkNumericAnswer(raw, r2.avgRdt);
        const ok = st === 'exact' || st === 'rounded';
        return {
          label: 'Q4',
          title: 'Moyenne simple du rendement du rayon',
          ok,
          studentAnswer: raw ? `${raw} € / mld` : '(non renseigné)',
          expectedAnswer: `${formatNumber(r2.avgRdt)} € / mld`,
          explanation: `(${r2.products.map((p) => formatNumber(p.rdt)).join(' + ')}) ÷ 3 = ${formatNumber(r2.avgRdt)} € / mld.`,
        };
      })(),
    ];
    const s2Score = s2Criteria.filter((c) => c.ok).length;

    // Étape 3 : Calculer la rentabilité (€ / mld)
    const r3 = dataset.step3Rayon;
    const s3Criteria = [
      ...r3.products.map((p, idx) => {
        const raw = s3Inputs[p.id] ?? '';
        const st = checkNumericAnswer(raw, p.rtb);
        const ok = st === 'exact' || st === 'rounded';
        return {
          label: `Q${idx + 1}`,
          title: `Rentabilité de « ${p.name} »`,
          ok,
          studentAnswer: raw ? `${raw} € / mld` : '(non renseigné)',
          expectedAnswer: `${formatNumber(p.rtb)} € / mld`,
          explanation: `${formatEuro(p.marge, 0)} ÷ ${formatLinear(p.lineaire)} mld = ${formatNumber(p.rtb)} € / mld.`,
        };
      }),
      (() => {
        const raw = s3Inputs['avg'] ?? '';
        const st = checkNumericAnswer(raw, r3.avgRtb);
        const ok = st === 'exact' || st === 'rounded';
        return {
          label: 'Q4',
          title: 'Moyenne simple de la rentabilité du rayon',
          ok,
          studentAnswer: raw ? `${raw} € / mld` : '(non renseigné)',
          expectedAnswer: `${formatNumber(r3.avgRtb)} € / mld`,
          explanation: `(${r3.products.map((p) => formatNumber(p.rtb)).join(' + ')}) ÷ 3 = ${formatNumber(r3.avgRtb)} € / mld.`,
        };
      })(),
    ];
    const s3Score = s3Criteria.filter((c) => c.ok).length;

    // Étape 4 : Comparer aux moyennes
    const r4 = dataset.step4Rayon;
    const bestRdt4 = [...r4.products].sort((a, b) => b.rdt - a.rdt)[0];
    const bestRtb4 = [...r4.products].sort((a, b) => b.rtb - a.rtb)[0];
    const worstRtb4 = [...r4.products].sort((a, b) => a.rtb - b.rtb)[0];
    const extreme4 = r4.products.find((p) => p.id === dataset.step4ExtremeId) ?? worstRtb4;
    const findName = (r: EvalRayon, id?: string) =>
      r.products.find((p) => p.id === id)?.name ?? '(non renseigné)';

    const s4Criteria = [
      {
        label: 'Q1',
        title: 'Quel produit obtient le meilleur rendement (€ / mld) ?',
        ok: s4Answers['q1'] === bestRdt4.id,
        studentAnswer: findName(r4, s4Answers['q1']),
        expectedAnswer: bestRdt4.name,
        explanation: `${bestRdt4.name} affiche ${formatNumber(bestRdt4.rdt)} € / mld, le plus élevé des 3 produits.`,
      },
      {
        label: 'Q2',
        title: 'Quel produit obtient la meilleure rentabilité (€ / mld) ?',
        ok: s4Answers['q2'] === bestRtb4.id,
        studentAnswer: findName(r4, s4Answers['q2']),
        expectedAnswer: bestRtb4.name,
        explanation: `${bestRtb4.name} affiche ${formatNumber(bestRtb4.rtb)} € / mld, la meilleure rentabilité du rayon.`,
      },
      {
        label: 'Q3',
        title: 'Quel produit affiche la plus faible rentabilité (€ / mld) ?',
        ok: s4Answers['q3'] === worstRtb4.id,
        studentAnswer: findName(r4, s4Answers['q3']),
        expectedAnswer: worstRtb4.name,
        explanation: `${worstRtb4.name} affiche ${formatNumber(worstRtb4.rtb)} € / mld, soit la rentabilité la plus basse.`,
      },
      {
        label: 'Q4',
        title: dataset.step4ExtremeLabel,
        ok: s4Answers['q4'] === extreme4.id,
        studentAnswer: findName(r4, s4Answers['q4']),
        expectedAnswer: extreme4.name,
        explanation:
          dataset.step4ExtremeMode === 'above_both'
            ? `${extreme4.name} est au-dessus des deux moyennes (${formatNumber(extreme4.rdt)} ≥ ${formatNumber(r4.avgRdt)} et ${formatNumber(extreme4.rtb)} ≥ ${formatNumber(r4.avgRtb)} € / mld).`
            : `${extreme4.name} affiche ${formatNumber(extreme4.rdt)} € / mld (moy. ${formatNumber(r4.avgRdt)}) et ${formatNumber(extreme4.rtb)} € / mld (moy. ${formatNumber(r4.avgRtb)}).`,
      },
    ];
    const s4Score = s4Criteria.filter((c) => c.ok).length;

    // Étape 5 : Décisions commerciales & préconisation
    const r5 = dataset.step5Rayon;
    const bestRtb5 = [...r5.products].sort((a, b) => b.rtb - a.rtb)[0];
    const worstRtb5 = [...r5.products].sort((a, b) => a.rtb - b.rtb)[0];
    const globalOptions = [
      {
        id: 'opt-a',
        label: `Supprimer immédiatement « ${worstRtb5.name} » et donner tout son linéaire à « ${bestRtb5.name} ».`,
      },
      {
        id: 'opt-b',
        label: `Envisager de donner plus de linéaire à « ${bestRtb5.name} » et de réduire légèrement celui de « ${worstRtb5.name} », en évitant les ruptures, en ajustant les commandes et en vérifiant les résultats après changement.`,
      },
      {
        id: 'opt-c',
        label: 'Diviser le linéaire développé de tous les produits par deux pour augmenter artificiellement les chiffres.',
      },
    ];

    const s5Criteria = [
      ...r5.products.map((p, idx) => {
        const expected = decisionForProduct(p, r5.avgRdt, r5.avgRtb);
        const picked = s5Decisions[p.id];
        const ok = picked === expected;
        const rdtCmp = p.rdt >= r5.avgRdt ? '≥' : '<';
        const rtbCmp = p.rtb >= r5.avgRtb ? '≥' : '<';
        return {
          label: `Q${idx + 1}`,
          title: `Décision pour « ${p.name} »`,
          ok,
          studentAnswer: picked ? DECISION_LABELS[picked] : '(non renseigné)',
          expectedAnswer: DECISION_LABELS[expected],
          explanation: `Rendement ${formatNumber(p.rdt)} ${rdtCmp} ${formatNumber(r5.avgRdt)} € / mld et rentabilité ${formatNumber(p.rtb)} ${rtbCmp} ${formatNumber(r5.avgRtb)} € / mld.`,
        };
      }),
      {
        label: 'Q4',
        title: 'Préconisation commerciale globale',
        ok: s5GlobalReco === 'opt-b',
        studentAnswer:
          globalOptions.find((o) => o.id === s5GlobalReco)?.label ?? '(non renseigné)',
        expectedAnswer: globalOptions[1].label,
        explanation:
          'Une préconisation Bac Pro MCV reste nuancée : éviter les ruptures, ajuster les commandes selon les ventes et stocks, puis vérifier les résultats après changement.',
      },
    ];
    const s5Score = s5Criteria.filter((c) => c.ok).length;

    return [
      {
        stepNumber: 1,
        title: 'Formules et théories du cours',
        competencyLabel: 'Maîtriser les formules et les théories du cours',
        contextLine: 'Questions sur les formules de rendement, de rentabilité, leur intérêt et l’unité € / mld.',
        score: s1Score,
        mastery: getMasteryLevel(s1Score),
        criteria: s1Criteria,
      },
      {
        stepNumber: 2,
        title: `${r2.familyName} — Calcul du rendement`,
        competencyLabel: 'Calculer le rendement (€ / mld) et sa moyenne',
        contextLine: `Rayon : ${r2.familyName} · Linéaire développé en mld`,
        score: s2Score,
        mastery: getMasteryLevel(s2Score),
        dataHeaders: ['Produit', 'CA HT', 'Linéaire (mld*)', 'Rendement'],
        dataRows: r2.products.map((p) => ({
          col1: p.name,
          col2: formatEuro(p.ca, 0),
          col3: `${formatLinear(p.lineaire)} mld`,
          col4: `${formatNumber(p.rdt)} € / mld`,
        })),
        criteria: s2Criteria,
      },
      {
        stepNumber: 3,
        title: `${r3.familyName} — Calcul de la rentabilité`,
        competencyLabel: 'Calculer la rentabilité (€ / mld) et sa moyenne',
        contextLine: `Rayon : ${r3.familyName} · Linéaire développé en mld`,
        score: s3Score,
        mastery: getMasteryLevel(s3Score),
        dataHeaders: ['Produit', 'Marge brute HT', 'Linéaire (mld*)', 'Rentabilité'],
        dataRows: r3.products.map((p) => ({
          col1: p.name,
          col2: formatEuro(p.marge, 0),
          col3: `${formatLinear(p.lineaire)} mld`,
          col4: `${formatNumber(p.rtb)} € / mld`,
        })),
        criteria: s3Criteria,
      },
      {
        stepNumber: 4,
        title: `${r4.familyName} — Comparaison aux moyennes`,
        competencyLabel: 'Comparer rendement et rentabilité aux moyennes du rayon',
        contextLine: `Moyennes du rayon : ${formatNumber(r4.avgRdt)} € / mld (rendement) · ${formatNumber(r4.avgRtb)} € / mld (rentabilité)`,
        score: s4Score,
        mastery: getMasteryLevel(s4Score),
        dataHeaders: ['Produit', 'Linéaire (mld*)', 'Rendement', 'Rentabilité'],
        dataRows: r4.products.map((p) => ({
          col1: p.name,
          col2: `${formatLinear(p.lineaire)} mld`,
          col3: `${formatNumber(p.rdt)} € / mld`,
          col4: `${formatNumber(p.rtb)} € / mld`,
        })),
        criteria: s4Criteria,
      },
      {
        stepNumber: 5,
        title: `${r5.familyName} — Décisions et préconisations`,
        competencyLabel: 'Analyser les résultats et formuler des préconisations adaptées',
        contextLine: `Moyennes du rayon : ${formatNumber(r5.avgRdt)} € / mld (rendement) · ${formatNumber(r5.avgRtb)} € / mld (rentabilité)`,
        score: s5Score,
        mastery: getMasteryLevel(s5Score),
        dataHeaders: ['Produit', 'Linéaire (mld*)', 'Rendement', 'Rentabilité'],
        dataRows: r5.products.map((p) => ({
          col1: p.name,
          col2: `${formatLinear(p.lineaire)} mld`,
          col3: `${formatNumber(p.rdt)} € / mld`,
          col4: `${formatNumber(p.rtb)} € / mld`,
        })),
        criteria: s5Criteria,
      },
    ];
  }, [dataset, s1Answers, s2Inputs, s3Inputs, s4Answers, s5Decisions, s5GlobalReco]);

  const totalScore = evaluationDetails.reduce((acc, s) => acc + s.score, 0);
  const appreciation =
    totalScore >= 16
      ? 'Excellente maîtrise de la gestion du linéaire.'
      : totalScore >= 12
      ? 'Maîtrise satisfaisante. Consultez le corrigé ci-dessous pour affiner les points fragiles.'
      : totalScore >= 8
      ? 'Acquis encore fragiles. Reprenez les étapes où le niveau est insuffisant.'
      : 'Des difficultés persistent. Consultez le corrigé détaillé ci-dessous et reprenez le simulateur et les exercices.';

  const finishEvaluation = () => {
    setPhase('results');
    onFinishQuiz({
      score20: totalScore,
      correctCount: totalScore,
      total: 20,
      dateIso: new Date().toISOString(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPdf = () => {
    downloadEvaluationPdf({
      nom: nom.trim(),
      prenom: prenom.trim(),
      classe,
      dateLabel,
      score20: totalScore,
      appreciation,
      steps: evaluationDetails,
    });
  };

  /* ================= PHASE 1 : INTRO (Student Identity) ================= */
  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
              <Award className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight [text-wrap:balance]">
              Évaluation de 5 étapes sur le rendement et la rentabilité
            </h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              Test de compétences professionnelles évalué par compétences, accompagné d’une note indicative de profil sur 20 points (4 critères évalués par étape).
            </p>
            <p className="text-xs font-semibold text-indigo-600">
              Meilleure note indicative enregistrée : {bestScore20 ?? 0} / 20
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="eval-nom" className="text-xs font-bold text-slate-700 block">
                  Nom de l’élève :
                </label>
                <input
                  id="eval-nom"
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex : Dubois"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="eval-prenom" className="text-xs font-bold text-slate-700 block">
                  Prénom de l’élève :
                </label>
                <input
                  id="eval-prenom"
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  placeholder="Ex : Thomas"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="eval-classe" className="text-xs font-bold text-slate-700 block">
                Classe / Section :
              </label>
              <select
                id="eval-classe"
                value={classe}
                onChange={(e) => setClasse(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                {CLASSE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={!canStart}
              onClick={startEvaluation}
              className="w-full mt-2 py-3 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Commencer l’évaluation
            </button>
          </div>
        </div>

        {history.length > 0 && (
          <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Historique des tentatives
            </h3>
            <div className="divide-y divide-slate-100">
              {history.slice(0, 5).map((h, i) => (
                <div key={h.dateIso + i} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-slate-600">
                    {new Date(h.dateIso).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {h.score20} / 20
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ================= PHASE 2 : RUNNING (5 sequential steps) ================= */
  if (phase === 'running') {
    const r2 = dataset.step2Rayon;
    const r3 = dataset.step3Rayon;
    const r4 = dataset.step4Rayon;
    const r5 = dataset.step5Rayon;
    const bestRtb5 = [...r5.products].sort((a, b) => b.rtb - a.rtb)[0];
    const worstRtb5 = [...r5.products].sort((a, b) => a.rtb - b.rtb)[0];
    const step5Options = [
      {
        id: 'opt-a',
        label: `Supprimer immédiatement « ${worstRtb5.name} » et donner tout son linéaire à « ${bestRtb5.name} ».`,
      },
      {
        id: 'opt-b',
        label: `Envisager de donner plus de linéaire à « ${bestRtb5.name} » et de réduire légèrement celui de « ${worstRtb5.name} », en évitant les ruptures, en ajustant les commandes et en vérifiant les résultats après changement.`,
      },
      {
        id: 'opt-c',
        label:
          'Diviser le linéaire développé de tous les produits par deux pour augmenter artificiellement les chiffres.',
      },
    ];

    return (
      <div className="space-y-6">
        {/* Progress bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-900">
              {prenom} {nom} · <span className="text-slate-500 font-normal">{classe}</span>
            </span>
            <span className="font-mono font-bold text-indigo-700">
              Étape {currentStep} / 5
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <div
                key={num}
                className={`h-2 rounded-full transition-colors ${
                  num < currentStep
                    ? 'bg-emerald-500'
                    : num === currentStep
                    ? 'bg-indigo-600'
                    : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Formules & unités */}
        {currentStep === 1 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                Étape n°1
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                Maîtriser les formules et les théories du cours
              </h3>
            </div>
            <div className="space-y-4">
              {STEP1_QUESTIONS.map((q, idx) => (
                <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <p className="text-sm font-bold text-slate-900">
                    Q{idx + 1}. {q.title}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = s1Answers[q.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setS1Answers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer ${
                            picked
                              ? 'bg-indigo-600 border-indigo-600 text-white font-semibold'
                              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Step 2: Calculer le rendement */}
        {currentStep === 2 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                Étape n°2
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                Calculer le rendement (€ / mld) — {r2.familyName}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Calculez le rendement de chaque produit puis la moyenne simple du rayon (somme des 3 valeurs ÷ 3).
              </p>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs text-slate-800">
                    <th className="text-left font-bold px-4 py-3">Produit</th>
                    <th className="text-center font-bold px-3 py-3">CA HT</th>
                    <th className="text-center font-bold px-3 py-3 text-blue-700">
                      Linéaire développé (mld*)
                    </th>
                    <th className="text-center font-bold px-3 py-3 bg-emerald-100/80 text-emerald-950">
                      Rendement (€ / mld)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {r2.products.map((p, idx) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-bold text-slate-900">
                        <span className="text-xs text-slate-400 mr-1.5 font-mono">Q{idx + 1}</span>
                        {p.name}
                      </td>
                      <td className="px-3 py-3 text-center font-mono tabular-nums">{formatEuro(p.ca, 0)}</td>
                      <td className="px-3 py-3 text-center font-mono tabular-nums font-semibold text-blue-700">
                        {formatLinear(p.lineaire)} mld
                      </td>
                      <td className="px-3 py-2.5 bg-emerald-50/50 text-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={s2Inputs[p.id] ?? ''}
                          onChange={(e) => setS2Inputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          placeholder="0"
                          className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 border-t-2 border-slate-300 font-semibold">
                    <td colSpan={3} className="px-4 py-3 text-xs uppercase tracking-wide text-slate-700">
                      <span className="font-mono text-slate-400 mr-1.5">Q4</span>
                      Moyenne du rayon (somme des 3 rendements ÷ 3)
                    </td>
                    <td className="px-3 py-2.5 bg-emerald-50/80 text-center">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={s2Inputs['avg'] ?? ''}
                        onChange={(e) => setS2Inputs((prev) => ({ ...prev, avg: e.target.value }))}
                        placeholder="0"
                        className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs italic text-slate-500">*mld : mètre linéaire développé</p>
          </section>
        )}

        {/* Step 3: Calculer la rentabilité */}
        {currentStep === 3 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-pink-700">
                Étape n°3
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                Calculer la rentabilité (€ / mld) — {r3.familyName}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Calculez la rentabilité de chaque produit puis la moyenne simple du rayon (somme des 3 valeurs ÷ 3).
              </p>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs text-slate-800">
                    <th className="text-left font-bold px-4 py-3">Produit</th>
                    <th className="text-center font-bold px-3 py-3">Marge brute HT</th>
                    <th className="text-center font-bold px-3 py-3 text-blue-700">
                      Linéaire développé (mld*)
                    </th>
                    <th className="text-center font-bold px-3 py-3 bg-pink-100/80 text-pink-950">
                      Rentabilité (€ / mld)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {r3.products.map((p, idx) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-bold text-slate-900">
                        <span className="text-xs text-slate-400 mr-1.5 font-mono">Q{idx + 1}</span>
                        {p.name}
                      </td>
                      <td className="px-3 py-3 text-center font-mono tabular-nums">{formatEuro(p.marge, 0)}</td>
                      <td className="px-3 py-3 text-center font-mono tabular-nums font-semibold text-blue-700">
                        {formatLinear(p.lineaire)} mld
                      </td>
                      <td className="px-3 py-2.5 bg-pink-50/50 text-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={s3Inputs[p.id] ?? ''}
                          onChange={(e) => setS3Inputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          placeholder="0"
                          className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-500"
                        />
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 border-t-2 border-slate-300 font-semibold">
                    <td colSpan={3} className="px-4 py-3 text-xs uppercase tracking-wide text-slate-700">
                      <span className="font-mono text-slate-400 mr-1.5">Q4</span>
                      Moyenne du rayon (somme des 3 rentabilités ÷ 3)
                    </td>
                    <td className="px-3 py-2.5 bg-pink-50/80 text-center">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={s3Inputs['avg'] ?? ''}
                        onChange={(e) => setS3Inputs((prev) => ({ ...prev, avg: e.target.value }))}
                        placeholder="0"
                        className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs italic text-slate-500">*mld : mètre linéaire développé</p>
          </section>
        )}

        {/* Step 4: Comparer aux moyennes */}
        {currentStep === 4 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                Étape n°4
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                Comparer rendement et rentabilité aux moyennes — {r4.familyName}
              </h3>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs text-slate-800">
                    <th className="text-left font-bold px-4 py-3">Produit</th>
                    <th className="text-center font-bold px-3 py-3 text-blue-700">Linéaire développé (mld*)</th>
                    <th className="text-center font-bold px-3 py-3 bg-emerald-100/80 text-emerald-950">Rendement</th>
                    <th className="text-center font-bold px-3 py-3 bg-pink-100/80 text-pink-950">Rentabilité</th>
                  </tr>
                </thead>
                <tbody>
                  {r4.products.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-bold text-slate-900">{p.name}</td>
                      <td className="px-3 py-3 text-center font-mono font-semibold text-blue-700">
                        {formatLinear(p.lineaire)} mld
                      </td>
                      <td className="px-3 py-3 text-center font-mono font-bold bg-emerald-50/70 text-emerald-950">
                        {formatNumber(p.rdt)} € / mld
                      </td>
                      <td className="px-3 py-3 text-center font-mono font-bold bg-pink-50/70 text-pink-950">
                        {formatNumber(p.rtb)} € / mld
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-xs">
                    <td colSpan={2} className="px-4 py-2.5 uppercase text-slate-700">Moyenne du rayon</td>
                    <td className="px-3 py-2.5 text-center font-mono bg-emerald-100/90 text-emerald-950">
                      {formatNumber(r4.avgRdt)} € / mld
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono bg-pink-100/90 text-pink-950">
                      {formatNumber(r4.avgRtb)} € / mld
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs italic text-slate-500">*mld : mètre linéaire développé</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'q1', label: 'Q1. Quel produit obtient le meilleur rendement (€ / mld) ?' },
                { key: 'q2', label: 'Q2. Quel produit obtient la meilleure rentabilité (€ / mld) ?' },
                { key: 'q3', label: 'Q3. Quel produit affiche la plus faible rentabilité (€ / mld) ?' },
                { key: 'q4', label: `Q4. ${dataset.step4ExtremeLabel}` },
              ].map((q) => (
                <div key={q.key} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-slate-900">{q.label}</p>
                  <select
                    value={s4Answers[q.key] ?? ''}
                    onChange={(e) => setS4Answers((prev) => ({ ...prev, [q.key]: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <option value="">Choisir un produit…</option>
                    {r4.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Step 5: Décisions commerciales & préconisations */}
        {currentStep === 5 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                Étape n°5
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                Analyser et choisir les décisions commerciales — {r5.familyName}
              </h3>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs text-slate-800">
                    <th className="text-left font-bold px-4 py-3">Produit</th>
                    <th className="text-center font-bold px-3 py-3 text-blue-700">Linéaire développé (mld*)</th>
                    <th className="text-center font-bold px-3 py-3 bg-emerald-100/80 text-emerald-950">Rendement</th>
                    <th className="text-center font-bold px-3 py-3 bg-pink-100/80 text-pink-950">Rentabilité</th>
                  </tr>
                </thead>
                <tbody>
                  {r5.products.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-bold text-slate-900">{p.name}</td>
                      <td className="px-3 py-3 text-center font-mono font-semibold text-blue-700">
                        {formatLinear(p.lineaire)} mld
                      </td>
                      <td className="px-3 py-3 text-center font-mono font-bold bg-emerald-50/70 text-emerald-950">
                        {formatNumber(p.rdt)} € / mld
                      </td>
                      <td className="px-3 py-3 text-center font-mono font-bold bg-pink-50/70 text-pink-950">
                        {formatNumber(p.rtb)} € / mld
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-xs">
                    <td colSpan={2} className="px-4 py-2.5 uppercase text-slate-700">Moyenne du rayon</td>
                    <td className="px-3 py-2.5 text-center font-mono bg-emerald-100/90 text-emerald-950">
                      {formatNumber(r5.avgRdt)} € / mld
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono bg-pink-100/90 text-pink-950">
                      {formatNumber(r5.avgRtb)} € / mld
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs italic text-slate-500">*mld : mètre linéaire développé</p>

            <div className="space-y-3">
              {r5.products.map((p, idx) => (
                <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      Q{idx + 1}. Décision pour « {p.name} »
                    </p>
                    <span className="text-xs font-mono text-slate-600">
                      {formatNumber(p.rdt)} / {formatNumber(p.rtb)} € / mld
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['augmenter', 'maintenir', 'reduire'] as ShelfDecision[]).map((d) => {
                      const active = s5Decisions[p.id] === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setS5Decisions((prev) => ({ ...prev, [p.id]: d }))}
                          className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {DECISION_LABELS[d]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                <p className="text-sm font-bold text-slate-900">
                  Q4. Quelle préconisation commerciale globale est la plus adaptée ?
                </p>
                <div className="space-y-2">
                  {step5Options.map((opt) => {
                    const active = s5GlobalReco === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setS5GlobalReco(opt.id)}
                        className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600 border-indigo-600 text-white font-semibold'
                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Navigation footer */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => {
              setCurrentStep((s) => Math.max(1, s - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Étape précédente
          </button>

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={() => {
                setCurrentStep((s) => Math.min(5, s + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              Étape suivante
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishEvaluation}
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              Terminer et voir mon bilan
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ================= PHASE 3 : RESULTS (Competency Matrix + Detailed Correction + PDF) ================= */
  const scoreBoxClass =
    totalScore >= 15
      ? 'border-emerald-400 text-emerald-700 bg-emerald-50/40'
      : totalScore >= 10
      ? 'border-indigo-400 text-indigo-700 bg-indigo-50/40'
      : 'border-rose-400 text-rose-600 bg-rose-50/40';

  return (
    <div className="space-y-8">
      {/* Main Competency Results Card matching screenshot 2 */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Résultats de l’évaluation
          </h2>
          <p className="text-sm text-slate-600">
            {prenom} {nom} ({classe}) — {dateLabel}
          </p>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Note indicative de profil</p>
            <div
              className={`inline-flex items-center justify-center px-8 py-3 rounded-2xl border-2 font-mono text-4xl font-extrabold tabular-nums ${scoreBoxClass}`}
            >
              {totalScore} / 20
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Cette note est donnée uniquement à titre indicatif de profil : dans une évaluation par compétences, le niveau de maîtrise ci-dessous fait foi.
            </p>
            <p className="text-sm font-medium text-slate-700 max-w-xl mx-auto pt-1">
              {appreciation}
            </p>
          </div>
        </div>

        {/* Competency table + legend */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Évaluation par compétences
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2.5 py-0.5 rounded-full border bg-rose-50 text-rose-700 border-rose-200">
                Non maîtrisé
              </span>
              <span className="px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-800 border-amber-300">
                Insuffisamment maîtrisé
              </span>
              <span className="px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-800 border-emerald-300">
                Correctement maîtrisé
              </span>
              <span className="px-2.5 py-0.5 rounded-full border bg-emerald-700 text-white border-emerald-700">
                Totalement maîtrisé
              </span>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-sm border-collapse min-w-[660px]">
              <thead>
                <tr className="bg-slate-900 text-white text-xs">
                  <th className="text-left font-bold px-4 py-3">L’élève est capable de :</th>
                  <th className="text-center font-bold px-2.5 py-3 w-12">Q1</th>
                  <th className="text-center font-bold px-2.5 py-3 w-12">Q2</th>
                  <th className="text-center font-bold px-2.5 py-3 w-12">Q3</th>
                  <th className="text-center font-bold px-2.5 py-3 w-12">Q4</th>
                  <th className="text-center font-bold px-4 py-3 w-48">Niveau de maîtrise</th>
                </tr>
              </thead>
              <tbody>
                {evaluationDetails.map((step) => (
                  <tr key={step.stepNumber} className="border-b last:border-b-0 border-slate-100">
                    <td className="px-4 py-3.5 text-sm text-slate-800 font-medium">
                      Étape n°{step.stepNumber} — {step.competencyLabel}
                    </td>
                    {step.criteria.map((c) => (
                      <td key={c.label} className="px-2 py-3 text-center">
                        {c.ok ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-emerald-50 border border-emerald-300 text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-rose-50 border border-rose-300 text-rose-500">
                            <XCircle className="w-4 h-4" />
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full border text-xs font-bold whitespace-nowrap ${getMasteryBadgeClass(
                          step.mastery
                        )}`}
                      >
                        {step.mastery}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action buttons matching screenshot 2 */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Télécharger l’évaluation et le corrigé (PDF)
          </button>
          <button
            type="button"
            onClick={resetForNewEvaluation}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 text-slate-950 hover:bg-amber-500 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Nouvelle évaluation
          </button>
        </div>
      </section>

      {/* Detailed Correction of the 5 Steps */}
      <div className="space-y-5">
        <h3 className="font-display text-xl font-extrabold text-slate-900">
          Corrigé détaillé des 5 étapes
        </h3>

        {evaluationDetails.map((step) => (
          <section
            key={step.stepNumber}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-amber-300">
                  Étape n°{step.stepNumber} · Compétence évaluée
                </p>
                <h4 className="font-display text-base sm:text-lg font-extrabold">{step.title}</h4>
              </div>
              <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 font-mono text-sm font-bold tabular-nums shrink-0">
                {step.score} / 4
              </span>
            </div>

            <div className="p-5 space-y-4">
              {step.contextLine && (
                <p className="text-xs font-medium text-slate-600">{step.contextLine}</p>
              )}

              {step.dataHeaders && step.dataRows && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs border-collapse min-w-[480px]">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-800">
                        {step.dataHeaders.map((h) => (
                          <th key={h} className="text-left font-bold px-3.5 py-2.5 whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {step.dataRows.map((row, idx) => (
                        <tr key={idx} className="border-b last:border-b-0 border-slate-100">
                          <td className="px-3.5 py-2 font-bold text-slate-900">{row.col1}</td>
                          <td className="px-3.5 py-2 font-mono tabular-nums text-slate-700">{row.col2}</td>
                          <td className="px-3.5 py-2 font-mono tabular-nums text-slate-700">{row.col3}</td>
                          {row.col4 !== undefined && (
                            <td className="px-3.5 py-2 font-mono tabular-nums font-bold text-slate-900">
                              {row.col4}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-2.5">
                {step.criteria.map((c) => (
                  <div
                    key={c.label}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      c.ok
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-rose-50/60 border-rose-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {c.label}. {c.title}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          c.ok ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {c.ok ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Correct (+1 pt)
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            Incorrect (0 pt)
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">
                      <strong>Votre réponse :</strong> {c.studentAnswer} ·{' '}
                      <strong>Réponse attendue :</strong> {c.expectedAnswer}
                    </p>
                    <p className="text-xs text-slate-600 flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{c.explanation}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
