import { useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  HelpCircle,
  Info,
  RefreshCw,
  Scale,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { ShelfProduct } from '../data/retailData';
import {
  calcRendement,
  calcRentabilite,
  checkNumericAnswer,
  CheckStatus,
  formatEuro,
  formatLinear,
  formatNumber,
} from '../utils/formatAndMath';

type StepId = 'etape-1' | 'etape-2' | 'etape-3' | 'etape-4';
type ShelfChoice = 'augmenter' | 'maintenir' | 'reduire';
type TableSort = 'initial' | 'rendement' | 'rentabilite';

interface EnrichedProduct extends ShelfProduct {
  rdt: number; // arrondi à 2 décimales pour garantir la cohérence exacte affichage/comparaison
  rtb: number;
}

interface ProductDecision {
  choice: ShelfChoice;
  reason: string;
}

interface AnalysisChoice {
  id: string;
  label: string;
}

interface GeneratedRayon {
  familyName: string;
  products: EnrichedProduct[];
  avgRdt: number; // moyenne simple exacte des 10 rendements affichés (arrondie à 2 décimales)
  avgRtb: number; // moyenne simple exacte des 10 rentabilités affichées (arrondie à 2 décimales)
  decisions: Record<string, ProductDecision>;
  bestRdtId: string;
  bestRtbId: string;
  worstRtbId: string;
  recommendationQuestion: string;
  recommendationOptions: AnalysisChoice[];
  correctRecommendationId: string;
  modelConstat: string;
  modelPreconisation: string;
}

interface FamilyPool {
  familyName: string;
  items: { name: string; shortName: string }[];
}

const CHOICE_OPTIONS: { id: ShelfChoice; label: string; activeClass: string }[] = [
  {
    id: 'augmenter',
    label: 'Augmenter',
    activeClass: 'bg-emerald-600 border-emerald-600 text-white',
  },
  {
    id: 'maintenir',
    label: 'Maintenir',
    activeClass: 'bg-indigo-600 border-indigo-600 text-white',
  },
  {
    id: 'reduire',
    label: 'Réduire',
    activeClass: 'bg-amber-600 border-amber-600 text-white',
  },
];

const CHOICE_FULL_LABELS: Record<ShelfChoice, string> = {
  augmenter: 'Envisager d’augmenter',
  maintenir: 'Maintenir / ajuster',
  reduire: 'Envisager de réduire',
};

const FAMILY_POOLS: FamilyPool[] = [
  {
    familyName: 'Épicerie salée & conserves',
    items: [
      { name: 'Haricots verts extra-fins', shortName: 'Haricots verts' },
      { name: 'Maïs doux en grains', shortName: 'Maïs doux' },
      { name: 'Petits pois & carottes', shortName: 'Petits pois' },
      { name: 'Macédoine de légumes', shortName: 'Macédoine' },
      { name: 'Thon blanc au naturel', shortName: 'Thon naturel' },
      { name: 'Sardines à l’huile d’olive', shortName: 'Sardines' },
      { name: 'Sauces tomate basilic', shortName: 'Sauce tomate' },
      { name: 'Pâtes spaghetti n°5', shortName: 'Spaghetti' },
      { name: 'Riz basmati long grain', shortName: 'Riz basmati' },
      { name: 'Lentilles vertes cuisinées', shortName: 'Lentilles' },
    ],
  },
  {
    familyName: 'Épicerie sucrée & petit-déjeuner',
    items: [
      { name: 'Tablettes chocolat noir', shortName: 'Chocolat noir' },
      { name: 'Biscuits sablés pur beurre', shortName: 'Biscuits sablés' },
      { name: 'Céréales croustillantes', shortName: 'Céréales' },
      { name: 'Confiture de fraises', shortName: 'Confiture fraise' },
      { name: 'Pâte à tartiner noisettes', shortName: 'Pâte à tartiner' },
      { name: 'Café moulu arabica', shortName: 'Café arabica' },
      { name: 'Thé vert menthe', shortName: 'Thé vert' },
      { name: 'Madeleines longues', shortName: 'Madeleines' },
      { name: 'Miel de fleurs liquide', shortName: 'Miel de fleurs' },
      { name: 'Compotes pomme nature', shortName: 'Compotes pomme' },
    ],
  },
  {
    familyName: 'Boissons sans alcool',
    items: [
      { name: 'Eau minérale plate 1,5 L', shortName: 'Eau plate' },
      { name: 'Eau gazeuse citron', shortName: 'Eau gazeuse' },
      { name: 'Pur jus d’orange 1 L', shortName: 'Jus d’orange' },
      { name: 'Jus de pomme trouble', shortName: 'Jus de pomme' },
      { name: 'Soda cola classique', shortName: 'Soda cola' },
      { name: 'Thé glacé pêche', shortName: 'Thé glacé' },
      { name: 'Limonade artisanale', shortName: 'Limonade' },
      { name: 'Sirop de menthe verte', shortName: 'Sirop menthe' },
      { name: 'Sirop de grenadine', shortName: 'Sirop grenadine' },
      { name: 'Boisson isotonique sport', shortName: 'Isotonique' },
    ],
  },
  {
    familyName: 'Hygiène & soin corporel',
    items: [
      { name: 'Shampoing doux familial', shortName: 'Shampoing doux' },
      { name: 'Après-shampoing nourrissant', shortName: 'Après-shampoing' },
      { name: 'Gel douche amande douce', shortName: 'Gel douche' },
      { name: 'Savon liquide de Marseille', shortName: 'Savon liquide' },
      { name: 'Dentifrice blancheur', shortName: 'Dentifrice' },
      { name: 'Brosses à dents souples', shortName: 'Brosses à dents' },
      { name: 'Déodorant bille frais', shortName: 'Déodorant' },
      { name: 'Crème hydratante mains', shortName: 'Crème mains' },
      { name: 'Lait corporel karité', shortName: 'Lait corporel' },
      { name: 'Bain de bouche fraîcheur', shortName: 'Bain de bouche' },
    ],
  },
  {
    familyName: 'Produits laitiers & ultra-frais',
    items: [
      { name: 'Yaourts nature brassés', shortName: 'Yaourts nature' },
      { name: 'Yaourts aux fruits x8', shortName: 'Yaourts fruits' },
      { name: 'Fromage blanc lissé 1 kg', shortName: 'Fromage blanc' },
      { name: 'Crèmes dessert chocolat', shortName: 'Crèmes chocolat' },
      { name: 'Riz au lait vanille', shortName: 'Riz au lait' },
      { name: 'Beurre doux demi-sel', shortName: 'Beurre' },
      { name: 'Crème fraîche épaisse', shortName: 'Crème fraîche' },
      { name: 'Lait demi-écrémé frais', shortName: 'Lait frais' },
      { name: 'Desserts lactés caramel', shortName: 'Dessert caramel' },
      { name: 'Mousses au chocolat noir', shortName: 'Mousse chocolat' },
    ],
  },
  {
    familyName: 'Entretien & maison',
    items: [
      { name: 'Lessive liquide couleurs', shortName: 'Lessive liquide' },
      { name: 'Adoucissant fleurs blanches', shortName: 'Adoucissant' },
      { name: 'Liquide vaisselle citron', shortName: 'Liquide vaisselle' },
      { name: 'Tablettes lave-vaisselle', shortName: 'Tablettes LV' },
      { name: 'Nettoyant multi-surfaces', shortName: 'Multi-surfaces' },
      { name: 'Spray vitres sans traces', shortName: 'Spray vitres' },
      { name: 'Éponges grattantes x4', shortName: 'Éponges' },
      { name: 'Sacs poubelle 50 L', shortName: 'Sacs poubelle' },
      { name: 'Essuie-tout absorbant', shortName: 'Essuie-tout' },
      { name: 'Vinaigre ménager 1 L', shortName: 'Vinaigre ménager' },
    ],
  },
];

const LINEAR_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5];

