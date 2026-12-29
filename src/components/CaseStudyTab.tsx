import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { MERCH_ACTIONS } from '../data/retailData';
import {
  calcRendement,
  calcRentabilite,
  checkNumericAnswer,
  CheckStatus,
  formatEuro,
  formatLinear,
  formatNumber,
} from '../utils/formatAndMath';
import { ComparisonBars } from './ComparisonBars';

interface CaseStudyTabProps {
  onCaseValidated: () => void;
}

type MerchActionId = 'augmenter' | 'maintenir' | 'reduire';

interface CaseFamilyItem {
  name: string;
  code: string;
  bg: string;
  border: string;
  band: string;
}

interface CaseFamily {
  familyName: string;
  items: CaseFamilyItem[];
}

interface GeneratedCaseProduct extends CaseFamilyItem {
  id: string;
  ca: number;
  marge: number;
  lineaire: number;
  rdt: number;
  rtb: number;
  recommendedAction: MerchActionId;
  explanation: string;
}

interface GeneratedCaseStudy {
  familyName: string;
  products: GeneratedCaseProduct[];
  totalLin: number;
  avgRdt: number;
  avgRtb: number;
  bestRdt: GeneratedCaseProduct;
  bestRtb: GeneratedCaseProduct;
  worstRtb: GeneratedCaseProduct;
  modelConstat: string;
  modelPreconisation: string;
}

const CASE_FAMILIES: CaseFamily[] = [
  {
    familyName: 'Conserves de légumes',
    items: [
      { name: 'Haricots verts extra-fins', code: 'HV', bg: '#DCFCE7', border: '#15803D', band: '#16A34A' },
      { name: 'Maïs doux en grains', code: 'MA', bg: '#FEF9C3', border: '#A16207', band: '#EAB308' },
      { name: 'Macédoine de légumes', code: 'MC', bg: '#FFEDD5', border: '#C2410C', band: '#EA580C' },
      { name: 'Petits pois & carottes', code: 'PP', bg: '#ECFCCB', border: '#4D7C0F', band: '#65A30D' },
      { name: 'Carottes en rondelles', code: 'CR', bg: '#FFEDD5', border: '#C2410C', band: '#F97316' },
    ],
  },
  {
    familyName: 'Épicerie sucrée & petit-déjeuner',
    items: [
      { name: 'Tablettes chocolat noir', code: 'CH', bg: '#F5F5F4', border: '#57534E', band: '#78350F' },
      { name: 'Biscuits sablés pur beurre', code: 'BS', bg: '#FEF3C7', border: '#B45309', band: '#D97706' },
      { name: 'Céréales croustillantes', code: 'CE', bg: '#E0F2FE', border: '#0369A1', band: '#0284C7' },
      { name: 'Confiture de fraises', code: 'CF', bg: '#FFE4E6', border: '#9F1239', band: '#E11D48' },
      { name: 'Pâte à tartiner noisettes', code: 'PT', bg: '#F5F5F4', border: '#57534E', band: '#92400E' },
    ],
  },
  {
    familyName: 'Boissons sans alcool',
    items: [
      { name: 'Eau minérale plate 1,5 L', code: 'EP', bg: '#E0F2FE', border: '#0284C7', band: '#0EA5E9' },
      { name: 'Pur jus d’orange 1 L', code: 'JO', bg: '#FFEDD5', border: '#C2410C', band: '#F97316' },
      { name: 'Soda cola classique', code: 'SC', bg: '#FEE2E2', border: '#991B1B', band: '#DC2626' },
      { name: 'Thé glacé pêche', code: 'TG', bg: '#FEF3C7', border: '#B45309', band: '#F59E0B' },
      { name: 'Sirop de menthe verte', code: 'SM', bg: '#DCFCE7', border: '#15803D', band: '#16A34A' },
    ],
  },
  {
    familyName: 'Hygiène & soin corporel',
    items: [
      { name: 'Shampoing doux familial', code: 'SH', bg: '#E0E7FF', border: '#3730A3', band: '#4F46E5' },
      { name: 'Gel douche amande douce', code: 'GD', bg: '#FCE7F3', border: '#9D174D', band: '#DB2777' },
      { name: 'Dentifrice blancheur', code: 'DN', bg: '#CCFBF1', border: '#0F766E', band: '#0D9488' },
      { name: 'Déodorant bille frais', code: 'DE', bg: '#E0F2FE', border: '#0369A1', band: '#0284C7' },
      { name: 'Crème hydratante mains', code: 'CM', bg: '#F3E8FF', border: '#6B21A8', band: '#9333EA' },
    ],
  },
  {
    familyName: 'Produits laitiers & frais',
    items: [
      { name: 'Yaourts nature brassés', code: 'YN', bg: '#F1F5F9', border: '#475569', band: '#64748B' },
      { name: 'Fromage blanc lissé 1 kg', code: 'FB', bg: '#E0F2FE', border: '#0369A1', band: '#0284C7' },
      { name: 'Crèmes dessert chocolat', code: 'CD', bg: '#F5F5F4', border: '#57534E', band: '#78350F' },
      { name: 'Beurre doux demi-sel', code: 'BR', bg: '#FEF9C3', border: '#A16207', band: '#EAB308' },
      { name: 'Crème fraîche épaisse', code: 'CF', bg: '#FFF7ED', border: '#C2410C', band: '#EA580C' },
    ],
  },
  {
    familyName: 'Entretien & maison',
    items: [
      { name: 'Lessive liquide couleurs', code: 'LS', bg: '#E0E7FF', border: '#3730A3', band: '#4F46E5' },
      { name: 'Liquide vaisselle citron', code: 'LV', bg: '#FEF9C3', border: '#A16207', band: '#CA8A04' },
      { name: 'Tablettes lave-vaisselle', code: 'TL', bg: '#CCFBF1', border: '#0F766E', band: '#0D9488' },
      { name: 'Spray vitres sans traces', code: 'SV', bg: '#E0F2FE', border: '#0369A1', band: '#0284C7' },
      { name: 'Essuie-tout absorbant', code: 'ET', bg: '#F3E8FF', border: '#6B21A8', band: '#9333EA' },
    ],
  },
];

