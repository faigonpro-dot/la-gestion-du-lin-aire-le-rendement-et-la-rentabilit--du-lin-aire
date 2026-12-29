import { useMemo, useState } from 'react';
import { AlertTriangle, Info, Lock, RotateCcw, Shuffle } from 'lucide-react';
import {
  CONSERVES_PRODUCTS,
  EPICERIE_SUCREE_PRODUCTS,
  LEGO_PRODUCTS,
  ShelfProduct,
} from '../data/retailData';
import {
  calcRendement,
  calcRentabilite,
  formatEuro,
  formatLinear,
  formatNumber,
  parseStudentNumber,
} from '../utils/formatAndMath';
import { ProductGraphic } from './ProductGraphic';
import { ComparisonBars } from './ComparisonBars';

type PresetId = 'lego' | 'conserves' | 'epicerie';
type EditableField = 'ca' | 'marge';

const REALISTIC_LINEAR_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5];

function cloneProducts(items: ShelfProduct[]): ShelfProduct[] {
  return items.map((item) => ({ ...item }));
}

function formatInputDraft(value: number): string {
  return String(value).replace('.', ',');
}

function buildDrafts(items: ShelfProduct[]): Record<string, Record<EditableField, string>> {
  const drafts: Record<string, Record<EditableField, string>> = {};
  for (const p of items) {
    drafts[p.id] = {
      ca: formatInputDraft(p.ca),
      marge: formatInputDraft(p.marge),
    };
  }
  return drafts;
}