const round2 = (n: number) => Math.round(n * 100) / 100;

function generateRandomRayon(seed: number): GeneratedRayon {
  const familyIndex = seed % FAMILY_POOLS.length;
  const family = FAMILY_POOLS[familyIndex];

  const usedRdt = new Set<number>();
  const usedRtb = new Set<number>();

  const products: EnrichedProduct[] = family.items.map((item, idx) => {
    let lin = LINEAR_OPTIONS[Math.floor(Math.random() * LINEAR_OPTIONS.length)];
    let ca = 0;
    let marge = 0;
    let rdt = 0;
    let rtb = 0;

    for (let attempt = 0; attempt < 30; attempt++) {
      lin = LINEAR_OPTIONS[Math.floor(Math.random() * LINEAR_OPTIONS.length)];
      const rdtTarget = (Math.floor(Math.random() * 20) + 7) * 100; // 700..2600 €/mld
      const rtbRate = 0.14 + Math.random() * 0.36; // 14%..50%
      ca = Math.round((rdtTarget * lin) / 10) * 10;
      marge = Math.max(40, Math.round((ca * rtbRate) / 10) * 10);
      rdt = round2(calcRendement(ca, lin));
      rtb = round2(calcRentabilite(marge, lin));
      if (!usedRdt.has(Math.round(rdt)) && !usedRtb.has(Math.round(rtb))) break;
    }

    usedRdt.add(Math.round(rdt));
    usedRtb.add(Math.round(rtb));

    return {
      id: `p-${idx}`,
      name: item.name,
      shortName: item.name,
      ca,
      marge,
      lineaire: lin,
      color: '#4F46E5',
      accentBg: 'bg-slate-50',
      textColor: 'text-slate-900',
      visual: 'biscuits',
      rdt,
      rtb,
    };
  });

  // Moyenne simple exacte des 10 valeurs arrondies à 2 décimales pour que l'élève puisse vérifier à la calculatrice
  const avgRdt = round2(products.reduce((sum, p) => sum + p.rdt, 0) / products.length);
  const avgRtb = round2(products.reduce((sum, p) => sum + p.rtb, 0) / products.length);

  const bestRdt = [...products].sort((a, b) => b.rdt - a.rdt)[0];
  const bestRtb = [...products].sort((a, b) => b.rtb - a.rtb)[0];
  const worstRtb = [...products].sort((a, b) => a.rtb - b.rtb)[0];

  // Règles STRICTES et cohérentes avec les 2 moyennes affichées (sans exception cachée)
  const decisions: Record<string, ProductDecision> = {};
  products.forEach((p) => {
    const rdtAbove = p.rdt >= avgRdt;
    const rtbAbove = p.rtb >= avgRtb;

    if (rdtAbove && rtbAbove) {
      decisions[p.id] = {
        choice: 'augmenter',
        reason: `Les 2 indicateurs sont ≥ à la moyenne : rendement ${formatNumber(p.rdt)} ≥ ${formatNumber(avgRdt)} € / mld et rentabilité ${formatNumber(p.rtb)} ≥ ${formatNumber(avgRtb)} € / mld. On peut envisager d’augmenter le linéaire et d’ajuster les commandes.`,
      };
    } else if (!rdtAbove && !rtbAbove) {
      decisions[p.id] = {
        choice: 'reduire',
        reason: `Les 2 indicateurs sont < à la moyenne : rendement ${formatNumber(p.rdt)} < ${formatNumber(avgRdt)} € / mld et rentabilité ${formatNumber(p.rtb)} < ${formatNumber(avgRtb)} € / mld. On peut envisager de réduire légèrement le linéaire sans provoquer de rupture.`,
      };
    } else if (rdtAbove && !rtbAbove) {
      decisions[p.id] = {
        choice: 'maintenir',
        reason: `Résultats contrastés : rendement ${formatNumber(p.rdt)} ≥ ${formatNumber(avgRdt)} € / mld (au-dessus), mais rentabilité ${formatNumber(p.rtb)} < ${formatNumber(avgRtb)} € / mld (en dessous). Mieux vaut maintenir le linéaire et travailler la marge.`,
      };
    } else {
      decisions[p.id] = {
        choice: 'maintenir',
        reason: `Résultats contrastés : rendement ${formatNumber(p.rdt)} < ${formatNumber(avgRdt)} € / mld (en dessous), mais rentabilité ${formatNumber(p.rtb)} ≥ ${formatNumber(avgRtb)} € / mld (au-dessus). Mieux vaut maintenir ce produit rentable et renforcer sa visibilité.`,
      };
    }
  });

  return {
    familyName: family.familyName,
    products,
    avgRdt,
    avgRtb,
    decisions,
    bestRdtId: bestRdt.id,
    bestRtbId: bestRtb.id,
    worstRtbId: worstRtb.id,
    recommendationQuestion: `Quelle préconisation commerciale est la plus adaptée pour le rayon « ${family.familyName} » ?`,
    recommendationOptions: [
      {
        id: 'opt-a',
        label: `Supprimer immédiatement « ${worstRtb.name} » et attribuer tout son linéaire à « ${bestRtb.name} ».`,
      },
      {
        id: 'opt-b',
        label: `Envisager de donner plus de linéaire développé à « ${bestRtb.name} » et de réduire légèrement celui de « ${worstRtb.name} », en évitant les ruptures, en ajustant les commandes selon les ventes et les stocks, puis en vérifiant les résultats après le changement.`,
      },
      {
        id: 'opt-c',
        label:
          'Diviser le linéaire développé de tous les produits par deux pour augmenter artificiellement les ratios.',
      },
    ],
    correctRecommendationId: 'opt-b',
    modelConstat: `Dans le rayon ${family.familyName} (moyennes : ${formatNumber(avgRdt)} € / mld en rendement et ${formatNumber(avgRtb)} € / mld en rentabilité), « ${bestRdt.name} » obtient le meilleur rendement (${formatNumber(bestRdt.rdt)} € / mld) et « ${bestRtb.name} » réalise la meilleure rentabilité (${formatNumber(bestRtb.rtb)} € / mld). À l’inverse, « ${worstRtb.name} » affiche la rentabilité la plus faible (${formatNumber(worstRtb.rtb)} € / mld) sur ${formatLinear(worstRtb.lineaire)} mld.`,
    modelPreconisation: `On peut envisager d’attribuer davantage de linéaire développé aux références situées au-dessus des deux moyennes (notamment « ${bestRtb.name} ») et de réduire prudemment celui des produits sous les deux moyennes (comme « ${worstRtb.name} »), en évitant les ruptures de stock. Les commandes seront ajustées selon les ventes et les stocks, puis on vérifiera les résultats après le changement.`,
  };
}