const LINEAR_POOL = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5];

const round2 = (n: number) => Math.round(n * 100) / 100;

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateCaseStudy(seed: number): GeneratedCaseStudy {
  const family = CASE_FAMILIES[seed % CASE_FAMILIES.length];
  // Guarantee varied shelf lengths across the 5 products
  const distinctLinears = shuffleArray(LINEAR_POOL).slice(0, 5);
  const usedRdt = new Set<number>();
  const usedRtb = new Set<number>();

  const draft = family.items.map((item, idx) => {
    const lineaire = distinctLinears[idx];
    let ca = 0;
    let marge = 0;
    let rdt = 0;
    let rtb = 0;

    for (let attempt = 0; attempt < 30; attempt++) {
      const rdtTarget = (Math.floor(Math.random() * 22) + 8) * 100; // 800..2900 €/mld
      const rtbRate = 0.14 + Math.random() * 0.4; // 14%..54%
      ca = Math.round((rdtTarget * lineaire) / 10) * 10;
      marge = Math.max(50, Math.round((ca * rtbRate) / 10) * 10);
      rdt = round2(calcRendement(ca, lineaire));
      rtb = round2(calcRentabilite(marge, lineaire));
      if (!usedRdt.has(Math.round(rdt)) && !usedRtb.has(Math.round(rtb))) break;
    }

    usedRdt.add(Math.round(rdt));
    usedRtb.add(Math.round(rtb));

    return {
      ...item,
      id: `case-${idx}`,
      ca,
      marge,
      lineaire,
      rdt,
      rtb,
    };
  });

  const totalLin = round2(draft.reduce((acc, p) => acc + p.lineaire, 0));
  const avgRdt = round2(draft.reduce((acc, p) => acc + p.rdt, 0) / draft.length);
  const avgRtb = round2(draft.reduce((acc, p) => acc + p.rtb, 0) / draft.length);

  const products: GeneratedCaseProduct[] = draft.map((p) => {
    const rdtAbove = p.rdt >= avgRdt;
    const rtbAbove = p.rtb >= avgRtb;
    let recommendedAction: MerchActionId = 'maintenir';
    let explanation = '';

    if (rdtAbove && rtbAbove) {
      recommendedAction = 'augmenter';
      explanation = `Rendement (${formatNumber(p.rdt)} € / mld ≥ ${formatNumber(avgRdt)} € / mld) et rentabilité (${formatNumber(p.rtb)} € / mld ≥ ${formatNumber(avgRtb)} € / mld) tous deux au-dessus de la moyenne du rayon. On peut envisager de lui attribuer davantage de linéaire développé et d’ajuster les commandes selon les ventes.`;
    } else if (!rdtAbove && !rtbAbove) {
      recommendedAction = 'reduire';
      explanation = `Rendement (${formatNumber(p.rdt)} € / mld < ${formatNumber(avgRdt)} € / mld) et rentabilité (${formatNumber(p.rtb)} € / mld < ${formatNumber(avgRtb)} € / mld) tous deux sous la moyenne du rayon. On peut envisager de réduire légèrement sa place, en évitant les ruptures de stock.`;
    } else if (rdtAbove && !rtbAbove) {
      recommendedAction = 'maintenir';
      explanation = `Résultats contrastés : rendement au-dessus de la moyenne (${formatNumber(p.rdt)} € / mld ≥ ${formatNumber(avgRdt)} € / mld), mais rentabilité sous la moyenne (${formatNumber(p.rtb)} € / mld < ${formatNumber(avgRtb)} € / mld). Mieux vaut maintenir son linéaire et travailler la marge.`;
    } else {
      recommendedAction = 'maintenir';
      explanation = `Résultats contrastés : rendement sous la moyenne (${formatNumber(p.rdt)} € / mld < ${formatNumber(avgRdt)} € / mld), mais rentabilité au-dessus de la moyenne (${formatNumber(p.rtb)} € / mld ≥ ${formatNumber(avgRtb)} € / mld). Mieux vaut maintenir ce produit rentable et dynamiser sa visibilité.`;
    }

    return {
      ...p,
      recommendedAction,
      explanation,
    };
  });

  const bestRdt = [...products].sort((a, b) => b.rdt - a.rdt)[0];
  const bestRtb = [...products].sort((a, b) => b.rtb - a.rtb)[0];
  const worstRtb = [...products].sort((a, b) => a.rtb - b.rtb)[0];

  const modelConstat = `Dans le rayon « ${family.familyName} » (${formatLinear(totalLin)} mld au total), la moyenne simple du rayon est de ${formatNumber(avgRdt)} € / mld en rendement et de ${formatNumber(avgRtb)} € / mld en rentabilité. « ${bestRdt.name} » réalise le meilleur rendement (${formatNumber(bestRdt.rdt)} € / mld) et « ${bestRtb.name} » obtient la meilleure rentabilité (${formatNumber(bestRtb.rtb)} € / mld). À l’inverse, « ${worstRtb.name} » affiche la rentabilité la plus faible (${formatNumber(worstRtb.rtb)} € / mld) sur ${formatLinear(worstRtb.lineaire)} mld.`;

  const modelPreconisation = `On peut envisager d’attribuer davantage de linéaire développé à « ${bestRtb.name} » (et aux références au-dessus des deux moyennes) et de réduire prudemment celui de « ${worstRtb.name} » (et des références sous les deux moyennes), en évitant les ruptures de stock. Les commandes seront ajustées selon les ventes et les stocks, puis on vérifiera les résultats après le changement.`;

  return {
    familyName: family.familyName,
    products,
    totalLin,
    avgRdt,
    avgRtb,
    bestRdt,
    bestRtb,
    worstRtb,
    modelConstat,
    modelPreconisation,
  };
}

