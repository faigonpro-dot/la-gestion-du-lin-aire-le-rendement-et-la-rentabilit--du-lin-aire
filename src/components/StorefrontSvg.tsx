interface StorefrontSvgProps {
  name: string;
  surface: number;
  roofColor: string;
  accentColor: string;
  scale?: number;
}

export function StorefrontSvg({
  name,
  surface,
  roofColor,
  accentColor,
  scale = 1,
}: StorefrontSvgProps) {
  const width = Math.round(138 * scale);
  return (
    <div className="flex flex-col items-center">
      <span className="font-display font-bold text-slate-900 text-sm mb-2">{name}</span>
      <svg
        viewBox="0 0 140 112"
        style={{ width: `${width}px`, maxWidth: '100%' }}
        className="transition-transform duration-200"
        aria-hidden="true"
      >
        {/* Facade */}
        <rect x="18" y="42" width="104" height="62" rx="2" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
        {/* Roof sign */}
        <rect x="38" y="8" width="64" height="20" rx="5" fill="#FFFFFF" stroke={roofColor} strokeWidth="2" />
        <text x="70" y="21.5" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={roofColor}>
          SHOP
        </text>
        {/* Striped awning */}
        <path d="M12 46 L22 30 H118 L128 46 Z" fill={roofColor} />
        {[24, 42, 60, 78, 96].map((x) => (
          <path key={x} d={`M${x} 46 L${x + 4} 30 H${x + 13} L${x + 9} 46 Z`} fill="#FFFFFF" fillOpacity="0.88" />
        ))}
        {/* Awning scallops */}
        {[12, 26.5, 41, 55.5, 70, 84.5, 99, 113.5].map((x) => (
          <circle key={x} cx={x + 7.25} cy="46" r="7.25" fill={roofColor} />
        ))}
        {/* Door */}
        <rect x="30" y="64" width="26" height="40" rx="2" fill={accentColor} fillOpacity="0.2" stroke={accentColor} strokeWidth="2" />
        <rect x="35" y="69" width="16" height="16" rx="1.5" fill={accentColor} fillOpacity="0.35" />
        <circle cx="51" cy="88" r="1.8" fill="#334155" />
        {/* Shop window */}
        <rect x="68" y="62" width="42" height="28" rx="2" fill="#E0F2FE" stroke="#64748B" strokeWidth="2" />
        <line x1="76" y1="67" x2="88" y2="83" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="84" y1="67" x2="93" y2="79" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" />
        {/* Ground line */}
        <rect x="8" y="102" width="124" height="5" rx="2.5" fill="#CBD5E1" />
      </svg>
      <span className="mt-1.5 text-xs font-mono tabular-nums text-slate-600">{surface} m²</span>
    </div>
  );
}