interface ExercisesTabProps {
  onSeriesCompleted: (seriesId: string) => void;
  completedSeries: string[];
}

const STEP_META: {
  id: StepId;
  badge: string;
  title: string;
  subtitle: string;
  icon: typeof TrendingUp;
  activeCard: string;
  activeIcon: string;
}[] = [
  {
    id: 'etape-1',
    badge: 'Étape 1',
    title: 'Calculer le rendement',
    subtitle: 'CA HT ÷ Linéaire développé',
    icon: TrendingUp,
    activeCard: 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500',
    activeIcon: 'text-emerald-600',
  },
  {
    id: 'etape-2',
    badge: 'Étape 2',
    title: 'Calculer la rentabilité',
    subtitle: 'Marge brute HT ÷ mld',
    icon: BarChart3,
    activeCard: 'bg-pink-50 border-pink-500 text-pink-950 ring-1 ring-pink-500',
    activeIcon: 'text-pink-600',
  },
  {
    id: 'etape-3',
    badge: 'Étape 3',
    title: 'Comparer et choisir',
    subtitle: 'Plus ou moins de linéaire',
    icon: Scale,
    activeCard: 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-1 ring-indigo-500',
    activeIcon: 'text-indigo-600',
  },
  {
    id: 'etape-4',
    badge: 'Étape 4',
    title: 'Analyse et préconisations',
    subtitle: 'Tableau déjà calculé',
    icon: ClipboardCheck,
    activeCard: 'bg-amber-50 border-amber-500 text-amber-950 ring-1 ring-amber-500',
    activeIcon: 'text-amber-600',
  },
];