export function SimulatorTab() {
  const [preset, setPreset] = useState<PresetId>('lego');
  const [products, setProducts] = useState<ShelfProduct[]>(() => cloneProducts(LEGO_PRODUCTS));
  const [drafts, setDrafts] = useState<Record<string, Record<EditableField, string>>>(() =>
    buildDrafts(LEGO_PRODUCTS)
  );

  const applyProducts = (nextItems: ShelfProduct[]) => {
    const cloned = cloneProducts(nextItems);
    setProducts(cloned);
    setDrafts(buildDrafts(cloned));
  };

  const loadPreset = (nextPreset: PresetId) => {
    setPreset(nextPreset);
    if (nextPreset === 'lego') applyProducts(LEGO_PRODUCTS);
    else if (nextPreset === 'conserves') applyProducts(CONSERVES_PRODUCTS);
    else applyProducts(EPICERIE_SUCREE_PRODUCTS);
  };

  const resetCurrent = () => {
    loadPreset(preset);
  };

  const randomizeFixedLinears = () => {
    const next = products.map((p) => {
      const candidates = REALISTIC_LINEAR_OPTIONS.filter((v) => v !== p.lineaire);
      const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? 1;
      return { ...p, lineaire: picked };
    });
    applyProducts(next);
  };

  const handleCellChange = (id: string, field: EditableField, rawValue: string) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { ca: '', marge: '' }),
        [field]: rawValue,
      },
    }));

    const parsed = parseStudentNumber(rawValue);
    if (parsed !== null && parsed >= 0) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, [field]: parsed } : p))
      );
    }
  };

  const handleCellBlur = (id: string, field: EditableField) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { ca: '', marge: '' }),
        [field]: formatInputDraft(product[field]),
      },
    }));
  };

  const rayonMetrics = useMemo(() => {
    const totalCa = products.reduce((sum, p) => sum + p.ca, 0);
    const totalMarge = products.reduce((sum, p) => sum + p.marge, 0);
    const totalLin = products.reduce((sum, p) => sum + p.lineaire, 0);
    const avgRendement = calcRendement(totalCa, totalLin);
    const avgRentabilite = calcRentabilite(totalMarge, totalLin);

    const enriched = products.map((p) => ({
      ...p,
      rendement: calcRendement(p.ca, p.lineaire),
      rentabilite: calcRentabilite(p.marge, p.lineaire),
      sharePct: totalLin > 0 ? (p.lineaire / totalLin) * 100 : 0,
    }));

    const validItems = enriched.filter((p) => p.lineaire > 0);
    const bestRdt = validItems.length > 0 ? [...validItems].sort((a, b) => b.rendement - a.rendement)[0] : undefined;
    const bestRtb = validItems.length > 0 ? [...validItems].sort((a, b) => b.rentabilite - a.rentabilite)[0] : undefined;
    const worstRtb = validItems.length > 0 ? [...validItems].sort((a, b) => a.rentabilite - b.rentabilite)[0] : undefined;
    const biggestCa = validItems.length > 0 ? [...validItems].sort((a, b) => b.ca - a.ca)[0] : undefined;
    const hasCaTrap =
      Boolean(biggestCa && bestRtb && biggestCa.id !== bestRtb.id && biggestCa.rentabilite < avgRentabilite);

    return {
      totalCa,
      totalMarge,
      totalLin,
      avgRendement,
      avgRentabilite,
      enriched,
      bestRdt,
      bestRtb,
      worstRtb,
      biggestCa,
      hasCaTrap,
    };
  }, [products]);

  return (
    <div className="space-y-6">
      {/* Compact formula reminder matching Présentation et cours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-5 py-4 overflow-x-auto">
          <div className="flex flex-nowrap items-center gap-2.5 text-[13px] text-slate-900 whitespace-nowrap">
            <span className="font-bold text-emerald-950 shrink-0">Rendement =</span>
            <span className="inline-flex flex-col items-center leading-snug text-center shrink-0">
              <span className="px-2 pb-0.5 border-b border-slate-700 font-semibold text-emerald-900 w-full">
                CA HT d’un produit (ou du rayon)
              </span>
              <span className="px-2 pt-0.5 text-slate-700">Linéaire développé du produit (ou du rayon)</span>
            </span>
          </div>
          <p className="mt-2 text-xs text-emerald-900/80">
            Chiffre d’affaires HT réalisé par mètre linéaire développé (<span className="font-mono font-semibold">€ / mld</span>).
          </p>
        </div>

        <div className="rounded-xl bg-pink-50/70 border border-pink-200 px-5 py-4 overflow-x-auto">
          <div className="flex flex-nowrap items-center gap-2.5 text-[13px] text-slate-900 whitespace-nowrap">
            <span className="font-bold text-pink-950 shrink-0">Rentabilité =</span>
            <span className="inline-flex flex-col items-center leading-snug text-center shrink-0">
              <span className="px-2 pb-0.5 border-b border-slate-700 font-semibold text-pink-900 w-full">
                Marge brute HT d’un produit (ou du rayon)
              </span>
              <span className="px-2 pt-0.5 text-slate-700">Linéaire développé du produit (ou du rayon)</span>
            </span>
          </div>
          <p className="mt-2 text-xs text-pink-900/80">
            Marge brute HT réalisée par mètre linéaire développé (<span className="font-mono font-semibold">€ / mld</span>).
          </p>
        </div>
      </div>

      {/* Scenario toolbar (100% rayon / linéaire développé) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-bold text-slate-900 mr-1">Exemple de linéaire :</span>
          {[
            { id: 'lego' as PresetId, label: 'Jouets Lego (cours)' },
            { id: 'conserves' as PresetId, label: 'Rayon Conserves' },
            { id: 'epicerie' as PresetId, label: 'Épicerie sucrée' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => loadPreset(opt.id)}
              className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                preset === opt.id
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={randomizeFixedLinears}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Modification aléatoire du linéaire développé
          </button>
          <button
            type="button"
            onClick={resetCurrent}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Main Sandbox: Directly Editable Table + Live Calculation Details + Gondola + Chart + Analysis */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        {/* Row 1: Full-width Directly Editable Table */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Tableau de simulation en direct
            </h2>
            <span className="text-xs text-slate-600">
              Modifiez le <strong>CA HT</strong> ou la <strong>Marge brute HT</strong> : le{' '}
              <strong className="text-blue-700">linéaire développé</strong> reste fixé (pour éviter les risques de rupture de stock liés à une baisse artificielle du rayon).
            </span>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/90 border-b border-slate-200 text-xs sm:text-sm text-slate-800">
                  <th className="text-left font-bold px-4 py-3 whitespace-nowrap">Produit</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap">CA HT (€)</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap">Marge brute HT (€)</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap bg-blue-50/70 text-blue-800">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Linéaire développé (mld*)
                    </span>
                  </th>
                  <th className="text-center font-bold px-4 py-3 whitespace-nowrap bg-emerald-100/80 text-emerald-950">
                    Rendement
                  </th>
                  <th className="text-center font-bold px-4 py-3 whitespace-nowrap bg-pink-100/80 text-pink-950">
                    Rentabilité
                  </th>
                </tr>
              </thead>
              <tbody>
                {rayonMetrics.enriched.map((item) => {
                  const rowDraft = drafts[item.id] ?? {
                    ca: formatInputDraft(item.ca),
                    marge: formatInputDraft(item.marge),
                  };

                  return (
                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          {item.name}
                        </span>
                      </td>

                      {/* Editable CA HT */}
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={rowDraft.ca}
                            onChange={(e) => handleCellChange(item.id, 'ca', e.target.value)}
                            onBlur={() => handleCellBlur(item.id, 'ca')}
                            aria-label={`CA HT de ${item.name}`}
                            className="w-24 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                          <span className="text-xs font-mono text-slate-500">€</span>
                        </div>
                      </td>

                      {/* Editable Marge brute HT */}
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={rowDraft.marge}
                            onChange={(e) => handleCellChange(item.id, 'marge', e.target.value)}
                            onBlur={() => handleCellBlur(item.id, 'marge')}
                            aria-label={`Marge brute HT de ${item.name}`}
                            className="w-24 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                          <span className="text-xs font-mono text-slate-500">€</span>
                        </div>
                      </td>

                      {/* Fixed Linéaire développé (read-only) */}
                      <td className="px-4 py-3 text-center font-mono tabular-nums font-semibold bg-blue-50/40 text-blue-800 whitespace-nowrap">
                        {formatLinear(item.lineaire)} mld
                      </td>

                      {/* Computed Rendement */}
                      <td className="px-4 py-3 text-center font-mono tabular-nums font-bold bg-emerald-50/70 text-emerald-950 whitespace-nowrap">
                        {formatNumber(item.rendement)} € / mld
                      </td>

                      {/* Computed Rentabilité */}
                      <td className="px-4 py-3 text-center font-mono tabular-nums font-bold bg-pink-50/70 text-pink-950 whitespace-nowrap">
                        {formatNumber(item.rentabilite)} € / mld
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs italic text-slate-600 px-1">
            *mld : mètre linéaire développé (utilisez la virgule ou le point pour les décimales, ex. : 1,5).
          </p>
        </div>

        {/* Row 2: Live Calculation Details */}
        <div
          className={`bg-slate-50 border border-slate-300/80 rounded-xl overflow-hidden grid grid-cols-1 divide-y divide-slate-200 ${
            rayonMetrics.enriched.length === 2
              ? 'md:grid-cols-2 md:divide-y-0 md:divide-x'
              : 'md:grid-cols-2 lg:grid-cols-3 md:divide-y-0 md:gap-px md:bg-slate-200'
          }`}
        >
          {rayonMetrics.enriched.map((item) => (
            <div key={item.id} className="bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-bold text-slate-900">Détail du calcul · {item.name}</p>
              <div className="space-y-0.5 font-mono text-xs tabular-nums">
                <p className="text-slate-900">
                  <span className="font-semibold text-emerald-800">Rendement</span> = {formatNumber(item.ca, 0)} ÷{' '}
                  {formatLinear(item.lineaire)} ={' '}
                  <strong>{item.lineaire > 0 ? `${formatNumber(item.rendement)} € / mld` : '—'}</strong>
                </p>
                <p className="text-slate-900">
                  <span className="font-semibold text-pink-800">Rentabilité</span> = {formatNumber(item.marge, 0)} ÷{' '}
                  {formatLinear(item.lineaire)} ={' '}
                  <strong>{item.lineaire > 0 ? `${formatNumber(item.rentabilite)} € / mld` : '—'}</strong>
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Row 3: Full-width Proportional Gondola */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Représentation proportionnelle du linéaire
              </h3>
              <p className="text-xs text-slate-500">
                La place occupée par chaque produit reflète son linéaire développé en temps réel.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums whitespace-nowrap">
              Total : {formatLinear(rayonMetrics.totalLin)} mld
            </span>
          </div>

          <div className="bg-white border-2 border-slate-300 rounded-xl p-3">
            <div className="flex w-full gap-1.5 min-h-[126px] items-stretch overflow-x-auto pb-2 border-b-[6px] border-slate-400">
              {rayonMetrics.enriched.map((item) => {
                const facingCount = Math.max(1, Math.min(8, Math.round(item.lineaire * 2.5)));
                const isBelowAvg = item.rentabilite < rayonMetrics.avgRentabilite;
                return (
                  <div
                    key={item.id}
                    style={{ flexGrow: Math.max(0.25, item.lineaire), flexBasis: '0px' }}
                    className="min-w-[92px] bg-slate-50/70 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between transition-all duration-200"
                  >
                    <div className="text-center">
                      <div className="text-xs font-bold text-slate-900 truncate" title={item.name}>
                        {item.shortName}
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums">
                        {formatLinear(item.lineaire)} mld ({formatNumber(item.sharePct, 0)} %)
                      </div>
                    </div>

                    <div className="flex items-end justify-center gap-0.5 py-2 overflow-hidden">
                      {Array.from({ length: facingCount }).map((_, idx) => (
                        <div key={idx} className="shrink-0">
                          <ProductGraphic kind={item.visual} compact />
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 border-t border-slate-200 text-center font-mono text-[11px] tabular-nums space-y-0.5">
                      <div className="text-emerald-800 font-semibold">
                        {item.lineaire > 0 ? `${formatNumber(item.rendement, 0)} €/mld` : '—'}
                      </div>
                      <div className={isBelowAvg ? 'text-amber-700 font-semibold' : 'text-pink-700 font-semibold'}>
                        {item.lineaire > 0 ? `${formatNumber(item.rentabilite, 0)} €/mld` : '—'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 4: Full-width Bars comparison */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <ComparisonBars
            title="Comparaison par rapport à la moyenne du rayon"
            unit="€ / mld"
            avgRendement={rayonMetrics.avgRendement}
            avgRentabilite={rayonMetrics.avgRentabilite}
            items={rayonMetrics.enriched.map((p) => ({
              id: p.id,
              label: p.shortName,
              rendement: p.rendement,
              rentabilite: p.rentabilite,
              sharePercent: p.sharePct,
            }))}
          />
        </div>

        {/* Row 5: Nuanced Analysis / Constat + Préconisations matching CourseTab */}
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-5 space-y-3">
          <p className="text-sm font-bold text-amber-950 flex items-center gap-2">
            {rayonMetrics.hasCaTrap ? (
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
            )}
            Analyse en direct
          </p>

          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-950">Analyse/Constat :</p>
            <ul className="list-disc pl-5 text-sm text-amber-950/90 leading-relaxed space-y-1">
              <li>
                <strong>{rayonMetrics.bestRdt?.name ?? '—'}</strong> obtient le meilleur rendement (
                <strong className="font-bold text-emerald-700 tabular-nums">
                  {formatNumber(rayonMetrics.bestRdt?.rendement ?? 0)} € / mld
                </strong>
                ) et <strong>{rayonMetrics.bestRtb?.name ?? '—'}</strong> obtient la meilleure rentabilité (
                <strong className="font-bold text-pink-700 tabular-nums">
                  {formatNumber(rayonMetrics.bestRtb?.rentabilite ?? 0)} € / mld
                </strong>
                ).
              </li>
              {rayonMetrics.hasCaTrap && rayonMetrics.biggestCa && (
                <li>
                  Attention au CA brut : <strong>{rayonMetrics.biggestCa.name}</strong> génère le plus de ventes totales (
                  {formatEuro(rayonMetrics.biggestCa.ca, 0)}), mais sa rentabilité (
                  <strong className="font-bold text-pink-700 tabular-nums">
                    {formatNumber(rayonMetrics.biggestCa.rentabilite)} € / mld
                  </strong>
                  ) reste inférieure à la moyenne du rayon ({formatNumber(rayonMetrics.avgRentabilite)} € / mld).
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-950">Préconisations :</p>
            <ul className="list-disc pl-5 text-sm text-amber-950/90 leading-relaxed space-y-1">
              {rayonMetrics.bestRtb && rayonMetrics.worstRtb && rayonMetrics.bestRtb.id !== rayonMetrics.worstRtb.id ? (
                <li>
                  On peut envisager d’attribuer davantage de linéaire développé à{' '}
                  <strong>{rayonMetrics.bestRtb.name}</strong> et de réduire celui de{' '}
                  <strong>{rayonMetrics.worstRtb.name}</strong>, en évitant les ruptures sur les produits. Les
                  commandes seront ajustées selon les ventes et les stocks, puis on vérifiera les résultats après le
                  changement.
                </li>
              ) : (
                <li>
                  Les performances sont identiques ou très proches : maintenez la répartition actuelle ou modifiez les
                  valeurs dans le tableau pour observer l’impact sur les indicateurs.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
