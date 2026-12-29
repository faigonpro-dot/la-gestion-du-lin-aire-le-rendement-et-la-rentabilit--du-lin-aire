import { useState } from 'react';
import { Info, Scale, TrendingUp } from 'lucide-react';
import { LEGO_PRODUCTS } from '../data/retailData';
import { calcRendement, calcRentabilite, formatEuro, formatLinear, formatNumber } from '../utils/formatAndMath';
import { ProductGraphic } from './ProductGraphic';

export function CourseTab() {
  const [selectedLegoId, setSelectedLegoId] = useState<string>(LEGO_PRODUCTS[0].id);

  const selectedLego = LEGO_PRODUCTS.find((p) => p.id === selectedLegoId) ?? LEGO_PRODUCTS[0];

  return (
    <div className="space-y-8">
      {/* Intro text requested by the teacher */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-base leading-relaxed text-slate-800">
        <p>
          Le <strong className="font-bold text-emerald-600">rendement</strong> et la{' '}
          <strong className="font-bold text-pink-600">rentabilité</strong> du linéaire permettent de vérifier si
          l’espace accordé aux produits est bien exploité, en rapportant les ventes et la marge à la place occupée par
          les produits dans le rayon.
        </p>
        <p>
          Ces <strong className="font-bold text-slate-900">indicateurs</strong> aident à répartir les mètres linéaires,
          à ajuster les commandes et à optimiser les performances commerciales.
        </p>
      </section>

      {/* Mnemonic band mirroring page 36 */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-800 tracking-wide">À retenir · Indicateur de ventes</p>
            <h2 className="mt-1 font-display text-xl font-bold text-emerald-950">
              Rendement = Chiffre d’affaires HT
            </h2>
            <p className="mt-1 text-sm text-emerald-900/80">
              Le rendement est le chiffre d’affaires HT réalisé par mètre linéaire développé. Il permet de repérer les produits qui génèrent le plus de ventes en euros par rapport à la place qu’ils occupent.
            </p>
          </div>
          <div className="shrink-0 w-11 h-11 rounded-lg bg-emerald-600/10 flex items-center justify-center text-emerald-700">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-pink-50 border border-pink-200 rounded-xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-pink-800 tracking-wide">À retenir · Indicateur de gain</p>
            <h2 className="mt-1 font-display text-xl font-bold text-pink-950">
              Rentabilité = Marge totale
            </h2>
            <p className="mt-1 text-sm text-pink-900/80">
              La rentabilité est la marge brute HT réalisée par mètre linéaire développé. Elle permet de repérer les produits qui rapportent le plus de marge par rapport à la place qu’ils occupent.
            </p>
          </div>
          <div className="shrink-0 w-11 h-11 rounded-lg bg-pink-600/10 flex items-center justify-center text-pink-700">
            <Scale className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Formules et exemple du linéaire */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Formules et exemple du cours
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Découvrez les formules de calcul et analysez un exemple concret de linéaire.
          </p>
        </div>

        <div className="space-y-8">
            {/* Rayon Formula Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-5 overflow-x-auto">
                <p className="text-xs font-semibold text-emerald-800 mb-3">Formule · Rendement du rayon</p>
                <div className="flex flex-nowrap items-center gap-2.5 text-[13px] text-slate-900 whitespace-nowrap">
                  <span className="font-semibold shrink-0">Rendement =</span>
                  <span className="inline-flex flex-col items-center leading-snug text-center shrink-0">
                    <span className="px-2 pb-1 border-b border-slate-700 font-semibold text-emerald-900 w-full">
                      CA HT d’un produit (ou du rayon)
                    </span>
                    <span className="px-2 pt-1 text-slate-700">Linéaire développé du produit (ou du rayon)</span>
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-600">
                  Unité : <span className="font-mono font-semibold text-slate-800">€ par mètre linéaire développé (€ / mld)</span>
                </p>
              </div>

              <div className="rounded-xl bg-pink-50/70 border border-pink-200 p-5 overflow-x-auto">
                <p className="text-xs font-semibold text-pink-800 mb-3">Formule · Rentabilité du rayon</p>
                <div className="flex flex-nowrap items-center gap-2.5 text-[13px] text-slate-900 whitespace-nowrap">
                  <span className="font-semibold shrink-0">Rentabilité =</span>
                  <span className="inline-flex flex-col items-center leading-snug text-center shrink-0">
                    <span className="px-2 pb-1 border-b border-slate-700 font-semibold text-pink-900 w-full">
                      Marge brute HT d’un produit (ou du rayon)
                    </span>
                    <span className="px-2 pt-1 text-slate-700">Linéaire développé du produit (ou du rayon)</span>
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-600">
                  Unité : <span className="font-mono font-semibold text-slate-800">€ par mètre linéaire développé (€ / mld)</span>
                </p>
              </div>
            </div>

            {/* Reorganized Lego vs Duplo example: 1) Full-width table, 2) Dual calculation card, 3) Gondola + Analysis */}
            <div className="space-y-6">
              {/* Row 1: Full-width Table + footnote */}
              <div className="space-y-2">
                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-100/90 border-b border-slate-200 text-xs sm:text-sm text-slate-800">
                        <th className="text-left font-bold px-4 py-3 whitespace-nowrap">Produit</th>
                        <th className="text-center font-bold px-4 py-3 whitespace-nowrap">CA HT</th>
                        <th className="text-center font-bold px-4 py-3 whitespace-nowrap">Marge</th>
                        <th className="text-center font-bold px-4 py-3 whitespace-nowrap text-blue-700">Linéaire développé (mld*)</th>
                        <th className="text-center font-bold px-4 py-3 whitespace-nowrap bg-emerald-100/80 text-emerald-950">Rendement</th>
                        <th className="text-center font-bold px-4 py-3 whitespace-nowrap bg-pink-100/80 text-pink-950">Rentabilité</th>
                      </tr>
                    </thead>
                    <tbody>
                      {LEGO_PRODUCTS.map((p) => {
                        const rdt = calcRendement(p.ca, p.lineaire);
                        const rtb = calcRentabilite(p.marge, p.lineaire);
                        const isSelected = p.id === selectedLego.id;
                        return (
                          <tr
                            key={p.id}
                            onClick={() => setSelectedLegoId(p.id)}
                            className={`border-b last:border-b-0 border-slate-100 cursor-pointer transition-colors ${
                              isSelected ? 'bg-indigo-50/40' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-4 py-3.5 font-bold text-slate-900 whitespace-nowrap">{p.shortName}</td>
                            <td className="px-4 py-3.5 text-center font-mono tabular-nums text-slate-800 whitespace-nowrap">
                              {formatEuro(p.ca, 0)}
                            </td>
                            <td className="px-4 py-3.5 text-center font-mono tabular-nums text-slate-800 whitespace-nowrap">
                              {formatEuro(p.marge, 0)}
                            </td>
                            <td className="px-4 py-3.5 text-center font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                              {formatLinear(p.lineaire)} mld
                            </td>
                            <td className="px-4 py-3.5 text-center font-mono tabular-nums font-bold bg-emerald-50/70 text-emerald-950 whitespace-nowrap">
                              {formatNumber(rdt, 0)} € / mld
                            </td>
                            <td className="px-4 py-3.5 text-center font-mono tabular-nums font-bold bg-pink-50/70 text-pink-950 whitespace-nowrap">
                              {formatNumber(rtb)} € / mld
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs italic text-slate-600 px-1">*mld : mètre linéaire développé</p>
              </div>

              {/* Row 2: Dual Calculation Details Card */}
              <div className="bg-slate-50 border border-slate-300/80 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300">
                {LEGO_PRODUCTS.map((p) => {
                  const isSelected = p.id === selectedLego.id;
                  const rdt = calcRendement(p.ca, p.lineaire);
                  const rtb = calcRentabilite(p.marge, p.lineaire);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedLegoId(p.id)}
                      className={`text-left p-5 space-y-2.5 transition-colors cursor-pointer ${
                        isSelected ? 'bg-indigo-50/40' : 'hover:bg-slate-100/70'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">
                        Détail du calcul · {p.name}
                      </p>
                      <div className="space-y-1 font-mono text-xs sm:text-sm tabular-nums">
                        <p className="text-slate-900">
                          <span className="font-semibold text-emerald-800">Rendement</span> = {formatNumber(p.ca, 0)} ÷{' '}
                          {formatLinear(p.lineaire)} ={' '}
                          <strong className="font-bold">{formatNumber(rdt)} € / mld</strong>
                          {p.id === 'lego-duplo' && (
                            <span className="text-slate-500 font-sans text-xs ml-1.5">(arrondi à 843 €)</span>
                          )}
                        </p>
                        <p className="text-slate-900">
                          <span className="font-semibold text-pink-800">Rentabilité</span> = {formatNumber(p.marge, 0)} ÷{' '}
                          {formatLinear(p.lineaire)} ={' '}
                          <strong className="font-bold">{formatNumber(rtb)} € / mld</strong>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Row 3: Gondola visual (Left) + Analysis Box (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left: Gondola visual */}
                <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-slate-700">Gondole d’exemple (cliquez sur une étagère)</span>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                      1,50 m (150 cm)
                    </span>
                  </div>

                  {/* Dimension arrow */}
                  <div className="flex items-center gap-2 mb-2 px-6" aria-hidden="true">
                    <div className="h-2.5 w-2.5 border-l-2 border-b-2 border-slate-500 rotate-45" />
                    <div className="flex-1 h-0.5 bg-slate-500" />
                    <div className="h-2.5 w-2.5 border-r-2 border-t-2 border-slate-500 rotate-45" />
                  </div>

                  {/* Gondola frame */}
                  <div className="bg-white border-2 border-slate-300 rounded-lg p-3 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      {LEGO_PRODUCTS.map((product) => {
                        const isSelected = product.id === selectedLego.id;
                        return (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => setSelectedLegoId(product.id)}
                            className={`w-full text-left rounded-lg p-3 transition-all cursor-pointer border ${
                              isSelected
                                ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20'
                                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-bold text-slate-900">{product.name}</span>
                              <span className="font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                                {formatLinear(product.lineaire)} mld
                              </span>
                            </div>
                            <div className="grid grid-cols-6 gap-1.5 pb-2 border-b-4 border-slate-300">
                              {Array.from({ length: 6 }).map((_, idx) => (
                                <div key={idx} className="flex justify-center">
                                  <ProductGraphic kind={product.visual} compact />
                                </div>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {/* Empty bottom base shelf for realism */}
                    <div className="h-5 rounded-b bg-slate-100 border-t-4 border-slate-300 flex items-center justify-center text-[11px] text-slate-400">
                      Niveau bas / réserve facing
                    </div>
                  </div>
                </div>

                {/* Right: Analysis Box */}
                <div className="lg:col-span-7 rounded-xl bg-amber-50/80 border border-amber-200 p-6 flex flex-col justify-center space-y-4">
                  <p className="text-base font-bold text-amber-950 flex items-center gap-2">
                    <Info className="w-5 h-5 text-amber-700 shrink-0" />
                    Exemple d’analyse (fiche de cours)
                  </p>
                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-amber-950">Analyse/Constat :</p>
                    <ul className="list-disc pl-5 text-sm text-amber-950/90 leading-relaxed">
                      <li>
                        La <strong>Tête Lego</strong> a un meilleur rendement (
                        <strong className="font-bold text-emerald-700 tabular-nums">1 220 € / mld</strong>) et une meilleure rentabilité (
                        <strong className="font-bold text-pink-700 tabular-nums">233,33 € / mld</strong>) que le{' '}
                        <strong>Lego Duplo</strong>.
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-amber-950">Préconisations :</p>
                    <ul className="list-disc pl-5 text-sm text-amber-950/90 leading-relaxed">
                      <li>
                        On peut envisager de lui attribuer plus de linéaire et de réduire celui du Duplo, en évitant les ruptures sur les deux produits. Les commandes seront ajustées selon les ventes et les stocks, puis on vérifiera les résultats après le changement.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
        </div>
      </section>
    </div>
  );
}