export function ExercisesTab({ onSeriesCompleted, completedSeries }: ExercisesTabProps) {
  const [step, setStep] = useState<StepId>('etape-1');
  const [seriesSeed, setSeriesSeed] = useState(0);
  const [tableSort, setTableSort] = useState<TableSort>('initial');

  // Step 1: Rendement inputs
  const [rdtInputs, setRdtInputs] = useState<Record<string, string>>({});
  const [rdtChecked, setRdtChecked] = useState<Record<string, CheckStatus>>({});
  const [showRdtTip, setShowRdtTip] = useState(true);

  // Step 2: Rentabilité inputs
  const [rtbInputs, setRtbInputs] = useState<Record<string, string>>({});
  const [rtbChecked, setRtbChecked] = useState<Record<string, CheckStatus>>({});
  const [showRtbTip, setShowRtbTip] = useState(true);

  // Step 3: Comparer & choisir
  const [shelfChoices, setShelfChoices] = useState<Record<string, ShelfChoice>>({});
  const [choicesChecked, setChoicesChecked] = useState<Record<string, boolean>>({});
  const [showChoiceCorrection, setShowChoiceCorrection] = useState<Record<string, boolean>>({});

  // Step 4: Analyse & préconisations
  const [pickRdt, setPickRdt] = useState<Record<string, string>>({});
  const [pickRtb, setPickRtb] = useState<Record<string, string>>({});
  const [pickWorstRtb, setPickWorstRtb] = useState<Record<string, string>>({});
  const [pickReco, setPickReco] = useState<Record<string, string>>({});
  const [analysisChecked, setAnalysisChecked] = useState<Record<string, boolean>>({});
  const [studentText, setStudentText] = useState<Record<string, string>>({});
  const [showModel, setShowModel] = useState<Record<string, boolean>>({});

  const currentRayon = useMemo(() => generateRandomRayon(seriesSeed), [seriesSeed]);
  const stateKey = `serie-${seriesSeed}`;

  const sortedProducts = useMemo(() => {
    const list = [...currentRayon.products];
    if (tableSort === 'rendement') {
      list.sort((a, b) => b.rdt - a.rdt);
    } else if (tableSort === 'rentabilite') {
      list.sort((a, b) => b.rtb - a.rtb);
    }
    return list;
  }, [currentRayon.products, tableSort]);

  const rankedGroups = useMemo(() => {
    const byRtbDesc = (a: EnrichedProduct, b: EnrichedProduct) => b.rtb - a.rtb || b.rdt - a.rdt;
    return {
      augmenter: currentRayon.products
        .filter((p) => currentRayon.decisions[p.id]?.choice === 'augmenter')
        .sort(byRtbDesc),
      maintenir: currentRayon.products
        .filter((p) => currentRayon.decisions[p.id]?.choice === 'maintenir')
        .sort(byRtbDesc),
      reduire: currentRayon.products
        .filter((p) => currentRayon.decisions[p.id]?.choice === 'reduire')
        .sort(byRtbDesc),
    };
  }, [currentRayon]);

  const regenerateSeries = () => {
    setSeriesSeed((s) => s + 1);
  };

  /* ---------- STEP 1 HANDLERS ---------- */
  const verifyStep1 = () => {
    const next: Record<string, CheckStatus> = {};
    let allGood = true;
    currentRayon.products.forEach((p) => {
      const key = `${stateKey}-${p.id}`;
      const status = checkNumericAnswer(rdtInputs[key] ?? '', p.rdt);
      next[key] = status;
      if (status !== 'exact' && status !== 'rounded') allGood = false;
    });
    setRdtChecked((prev) => ({ ...prev, ...next }));
    if (allGood) onSeriesCompleted('etape-1');
  };

  const revealStep1 = () => {
    const nextIn: Record<string, string> = {};
    const nextSt: Record<string, CheckStatus> = {};
    currentRayon.products.forEach((p) => {
      const key = `${stateKey}-${p.id}`;
      nextIn[key] = formatNumber(p.rdt).replace(/\s/g, '');
      nextSt[key] = 'exact';
    });
    setRdtInputs((prev) => ({ ...prev, ...nextIn }));
    setRdtChecked((prev) => ({ ...prev, ...nextSt }));
  };

  const step1ValidCount = currentRayon.products.reduce((acc, p) => {
    const st = rdtChecked[`${stateKey}-${p.id}`];
    return acc + (st === 'exact' || st === 'rounded' ? 1 : 0);
  }, 0);
  const step1AllCorrect = step1ValidCount === currentRayon.products.length;

  /* ---------- STEP 2 HANDLERS ---------- */
  const verifyStep2 = () => {
    const next: Record<string, CheckStatus> = {};
    let allGood = true;
    currentRayon.products.forEach((p) => {
      const key = `${stateKey}-${p.id}`;
      const status = checkNumericAnswer(rtbInputs[key] ?? '', p.rtb);
      next[key] = status;
      if (status !== 'exact' && status !== 'rounded') allGood = false;
    });
    setRtbChecked((prev) => ({ ...prev, ...next }));
    if (allGood) onSeriesCompleted('etape-2');
  };

  const revealStep2 = () => {
    const nextIn: Record<string, string> = {};
    const nextSt: Record<string, CheckStatus> = {};
    currentRayon.products.forEach((p) => {
      const key = `${stateKey}-${p.id}`;
      nextIn[key] = formatNumber(p.rtb).replace(/\s/g, '');
      nextSt[key] = 'exact';
    });
    setRtbInputs((prev) => ({ ...prev, ...nextIn }));
    setRtbChecked((prev) => ({ ...prev, ...nextSt }));
  };

  const step2ValidCount = currentRayon.products.reduce((acc, p) => {
    const st = rtbChecked[`${stateKey}-${p.id}`];
    return acc + (st === 'exact' || st === 'rounded' ? 1 : 0);
  }, 0);
  const step2AllCorrect = step2ValidCount === currentRayon.products.length;

  /* ---------- STEP 3 HANDLERS ---------- */
  const isStep3Checked = Boolean(choicesChecked[stateKey]);
  const showStep3Feedback = isStep3Checked || Boolean(showChoiceCorrection[stateKey]);
  const step3ValidCount = currentRayon.products.reduce((acc, p) => {
    const key = `${stateKey}-${p.id}`;
    return acc + (shelfChoices[key] === currentRayon.decisions[p.id]?.choice ? 1 : 0);
  }, 0);
  const step3AllCorrect = step3ValidCount === currentRayon.products.length;

  const verifyStep3 = () => {
    setChoicesChecked((prev) => ({ ...prev, [stateKey]: true }));
    if (step3AllCorrect) onSeriesCompleted('etape-3');
  };

  const revealStep3 = () => {
    const nextChoices: Record<string, ShelfChoice> = {};
    currentRayon.products.forEach((p) => {
      nextChoices[`${stateKey}-${p.id}`] = currentRayon.decisions[p.id].choice;
    });
    setShelfChoices((prev) => ({ ...prev, ...nextChoices }));
    setShowChoiceCorrection((prev) => ({ ...prev, [stateKey]: true }));
    setChoicesChecked((prev) => ({ ...prev, [stateKey]: true }));
  };

  /* ---------- STEP 4 HANDLERS ---------- */
  const isStep4Checked = Boolean(analysisChecked[stateKey]);
  const q1Ok = pickRdt[stateKey] === currentRayon.bestRdtId;
  const q2Ok = pickRtb[stateKey] === currentRayon.bestRtbId;
  const q3Ok = pickWorstRtb[stateKey] === currentRayon.worstRtbId;
  const q4Ok = pickReco[stateKey] === currentRayon.correctRecommendationId;
  const step4AllCorrect = q1Ok && q2Ok && q3Ok && q4Ok;

  const verifyStep4 = () => {
    setAnalysisChecked((prev) => ({ ...prev, [stateKey]: true }));
    if (step4AllCorrect) onSeriesCompleted('etape-4');
  };

  /* ---------- SHARED CALCULATED TABLE WITH AVERAGES & SORT ---------- */
  const renderCalculatedTable = () => (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600 mr-1">
            <ArrowDownWideNarrow className="w-3.5 h-3.5" />
            Classer le tableau :
          </span>
          {(
            [
              { id: 'initial', label: 'Ordre initial' },
              { id: 'rendement', label: 'Par rendement ↓' },
              { id: 'rentabilite', label: 'Par rentabilité ↓' },
            ] as { id: TableSort; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTableSort(opt.id)}
              className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors cursor-pointer ${
                tableSort === opt.id
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-slate-100/90 border-b border-slate-200 text-xs sm:text-sm text-slate-800">
              <th className="text-left font-bold px-4 py-3 whitespace-nowrap">Produit</th>
              <th className="text-center font-bold px-3 py-3 whitespace-nowrap">CA HT</th>
              <th className="text-center font-bold px-3 py-3 whitespace-nowrap">Marge brute HT</th>
              <th className="text-center font-bold px-3 py-3 whitespace-nowrap text-blue-700">
                Linéaire développé (mld*)
              </th>
              <th className="text-center font-bold px-3 py-3 whitespace-nowrap bg-emerald-100/80 text-emerald-950">
                Rendement
              </th>
              <th className="text-center font-bold px-3 py-3 whitespace-nowrap bg-pink-100/80 text-pink-950">
                Rentabilité
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedProducts.map((p) => (
              <tr key={p.id} className="border-b border-slate-100">
                <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">{p.name}</td>
                <td className="px-3 py-3 text-center font-mono tabular-nums text-slate-800 whitespace-nowrap">
                  {formatEuro(p.ca, 0)}
                </td>
                <td className="px-3 py-3 text-center font-mono tabular-nums text-slate-800 whitespace-nowrap">
                  {formatEuro(p.marge, 0)}
                </td>
                <td className="px-3 py-3 text-center font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                  {formatLinear(p.lineaire)} mld
                </td>
                <td className="px-3 py-3 text-center font-mono tabular-nums font-bold bg-emerald-50/70 text-emerald-950 whitespace-nowrap">
                  {formatNumber(p.rdt)} € / mld
                </td>
                <td className="px-3 py-3 text-center font-mono tabular-nums font-bold bg-pink-50/70 text-pink-950 whitespace-nowrap">
                  {formatNumber(p.rtb)} € / mld
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 border-t-2 border-slate-300 text-xs sm:text-sm">
              <td
                colSpan={4}
                className="px-4 py-3 font-bold text-slate-800 uppercase tracking-wide"
              >
                Moyenne du rayon (10 produits)
              </td>
              <td className="px-3 py-3 text-center font-mono tabular-nums font-extrabold bg-emerald-100/90 text-emerald-950 whitespace-nowrap">
                {formatNumber(currentRayon.avgRdt)} € / mld
              </td>
              <td className="px-3 py-3 text-center font-mono tabular-nums font-extrabold bg-pink-100/90 text-pink-950 whitespace-nowrap">
                {formatNumber(currentRayon.avgRtb)} € / mld
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs italic text-slate-600 px-1">
        *mld : mètre linéaire développé · Moyennes simples calculées sur les 10 produits du rayon (somme de la colonne ÷ 10).
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top 4-Step Progressive Navigation Buttons */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Parcours d’exercices progressif en 4 étapes
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choisissez votre étape ci-dessous pour vous entraîner sur 10 produits d’une même famille de rayon.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            Étapes validées :{' '}
            <strong className="text-slate-900">
              {STEP_META.filter((m) => completedSeries.includes(m.id)).length} / 4
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {STEP_META.map((item) => {
            const Icon = item.icon;
            const active = step === item.id;
            const done = completedSeries.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? item.activeCard
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${active ? item.activeIcon : 'text-slate-500'}`}
                    />
                    {item.badge}
                  </span>
                  {done && (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 shrink-0"
                      aria-label="Étape validée"
                    />
                  )}
                </div>
                <div className="text-sm font-bold leading-snug">{item.title}</div>
                <div className="text-[11px] opacity-80 mt-0.5">{item.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Active random family + Regenerate button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="text-sm text-slate-700">
            Famille active :{' '}
            <strong className="text-slate-900">{currentRayon.familyName}</strong>{' '}
            <span className="text-xs text-slate-500">({currentRayon.products.length} produits)</span>
          </div>
          <button
            type="button"
            onClick={regenerateSeries}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Nouvelle série de produits aléatoires
          </button>
        </div>
      </div>

      {/* ================= ÉTAPE 1 : CALCULER LE RENDEMENT ================= */}
      {step === 'etape-1' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Étape 1 · Apprendre à calculer le rendement — {currentRayon.familyName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculez les <strong>10 rendements</strong> à partir du <strong>CA HT</strong> et du <strong>linéaire développé</strong>. Virgule ou point acceptés, arrondis à l’unité tolérés.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRdtTip((v) => !v)}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showRdtTip ? 'Masquer la formule' : 'Afficher la formule'}
              </button>
              <button
                type="button"
                onClick={revealStep1}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                Corrigé
              </button>
              <button
                type="button"
                onClick={verifyStep1}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Vérifier ({step1ValidCount}/10)
              </button>
            </div>
          </div>

          {showRdtTip && (
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-950 flex flex-wrap items-center gap-2">
              <span className="font-bold">Formule :</span>
              <span className="font-mono">Rendement = CA HT ÷ Linéaire développé (€ / mld)</span>
            </div>
          )}

          <div className="space-y-2">
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-slate-100/90 border-b border-slate-200 text-xs sm:text-sm text-slate-800">
                    <th className="text-left font-bold px-4 py-3 whitespace-nowrap">Produit</th>
                    <th className="text-center font-bold px-3 py-3 whitespace-nowrap">CA HT</th>
                    <th className="text-center font-bold px-3 py-3 whitespace-nowrap text-blue-700">
                      Linéaire développé (mld*)
                    </th>
                    <th className="text-center font-bold px-3 py-3 whitespace-nowrap bg-emerald-100/80 text-emerald-950">
                      Rendement (€ / mld)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentRayon.products.map((p) => {
                    const key = `${stateKey}-${p.id}`;
                    const st = rdtChecked[key];
                    const ok = st === 'exact' || st === 'rounded';
                    return (
                      <tr key={p.id} className="border-b last:border-b-0 border-slate-100">
                        <td className="px-4 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                          {p.name}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono tabular-nums text-slate-800 whitespace-nowrap">
                          {formatEuro(p.ca, 0)}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                          {formatLinear(p.lineaire)} mld
                        </td>
                        <td className="px-3 py-2 bg-emerald-50/60">
                          <div className="flex items-center justify-center gap-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={rdtInputs[key] ?? ''}
                              onChange={(e) => {
                                setRdtInputs((prev) => ({ ...prev, [key]: e.target.value }));
                                if (rdtChecked[key]) {
                                  setRdtChecked((prev) => {
                                    const next = { ...prev };
                                    delete next[key];
                                    return next;
                                  });
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') verifyStep1();
                              }}
                              placeholder="0"
                              aria-label={`Rendement ${p.name}`}
                              className={`w-32 bg-white border rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                                ok
                                  ? 'border-emerald-500 text-emerald-950'
                                  : st === 'wrong'
                                  ? 'border-rose-500 text-rose-900'
                                  : 'border-slate-300'
                              }`}
                            />
                            {ok && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {st === 'wrong' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                          </div>
                          {st === 'wrong' && (
                            <p className="text-[11px] text-rose-700 text-center mt-0.5">
                              Indice : {formatEuro(p.ca, 0)} ÷ {formatLinear(p.lineaire)} mld
                            </p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs italic text-slate-600 px-1">*mld : mètre linéaire développé</p>
          </div>

          {step1AllCorrect && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-emerald-950 font-medium">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Bravo ! Les 10 calculs de rendement sont corrects.</span>
              </div>
              <button
                type="button"
                onClick={() => setStep('etape-2')}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-pink-600 text-white hover:bg-pink-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                Étape 2 : Calculer la rentabilité
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ================= ÉTAPE 2 : CALCULER LA RENTABILITÉ ================= */}
      {step === 'etape-2' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Étape 2 · Apprendre à calculer la rentabilité — {currentRayon.familyName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculez les <strong>10 rentabilités</strong> à partir de la <strong>Marge brute HT</strong> et du <strong>linéaire développé</strong>. Virgule ou point acceptés, arrondis à l’unité tolérés.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRtbTip((v) => !v)}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showRtbTip ? 'Masquer la formule' : 'Afficher la formule'}
              </button>
              <button
                type="button"
                onClick={revealStep2}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                Corrigé
              </button>
              <button
                type="button"
                onClick={verifyStep2}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-pink-600 text-white hover:bg-pink-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Vérifier ({step2ValidCount}/10)
              </button>
            </div>
          </div>

          {showRtbTip && (
            <div className="bg-pink-50/80 border border-pink-200 rounded-xl px-4 py-3 text-sm text-pink-950 flex flex-wrap items-center gap-2">
              <span className="font-bold">Formule :</span>
              <span className="font-mono">
                Rentabilité = Marge brute HT ÷ Linéaire développé (€ / mld)
              </span>
            </div>
          )}

          <div className="space-y-2">
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-slate-100/90 border-b border-slate-200 text-xs sm:text-sm text-slate-800">
                    <th className="text-left font-bold px-4 py-3 whitespace-nowrap">Produit</th>
                    <th className="text-center font-bold px-3 py-3 whitespace-nowrap">
                      Marge brute HT
                    </th>
                    <th className="text-center font-bold px-3 py-3 whitespace-nowrap text-blue-700">
                      Linéaire développé (mld*)
                    </th>
                    <th className="text-center font-bold px-3 py-3 whitespace-nowrap bg-pink-100/80 text-pink-950">
                      Rentabilité (€ / mld)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentRayon.products.map((p) => {
                    const key = `${stateKey}-${p.id}`;
                    const st = rtbChecked[key];
                    const ok = st === 'exact' || st === 'rounded';
                    return (
                      <tr key={p.id} className="border-b last:border-b-0 border-slate-100">
                        <td className="px-4 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                          {p.name}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono tabular-nums text-slate-800 whitespace-nowrap">
                          {formatEuro(p.marge, 0)}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                          {formatLinear(p.lineaire)} mld
                        </td>
                        <td className="px-3 py-2 bg-pink-50/60">
                          <div className="flex items-center justify-center gap-1.5">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={rtbInputs[key] ?? ''}
                              onChange={(e) => {
                                setRtbInputs((prev) => ({ ...prev, [key]: e.target.value }));
                                if (rtbChecked[key]) {
                                  setRtbChecked((prev) => {
                                    const next = { ...prev };
                                    delete next[key];
                                    return next;
                                  });
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') verifyStep2();
                              }}
                              placeholder="0"
                              aria-label={`Rentabilité ${p.name}`}
                              className={`w-32 bg-white border rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                                ok
                                  ? 'border-emerald-500 text-emerald-950'
                                  : st === 'wrong'
                                  ? 'border-rose-500 text-rose-900'
                                  : 'border-slate-300'
                              }`}
                            />
                            {ok && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {st === 'wrong' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                          </div>
                          {st === 'wrong' && (
                            <p className="text-[11px] text-rose-700 text-center mt-0.5">
                              Indice : {formatEuro(p.marge, 0)} ÷ {formatLinear(p.lineaire)} mld
                            </p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs italic text-slate-600 px-1">*mld : mètre linéaire développé</p>
          </div>

          {step2AllCorrect && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-emerald-950 font-medium">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Bravo ! Les 10 calculs de rentabilité sont corrects.</span>
              </div>
              <button
                type="button"
                onClick={() => setStep('etape-3')}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                Étape 3 : Comparer et choisir
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ================= ÉTAPE 3 : COMPARER ET FAIRE DES CHOIX ================= */}
      {step === 'etape-3' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Étape 3 · Comparer rendement et rentabilité et faire des choix — {currentRayon.familyName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparez chaque produit aux <strong>moyennes du rayon</strong> affichées en bas du tableau pour décider s’il faut augmenter, maintenir ou réduire son linéaire développé.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={revealStep3}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                Choix conseillés & classement
              </button>
              <button
                type="button"
                onClick={verifyStep3}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Vérifier mes choix
              </button>
            </div>
          </div>

          {renderCalculatedTable()}

          <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl px-4 py-3 text-xs text-indigo-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-600 shrink-0" />
              Méthode pour vous positionner grâce aux moyennes du rayon :
            </p>
            <ul className="list-disc pl-6 space-y-0.5 leading-relaxed">
              <li>
                <strong>Augmenter :</strong> les 2 indicateurs sont <strong>≥ à la moyenne</strong> (rendement ≥ {formatNumber(currentRayon.avgRdt)} € / mld <strong>et</strong> rentabilité ≥ {formatNumber(currentRayon.avgRtb)} € / mld).
              </li>
              <li>
                <strong>Maintenir :</strong> résultats <strong>contrastés</strong> (un indicateur ≥ à la moyenne, l’autre &lt; à la moyenne).
              </li>
              <li>
                <strong>Réduire :</strong> les 2 indicateurs sont <strong>&lt; à la moyenne</strong> (en réduisant prudemment pour éviter les ruptures de stock).
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {sortedProducts.map((p) => {
              const key = `${stateKey}-${p.id}`;
              const selected = shelfChoices[key];
              const expected = currentRayon.decisions[p.id];
              const ok = selected === expected.choice;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                    isStep3Checked
                      ? ok
                        ? 'bg-emerald-50/40 border-emerald-300'
                        : 'bg-rose-50/40 border-rose-300'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="font-bold text-sm text-slate-900">{p.name}</div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono tabular-nums">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold">
                        {formatNumber(p.rdt)} € / mld
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-pink-50 text-pink-900 border border-pink-200 font-semibold">
                        {formatNumber(p.rtb)} € / mld
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {CHOICE_OPTIONS.map((opt) => {
                      const active = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setShelfChoices((prev) => ({ ...prev, [key]: opt.id }));
                            setChoicesChecked((prev) => ({ ...prev, [stateKey]: false }));
                          }}
                          className={`px-2 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? opt.activeClass
                              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {showStep3Feedback && (
                    <p
                      className={`text-[11px] leading-relaxed flex items-start gap-1.5 ${
                        ok ? 'text-emerald-900' : 'text-rose-900'
                      }`}
                    >
                      {ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>
                        {!ok && <strong>Conseillé : {CHOICE_FULL_LABELS[expected.choice]}. </strong>}
                        {expected.reason}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Classement corrigé par groupe (affiché après vérification ou clic sur Corrigé) */}
          {showStep3Feedback && (
            <div className="border-t border-slate-200 pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Classement récapitulatif des 10 produits (classés par rentabilité décroissante)
                </h4>
                <span className="text-xs font-mono text-slate-600">
                  Moyennes : {formatNumber(currentRayon.avgRdt)} € / mld · {formatNumber(currentRayon.avgRtb)} € / mld
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2">
                  <p className="text-xs font-bold text-emerald-950">
                    1. À envisager d’augmenter ({rankedGroups.augmenter.length})
                  </p>
                  <p className="text-[11px] text-emerald-900/80">
                    Rendement ≥ moy. ET rentabilité ≥ moy.
                  </p>
                  {rankedGroups.augmenter.length === 0 ? (
                    <p className="text-xs italic text-slate-500">Aucun produit dans ce groupe.</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs">
                      {rankedGroups.augmenter.map((p) => (
                        <li
                          key={p.id}
                          className="bg-white/90 border border-emerald-200/80 rounded-lg px-2.5 py-1.5 flex flex-col"
                        >
                          <span className="font-bold text-slate-900">{p.name}</span>
                          <span className="font-mono text-[11px] text-slate-600">
                            {formatNumber(p.rdt)} / {formatNumber(p.rtb)} € / mld
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 space-y-2">
                  <p className="text-xs font-bold text-indigo-950">
                    2. À maintenir / ajuster ({rankedGroups.maintenir.length})
                  </p>
                  <p className="text-[11px] text-indigo-900/80">
                    1 indicateur ≥ moy., l’autre &lt; moy.
                  </p>
                  {rankedGroups.maintenir.length === 0 ? (
                    <p className="text-xs italic text-slate-500">Aucun produit dans ce groupe.</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs">
                      {rankedGroups.maintenir.map((p) => {
                        const rdtHigh = p.rdt >= currentRayon.avgRdt;
                        return (
                          <li
                            key={p.id}
                            className="bg-white/90 border border-indigo-200/80 rounded-lg px-2.5 py-1.5 flex flex-col"
                          >
                            <span className="font-bold text-slate-900">{p.name}</span>
                            <span className="font-mono text-[11px] text-slate-600">
                              {formatNumber(p.rdt)} ({rdtHigh ? '≥ moy.' : '< moy.'}) · {formatNumber(p.rtb)} ({rdtHigh ? '< moy.' : '≥ moy.'})
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2">
                  <p className="text-xs font-bold text-amber-950">
                    3. À envisager de réduire ({rankedGroups.reduire.length})
                  </p>
                  <p className="text-[11px] text-amber-900/80">
                    Rendement &lt; moy. ET rentabilité &lt; moy.
                  </p>
                  {rankedGroups.reduire.length === 0 ? (
                    <p className="text-xs italic text-slate-500">Aucun produit dans ce groupe.</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs">
                      {rankedGroups.reduire.map((p) => (
                        <li
                          key={p.id}
                          className="bg-white/90 border border-amber-200/80 rounded-lg px-2.5 py-1.5 flex flex-col"
                        >
                          <span className="font-bold text-slate-900">{p.name}</span>
                          <span className="font-mono text-[11px] text-slate-600">
                            {formatNumber(p.rdt)} / {formatNumber(p.rtb)} € / mld
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {isStep3Checked && step3AllCorrect && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-emerald-950 font-medium">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Très bon raisonnement ! Vos 10 choix de linéaire sont cohérents avec les moyennes.</span>
              </div>
              <button
                type="button"
                onClick={() => setStep('etape-4')}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                Étape 4 : Analyse et préconisations
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ================= ÉTAPE 4 : ANALYSE ET PRÉCONISATIONS ================= */}
      {step === 'etape-4' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Étape 4 · Analyse et préconisations — {currentRayon.familyName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tout est déjà calculé dans le tableau : concentrez-vous sur les constats chiffrés et proposez des préconisations commerciales adaptées.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowModel((prev) => ({ ...prev, [stateKey]: !prev[stateKey] }))}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                {showModel[stateKey] ? 'Masquer le corrigé' : 'Voir le corrigé type'}
              </button>
              <button
                type="button"
                onClick={verifyStep4}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Vérifier mon analyse
              </button>
            </div>
          </div>

          {renderCalculatedTable()}

          {/* 3 quick Constats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className={`rounded-xl border p-4 space-y-2.5 ${
                isStep4Checked
                  ? q1Ok
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : 'bg-rose-50/50 border-rose-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <p className="text-xs font-bold text-slate-900">
                Constat 1 · Meilleur <span className="text-emerald-700">rendement</span> (€ / mld)
              </p>
              <select
                value={pickRdt[stateKey] ?? ''}
                onChange={(e) => {
                  setPickRdt((prev) => ({ ...prev, [stateKey]: e.target.value }));
                  setAnalysisChecked((prev) => ({ ...prev, [stateKey]: false }));
                }}
                aria-label="Produit au meilleur rendement"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="">Choisir un produit…</option>
                {currentRayon.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {isStep4Checked && (
                <p
                  className={`text-xs font-medium flex items-center gap-1.5 ${
                    q1Ok ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {q1Ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {q1Ok
                    ? 'Exact !'
                    : `Attendu : ${currentRayon.products.find((p) => p.id === currentRayon.bestRdtId)?.name}`}
                </p>
              )}
            </div>

            <div
              className={`rounded-xl border p-4 space-y-2.5 ${
                isStep4Checked
                  ? q2Ok
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : 'bg-rose-50/50 border-rose-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <p className="text-xs font-bold text-slate-900">
                Constat 2 · Meilleure <span className="text-pink-700">rentabilité</span> (€ / mld)
              </p>
              <select
                value={pickRtb[stateKey] ?? ''}
                onChange={(e) => {
                  setPickRtb((prev) => ({ ...prev, [stateKey]: e.target.value }));
                  setAnalysisChecked((prev) => ({ ...prev, [stateKey]: false }));
                }}
                aria-label="Produit à la meilleure rentabilité"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer"
              >
                <option value="">Choisir un produit…</option>
                {currentRayon.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {isStep4Checked && (
                <p
                  className={`text-xs font-medium flex items-center gap-1.5 ${
                    q2Ok ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {q2Ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {q2Ok
                    ? 'Exact !'
                    : `Attendu : ${currentRayon.products.find((p) => p.id === currentRayon.bestRtbId)?.name}`}
                </p>
              )}
            </div>

            <div
              className={`rounded-xl border p-4 space-y-2.5 ${
                isStep4Checked
                  ? q3Ok
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : 'bg-rose-50/50 border-rose-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <p className="text-xs font-bold text-slate-900">
                Constat 3 · Plus faible <span className="text-amber-700">rentabilité</span> (€ / mld)
              </p>
              <select
                value={pickWorstRtb[stateKey] ?? ''}
                onChange={(e) => {
                  setPickWorstRtb((prev) => ({ ...prev, [stateKey]: e.target.value }));
                  setAnalysisChecked((prev) => ({ ...prev, [stateKey]: false }));
                }}
                aria-label="Produit à la plus faible rentabilité"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                <option value="">Choisir un produit…</option>
                {currentRayon.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {isStep4Checked && (
                <p
                  className={`text-xs font-medium flex items-center gap-1.5 ${
                    q3Ok ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {q3Ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {q3Ok
                    ? 'Exact !'
                    : `Attendu : ${currentRayon.products.find((p) => p.id === currentRayon.worstRtbId)?.name}`}
                </p>
              )}
            </div>
          </div>

          {/* Préconisation MCQ */}
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              isStep4Checked
                ? q4Ok
                  ? 'bg-emerald-50/50 border-emerald-300'
                  : 'bg-rose-50/50 border-rose-300'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <p className="text-sm font-bold text-slate-900">
              Préconisation · {currentRayon.recommendationQuestion}
            </p>
            <div className="space-y-2">
              {currentRayon.recommendationOptions.map((opt) => {
                const selected = pickReco[stateKey] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPickReco((prev) => ({ ...prev, [stateKey]: opt.id }));
                      setAnalysisChecked((prev) => ({ ...prev, [stateKey]: false }));
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold ring-1 ring-indigo-500'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {isStep4Checked && (
              <p
                className={`text-xs font-medium flex items-center gap-1.5 ${
                  q4Ok ? 'text-emerald-800' : 'text-rose-800'
                }`}
              >
                {q4Ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                {q4Ok
                  ? 'Bonne préconisation : la décision reste nuancée, évite les ruptures et prévoit un suivi des résultats.'
                  : 'À revoir : privilégiez une décision mesurée (éviter les ruptures, ajuster les commandes selon les ventes et vérifier les résultats ensuite).'}
              </p>
            )}
          </div>

          {/* Free-text synthesis */}
          <div className="space-y-2">
            <label
              htmlFor={`synthesis-${stateKey}`}
              className="text-sm font-bold text-slate-900 block"
            >
              Rédigez votre synthèse (facultatif — entraînement Bac Pro)
            </label>
            <textarea
              id={`synthesis-${stateKey}`}
              rows={3}
              value={studentText[stateKey] ?? ''}
              onChange={(e) => setStudentText((prev) => ({ ...prev, [stateKey]: e.target.value }))}
              placeholder="Analyse/Constat : ... Préconisations : ..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
            />
          </div>

          {showModel[stateKey] && (
            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-5 space-y-3">
              <p className="text-sm font-bold text-amber-950 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                Correction type (Analyse / Préconisations)
              </p>
              <div className="space-y-1">
                <p className="text-sm font-bold text-amber-950">Analyse/Constat :</p>
                <ul className="list-disc pl-5 text-sm text-amber-950/90 leading-relaxed">
                  <li>{currentRayon.modelConstat}</li>
                </ul>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-amber-950">Préconisations :</p>
                <ul className="list-disc pl-5 text-sm text-amber-950/90 leading-relaxed">
                  <li>{currentRayon.modelPreconisation}</li>
                </ul>
              </div>
            </div>
          )}

          {isStep4Checked && step4AllCorrect && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-emerald-950 font-medium">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  Analyse complète et juste ! Cliquez sur « Nouvelle série de produits aléatoires » pour vous réentraîner.
                </span>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