function ProductBadge({ item }: { item: CaseFamilyItem }) {
  return (
    <div
      style={{
        backgroundColor: item.bg,
        borderColor: item.border,
      }}
      className="w-8 h-9 rounded-md border shrink-0 overflow-hidden flex flex-col items-center justify-between"
      aria-hidden="true"
    >
      <div style={{ backgroundColor: item.band }} className="w-full h-2.5" />
      <span className="text-[10px] font-bold text-slate-900 pb-1.5 leading-none">
        {item.code}
      </span>
    </div>
  );
}

export function CaseStudyTab({ onCaseValidated }: CaseStudyTabProps) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * CASE_FAMILIES.length));
  const [rdtInputs, setRdtInputs] = useState<Record<string, string>>({});
  const [rtbInputs, setRtbInputs] = useState<Record<string, string>>({});
  const [rdtStatus, setRdtStatus] = useState<Record<string, CheckStatus>>({});
  const [rtbStatus, setRtbStatus] = useState<Record<string, CheckStatus>>({});
  const [avgRdtInput, setAvgRdtInput] = useState('');
  const [avgRtbInput, setAvgRtbInput] = useState('');
  const [avgRdtStatus, setAvgRdtStatus] = useState<CheckStatus | undefined>(undefined);
  const [avgRtbStatus, setAvgRtbStatus] = useState<CheckStatus | undefined>(undefined);
  const [actions, setActions] = useState<Record<string, string>>({});
  const [actionsChecked, setActionsChecked] = useState(false);
  const [analysisText, setAnalysisText] = useState('');
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [showFormulaTip, setShowFormulaTip] = useState(false);

  const study = useMemo(() => generateCaseStudy(seed), [seed]);

  const clearInputs = () => {
    setRdtInputs({});
    setRtbInputs({});
    setRdtStatus({});
    setRtbStatus({});
    setAvgRdtInput('');
    setAvgRtbInput('');
    setAvgRdtStatus(undefined);
    setAvgRtbStatus(undefined);
    setActions({});
    setActionsChecked(false);
    setAnalysisText('');
    setShowModelAnswer(false);
  };

  const generateNewCase = () => {
    setSeed((s) => s + 1);
    clearInputs();
  };

  const verifyTable = () => {
    const nextRdt: Record<string, CheckStatus> = {};
    const nextRtb: Record<string, CheckStatus> = {};
    let allOk = true;
    study.products.forEach((p) => {
      const s1 = checkNumericAnswer(rdtInputs[p.id] ?? '', p.rdt);
      const s2 = checkNumericAnswer(rtbInputs[p.id] ?? '', p.rtb);
      nextRdt[p.id] = s1;
      nextRtb[p.id] = s2;
      if ((s1 !== 'exact' && s1 !== 'rounded') || (s2 !== 'exact' && s2 !== 'rounded')) {
        allOk = false;
      }
    });
    const avgS1 = checkNumericAnswer(avgRdtInput, study.avgRdt);
    const avgS2 = checkNumericAnswer(avgRtbInput, study.avgRtb);
    if ((avgS1 !== 'exact' && avgS1 !== 'rounded') || (avgS2 !== 'exact' && avgS2 !== 'rounded')) {
      allOk = false;
    }
    setRdtStatus(nextRdt);
    setRtbStatus(nextRtb);
    setAvgRdtStatus(avgS1);
    setAvgRtbStatus(avgS2);
    if (allOk) onCaseValidated();
  };

  const revealTableCorrection = () => {
    const rIn: Record<string, string> = {};
    const mIn: Record<string, string> = {};
    const rSt: Record<string, CheckStatus> = {};
    const mSt: Record<string, CheckStatus> = {};
    study.products.forEach((p) => {
      rIn[p.id] = formatNumber(p.rdt).replace(/\s/g, '');
      mIn[p.id] = formatNumber(p.rtb).replace(/\s/g, '');
      rSt[p.id] = 'exact';
      mSt[p.id] = 'exact';
    });
    setRdtInputs(rIn);
    setRtbInputs(mIn);
    setRdtStatus(rSt);
    setRtbStatus(mSt);
    setAvgRdtInput(formatNumber(study.avgRdt).replace(/\s/g, ''));
    setAvgRtbInput(formatNumber(study.avgRtb).replace(/\s/g, ''));
    setAvgRdtStatus('exact');
    setAvgRtbStatus('exact');
  };

  const avgRdtOk = avgRdtStatus === 'exact' || avgRdtStatus === 'rounded';
  const avgRtbOk = avgRtbStatus === 'exact' || avgRtbStatus === 'rounded';

  const tableAllCorrect =
    study.products.every((p) => {
      const s1 = rdtStatus[p.id];
      const s2 = rtbStatus[p.id];
      return (s1 === 'exact' || s1 === 'rounded') && (s2 === 'exact' || s2 === 'rounded');
    }) &&
    avgRdtOk &&
    avgRtbOk;

  const correctActionsCount = study.products.filter(
    (p) => actions[p.id] === p.recommendedAction
  ).length;

  return (
    <div className="space-y-8">
      {/* Header card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Étude de cas : le rayon « {study.familyName} »
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Calculez le rendement, la rentabilité et leurs moyennes pour les 5 produits du rayon, visualisez la place occupée sur la gondole, puis rédigez vos préconisations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={generateNewCase}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Nouvelle étude de cas
          </button>
          <button
            type="button"
            onClick={clearInputs}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </section>

      {/* Step 1: Random Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              1. Déterminez le rendement et la rentabilité du rayon « {study.familyName} »
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Complétez les colonnes vertes (Rendement) et roses (Rentabilité), puis calculez la moyenne de chacune sur la dernière ligne avant de vérifier.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => setShowFormulaTip((v) => !v)}
              className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Rappel formules
            </button>
            <button
              type="button"
              onClick={revealTableCorrection}
              className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              Corrigé du tableau
            </button>
            <button
              type="button"
              onClick={verifyTable}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Vérifier le tableau
            </button>
          </div>
        </div>

        {showFormulaTip && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs font-mono">
            <div className="text-emerald-900">
              <strong>Rendement</strong> = CA HT ÷ Linéaire développé (€ / mld)
            </div>
            <div className="text-pink-900">
              <strong>Rentabilité</strong> = Marge brute HT ÷ Linéaire développé (€ / mld)
            </div>
          </div>
        )}

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-xs text-slate-700">
                <th className="text-left font-semibold px-4 py-3">Produit</th>
                <th className="text-right font-semibold px-3 py-3">CA HT</th>
                <th className="text-right font-semibold px-3 py-3">Marge brute HT</th>
                <th className="text-right font-semibold px-3 py-3 text-blue-700 whitespace-nowrap">
                  Linéaire développé (mld*)
                </th>
                <th className="text-center font-semibold px-3 py-3 bg-emerald-100/70 text-emerald-950">
                  Rendement (€ / mld)
                </th>
                <th className="text-center font-semibold px-3 py-3 bg-pink-100/70 text-pink-950">
                  Rentabilité (€ / mld)
                </th>
              </tr>
            </thead>
            <tbody>
              {study.products.map((p) => {
                const s1 = rdtStatus[p.id];
                const s2 = rtbStatus[p.id];
                const ok1 = s1 === 'exact' || s1 === 'rounded';
                const ok2 = s2 === 'exact' || s2 === 'rounded';
                return (
                  <tr key={p.id} className="border-b border-slate-200 last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <ProductBadge item={p} />
                        <span className="font-semibold text-slate-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                      {formatEuro(p.ca, 0)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                      {formatEuro(p.marge, 0)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                      {formatLinear(p.lineaire)} mld
                    </td>
                    <td className="px-3 py-3 bg-emerald-50/45">
                      <div className="flex items-center gap-1.5 justify-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={rdtInputs[p.id] ?? ''}
                          onChange={(e) => {
                            setRdtInputs((prev) => ({ ...prev, [p.id]: e.target.value }));
                            setRdtStatus((prev) => {
                              const next = { ...prev };
                              delete next[p.id];
                              return next;
                            });
                          }}
                          placeholder="0"
                          aria-label={`Rendement ${p.name}`}
                          className={`w-28 bg-white border rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                            ok1
                              ? 'border-emerald-500 text-emerald-950'
                              : s1 === 'wrong'
                              ? 'border-rose-500 text-rose-900'
                              : 'border-slate-300'
                          }`}
                        />
                        {ok1 && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {s1 === 'wrong' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </div>
                    </td>
                    <td className="px-3 py-3 bg-pink-50/45">
                      <div className="flex items-center gap-1.5 justify-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={rtbInputs[p.id] ?? ''}
                          onChange={(e) => {
                            setRtbInputs((prev) => ({ ...prev, [p.id]: e.target.value }));
                            setRtbStatus((prev) => {
                              const next = { ...prev };
                              delete next[p.id];
                              return next;
                            });
                          }}
                          placeholder="0"
                          aria-label={`Rentabilité ${p.name}`}
                          className={`w-28 bg-white border rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                            ok2
                              ? 'border-emerald-500 text-emerald-950'
                              : s2 === 'wrong'
                              ? 'border-rose-500 text-rose-900'
                              : 'border-slate-300'
                          }`}
                        />
                        {ok2 && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {s2 === 'wrong' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Summary / Average row: editable Rendement & Rentabilité averages only */}
              <tr className="bg-slate-50 border-t-2 border-slate-300 font-semibold text-slate-900">
                <td colSpan={4} className="px-4 py-3 text-xs uppercase tracking-wide text-slate-700">
                  Moyenne du rayon (somme des 5 valeurs ÷ 5)
                </td>
                <td className="px-3 py-3 bg-emerald-50/70">
                  <div className="flex items-center gap-1.5 justify-center">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={avgRdtInput}
                      onChange={(e) => {
                        setAvgRdtInput(e.target.value);
                        setAvgRdtStatus(undefined);
                      }}
                      placeholder="0"
                      aria-label="Moyenne du rendement"
                      className={`w-28 bg-white border rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                        avgRdtOk
                          ? 'border-emerald-500 text-emerald-950'
                          : avgRdtStatus === 'wrong'
                          ? 'border-rose-500 text-rose-900'
                          : 'border-slate-300'
                      }`}
                    />
                    {avgRdtOk && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {avgRdtStatus === 'wrong' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                  </div>
                </td>
                <td className="px-3 py-3 bg-pink-50/70">
                  <div className="flex items-center gap-1.5 justify-center">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={avgRtbInput}
                      onChange={(e) => {
                        setAvgRtbInput(e.target.value);
                        setAvgRtbStatus(undefined);
                      }}
                      placeholder="0"
                      aria-label="Moyenne de la rentabilité"
                      className={`w-28 bg-white border rounded-lg px-2.5 py-1.5 text-right text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                        avgRtbOk
                          ? 'border-emerald-500 text-emerald-950'
                          : avgRtbStatus === 'wrong'
                          ? 'border-rose-500 text-rose-900'
                          : 'border-slate-300'
                      }`}
                    />
                    {avgRtbOk && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {avgRtbStatus === 'wrong' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs italic text-slate-600 px-1">
          *mld : mètre linéaire développé · Moyenne simple calculée sur les 5 produits du rayon (somme de la colonne ÷ 5).
        </p>

        {tableAllCorrect && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Tableau validé ! La moyenne du rayon est de <strong>{formatNumber(study.avgRdt)} € / mld</strong> en rendement et de <strong>{formatNumber(study.avgRtb)} € / mld</strong> en rentabilité. Passez maintenant à l’analyse ci-dessous.
            </span>
          </div>
        )}
      </section>

      {/* Step 2: Visual Diagnostic */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Visualisation du rayon actuel ({formatLinear(study.totalLin)} mld)
          </h3>
          <span className="text-xs text-slate-500">
            {tableAllCorrect
              ? 'Repérez la part de linéaire occupée face aux résultats par mld.'
              : 'Validez le tableau ci-dessus pour débloquer le graphique comparatif.'}
          </span>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-xl p-3">
          <div className="flex gap-1.5 pb-2 border-b-[6px] border-slate-400 overflow-x-auto">
            {study.products.map((p) => {
              const share = (p.lineaire / study.totalLin) * 100;
              return (
                <div
                  key={p.id}
                  style={{ flexGrow: p.lineaire, flexBasis: '0px' }}
                  className="min-w-[96px] bg-white border border-slate-200 rounded-lg p-2.5 text-center space-y-1.5"
                >
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">{p.name}</div>
                  <div className="flex justify-center">
                    <ProductBadge item={p} />
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums">
                    {formatLinear(p.lineaire)} mld ({formatNumber(share, 0)} %)
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {tableAllCorrect && (
          <ComparisonBars
            title="Comparaison des performances par rapport à la moyenne du rayon"
            unit="€ / mld"
            avgRendement={study.avgRdt}
            avgRentabilite={study.avgRtb}
            items={study.products.map((p) => ({
              id: p.id,
              label: p.name,
              rendement: p.rdt,
              rentabilite: p.rtb,
              sharePercent: (p.lineaire / study.totalLin) * 100,
            }))}
          />
        )}
      </section>

      {/* Step 3: Action Decision Matrix + Written Analysis */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              2. Analysez vos résultats et proposez des préconisations
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tableAllCorrect
                ? `Positionnez chaque produit par rapport aux moyennes du rayon (${formatNumber(study.avgRdt)} € / mld et ${formatNumber(study.avgRtb)} € / mld), puis rédigez votre synthèse.`
                : 'Positionnez chaque produit par rapport aux moyennes calculées dans le tableau ci-dessus, puis rédigez votre synthèse.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActionsChecked(true)}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer whitespace-nowrap shrink-0 no-print"
          >
            Vérifier mes décisions
          </button>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {study.products.map((p) => {
            const chosen = actions[p.id];
            const isCorrect = chosen === p.recommendedAction;
            return (
              <div key={p.id} className="p-4 bg-white space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ProductBadge item={p} />
                    <div>
                      <div className="text-sm font-bold text-slate-900">{p.name}</div>
                      <div className="text-xs font-mono text-slate-500 tabular-nums">
                        {formatLinear(p.lineaire)} mld · CA {formatEuro(p.ca, 0)} · Marge brute HT {formatEuro(p.marge, 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {MERCH_ACTIONS.map((opt) => {
                      const active = chosen === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setActions((prev) => ({ ...prev, [p.id]: opt.id }));
                            setActionsChecked(false);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {actionsChecked && (
                  <div
                    className={`rounded-lg p-3 text-xs leading-relaxed flex items-start gap-2 ${
                      isCorrect ? 'bg-emerald-50 text-emerald-950' : 'bg-amber-50 text-amber-950'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong>
                        {isCorrect
                          ? 'Bonne décision : '
                          : `Recommandation conseillée : ${MERCH_ACTIONS.find((a) => a.id === p.recommendedAction)?.label} — `}
                      </strong>
                      {p.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {actionsChecked && (
          <p className="text-xs font-mono font-semibold text-slate-700">
            Décisions justes : {correctActionsCount} / {study.products.length}
          </p>
        )}

        {/* Free-text analysis box */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="case-study-analysis" className="text-sm font-bold text-slate-900">
              Votre synthèse écrite
            </label>
            <button
              type="button"
              onClick={() => setShowModelAnswer((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 no-print"
            >
              <Eye className="w-3.5 h-3.5" />
              {showModelAnswer ? 'Masquer la correction type' : 'Comparer avec la correction type'}
            </button>
          </div>
          <textarea
            id="case-study-analysis"
            rows={4}
            value={analysisText}
            onChange={(e) => setAnalysisText(e.target.value)}
            placeholder="Analyse/Constat : ... Préconisations : ..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
          />

          {showModelAnswer && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2.5 text-sm text-amber-950 leading-relaxed">
              <p className="font-bold">Correction type proposée</p>
              <div className="space-y-1">
                <p className="font-bold">Analyse/Constat :</p>
                <ul className="list-disc pl-5">
                  <li>{study.modelConstat}</li>
                </ul>
              </div>
              <div className="space-y-1">
                <p className="font-bold">Préconisations :</p>
                <ul className="list-disc pl-5">
                  <li>{study.modelPreconisation}</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
