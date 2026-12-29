import { formatNumber } from '../utils/formatAndMath';

export interface ComparisonBarItem {
  id: string;
  label: string;
  rendement: number;
  rentabilite: number;
  sharePercent?: number;
}

interface ComparisonBarsProps {
  items: ComparisonBarItem[];
  unit: '€ / mld' | '€ / m²';
  avgRendement?: number;
  avgRentabilite?: number;
  title?: string;
}

export function ComparisonBars({
  items,
  unit,
  avgRendement,
  avgRentabilite,
  title,
}: ComparisonBarsProps) {
  const maxRendement = Math.max(...items.map((i) => i.rendement), avgRendement ?? 0, 1);
  const maxRentabilite = Math.max(...items.map((i) => i.rentabilite), avgRentabilite ?? 0, 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title && <h4 className="text-sm font-semibold text-slate-900">{title}</h4>}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" aria-hidden="true" />
            Rendement (CA HT)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-pink-500 inline-block" aria-hidden="true" />
            Rentabilité (Marge)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Rendement chart */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-emerald-800">Rendement ({unit})</span>
            {avgRendement !== undefined && (
              <span className="font-mono tabular-nums text-slate-500">
                Moy. {formatNumber(avgRendement)} {unit}
              </span>
            )}
          </div>
          <div className="space-y-2.5">
            {items.map((item) => {
              const pct = Math.max(4, Math.min(100, (item.rendement / maxRendement) * 100));
              const avgPct = avgRendement !== undefined ? Math.min(100, (avgRendement / maxRendement) * 100) : null;
              const isAboveAvg = avgRendement !== undefined ? item.rendement >= avgRendement : false;
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800 truncate">
                      {item.label}
                      {item.sharePercent !== undefined && (
                        <span className="text-slate-400 font-normal"> · {formatNumber(item.sharePercent, 0)} % du rayon</span>
                      )}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                      {formatNumber(item.rendement)} {unit}
                      {avgRendement !== undefined && (
                        <span className={`ml-1.5 text-[11px] font-medium ${isAboveAvg ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {isAboveAvg ? '↑' : '↓'}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-visible">
                    <div
                      className="h-3 rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                    {avgPct !== null && (
                      <div
                        className="absolute top-[-3px] bottom-[-3px] w-0.5 bg-slate-800/70"
                        style={{ left: `${avgPct}%` }}
                        title={`Moyenne : ${formatNumber(avgRendement ?? 0)} ${unit}`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rentabilité chart */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-pink-800">Rentabilité ({unit})</span>
            {avgRentabilite !== undefined && (
              <span className="font-mono tabular-nums text-slate-500">
                Moy. {formatNumber(avgRentabilite)} {unit}
              </span>
            )}
          </div>
          <div className="space-y-2.5">
            {items.map((item) => {
              const pct = Math.max(4, Math.min(100, (item.rentabilite / maxRentabilite) * 100));
              const avgPct = avgRentabilite !== undefined ? Math.min(100, (avgRentabilite / maxRentabilite) * 100) : null;
              const isAboveAvg = avgRentabilite !== undefined ? item.rentabilite >= avgRentabilite : false;
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800 truncate">{item.label}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                      {formatNumber(item.rentabilite)} {unit}
                      {avgRentabilite !== undefined && (
                        <span className={`ml-1.5 text-[11px] font-medium ${isAboveAvg ? 'text-pink-700' : 'text-slate-500'}`}>
                          {isAboveAvg ? '↑' : '↓'}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-visible">
                    <div
                      className="h-3 rounded-full bg-pink-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                    {avgPct !== null && (
                      <div
                        className="absolute top-[-3px] bottom-[-3px] w-0.5 bg-slate-800/70"
                        style={{ left: `${avgPct}%` }}
                        title={`Moyenne : ${formatNumber(avgRentabilite ?? 0)} ${unit}`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
