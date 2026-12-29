import { ProductVisualKind } from '../data/retailData';

interface ProductGraphicProps {
  kind: ProductVisualKind;
  compact?: boolean;
}

export function ProductGraphic({ kind, compact = false }: ProductGraphicProps) {
  const sizeClass = compact ? 'w-8 h-9' : 'w-11 h-12';

  switch (kind) {
    case 'lego-head':
      return (
        <svg viewBox="0 0 48 48" className={sizeClass} aria-hidden="true">
          <rect x="4" y="6" width="40" height="36" rx="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <rect x="4" y="6" width="40" height="8" rx="3" fill="#EAB308" />
          <circle cx="24" cy="27" r="10.5" fill="#FACC15" stroke="#A16207" strokeWidth="1.4" />
          <rect x="19.5" y="13.5" width="9" height="4" rx="1.2" fill="#FACC15" stroke="#A16207" strokeWidth="1.2" />
          <circle cx="20.5" cy="25.5" r="1.4" fill="#1E293B" />
          <circle cx="27.5" cy="25.5" r="1.4" fill="#1E293B" />
          <path d="M19.5 30.5c1.8 2.1 7.2 2.1 9 0" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'lego-duplo':
      return (
        <svg viewBox="0 0 54 44" className={compact ? 'w-9 h-8' : 'w-12 h-10'} aria-hidden="true">
          <rect x="3" y="10" width="48" height="29" rx="3.5" fill="#84CC16" stroke="#3F6212" strokeWidth="1.5" />
          <rect x="9" y="5" width="9" height="5.5" rx="1.5" fill="#A3E635" stroke="#3F6212" strokeWidth="1.3" />
          <rect x="22.5" y="5" width="9" height="5.5" rx="1.5" fill="#A3E635" stroke="#3F6212" strokeWidth="1.3" />
          <rect x="36" y="5" width="9" height="5.5" rx="1.5" fill="#A3E635" stroke="#3F6212" strokeWidth="1.3" />
          <rect x="8" y="16" width="12" height="10" rx="1.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
          <rect x="21" y="16" width="12" height="10" rx="1.5" fill="#FACC15" stroke="#854D0E" strokeWidth="0.9" />
          <rect x="34" y="16" width="12" height="10" rx="1.5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="0.9" />
          <rect x="8" y="29" width="38" height="5" rx="2" fill="#FFFFFF" fillOpacity="0.85" />
        </svg>
      );
    case 'haricots':
      return <CanSvg lid="#CBD5E1" body="#DCFCE7" band="#15803D" accent="#86EFAC" label="HV" compact={compact} />;
    case 'mais':
      return <CanSvg lid="#CBD5E1" body="#FEF9C3" band="#CA8A04" accent="#FDE047" label="MA" compact={compact} />;
    case 'macedoine':
      return <CanSvg lid="#CBD5E1" body="#FFEDD5" band="#EA580C" accent="#FDBA74" label="MC" compact={compact} />;
    case 'petits-pois':
      return <CanSvg lid="#CBD5E1" body="#ECFCCB" band="#65A30D" accent="#BEF264" label="PP" compact={compact} />;
    case 'carottes':
      return <CanSvg lid="#CBD5E1" body="#FFEDD5" band="#F97316" accent="#FED7AA" label="CR" compact={compact} />;
    case 'biscuits':
      return (
        <svg viewBox="0 0 42 48" className={sizeClass} aria-hidden="true">
          <rect x="6" y="6" width="30" height="36" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
          <rect x="6" y="6" width="30" height="10" rx="3" fill="#D97706" />
          <circle cx="21" cy="27" r="8" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
          <circle cx="18" cy="25" r="1.2" fill="#78350F" />
          <circle cx="24" cy="24" r="1.1" fill="#78350F" />
          <circle cx="21" cy="30" r="1.2" fill="#78350F" />
        </svg>
      );
    case 'chocolat':
      return (
        <svg viewBox="0 0 42 48" className={sizeClass} aria-hidden="true">
          <rect x="7" y="4" width="28" height="40" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
          <rect x="11" y="9" width="9" height="8" rx="1" fill="#92400E" />
          <rect x="22" y="9" width="9" height="8" rx="1" fill="#92400E" />
          <rect x="11" y="19" width="9" height="8" rx="1" fill="#92400E" />
          <rect x="22" y="19" width="9" height="8" rx="1" fill="#92400E" />
          <rect x="6" y="29" width="30" height="11" rx="1.5" fill="#F5F5F4" stroke="#78350F" strokeWidth="1" />
          <line x1="12" y1="34.5" x2="30" y2="34.5" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cereales':
      return (
        <svg viewBox="0 0 42 48" className={sizeClass} aria-hidden="true">
          <rect x="6" y="4" width="30" height="40" rx="2.5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
          <rect x="6" y="4" width="30" height="9" rx="2" fill="#0284C7" />
          <circle cx="21" cy="27" r="9" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
          <path d="M13 27c2 5 14 5 16 0" fill="#F59E0B" />
          <circle cx="18" cy="25" r="2" fill="#D97706" />
          <circle cx="23" cy="24" r="1.8" fill="#FBBF24" />
        </svg>
      );
    case 'confiture':
      return (
        <svg viewBox="0 0 42 48" className={sizeClass} aria-hidden="true">
          <rect x="10" y="6" width="22" height="7" rx="2" fill="#F43F5E" stroke="#881337" strokeWidth="1.3" />
          <rect x="8" y="13" width="26" height="29" rx="6" fill="#BE123C" stroke="#881337" strokeWidth="1.5" />
          <rect x="10" y="21" width="22" height="12" rx="1.5" fill="#FFF1F2" stroke="#E11D48" strokeWidth="0.8" />
          <circle cx="21" cy="27" r="3" fill="#E11D48" />
        </svg>
      );
    case 'tshirt':
      return (
        <svg viewBox="0 0 44 44" className={sizeClass} aria-hidden="true">
          <path d="M12 8l6-2h8l6 2 8 7-5 6-5-3v19H14V18l-5 3-5-6 8-7z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'sweat':
      return (
        <svg viewBox="0 0 44 44" className={sizeClass} aria-hidden="true">
          <path d="M13 9c2-4 16-4 18 0l8 10-4 5-4-4v18H13V20l-4 4-4-5 8-10z" fill="#6366F1" stroke="#312E81" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M17 11c2 3 8 3 10 0" fill="none" stroke="#312E81" strokeWidth="1.4" />
        </svg>
      );
    case 'casquette':
      return (
        <svg viewBox="0 0 48 36" className={compact ? 'w-9 h-7' : 'w-11 h-9'} aria-hidden="true">
          <path d="M10 24c0-9 6-14 14-14s14 5 14 14H10z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          <path d="M10 24h33c-2 4-8 5-19 5-9 0-14-2-14-5z" fill="#D97706" stroke="#92400E" strokeWidth="1.4" />
        </svg>
      );
    case 'chaussure':
      return (
        <svg viewBox="0 0 48 36" className={compact ? 'w-9 h-7' : 'w-11 h-9'} aria-hidden="true">
          <path d="M6 25l4-13 9 3 7-5 7 9 9 3c2 1 2 6-1 6H8c-2 0-3-1-2-3z" fill="#10B981" stroke="#065F46" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="6" y="25" width="37" height="4" rx="2" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.2" />
        </svg>
      );
  }
}

function CanSvg({
  lid,
  body,
  band,
  accent,
  label,
  compact,
}: {
  lid: string;
  body: string;
  band: string;
  accent: string;
  label: string;
  compact: boolean;
}) {
  return (
    <svg viewBox="0 0 40 48" className={compact ? 'w-7 h-9' : 'w-9 h-11'} aria-hidden="true">
      <rect x="5" y="7" width="30" height="35" rx="3" fill={body} stroke="#475569" strokeWidth="1.4" />
      <rect x="5" y="15" width="30" height="19" fill={band} />
      <ellipse cx="20" cy="7.5" rx="15" ry="3.2" fill={lid} stroke="#475569" strokeWidth="1.4" />
      <ellipse cx="20" cy="41.5" rx="15" ry="2.6" fill={body} stroke="#475569" strokeWidth="1.2" />
      <circle cx="20" cy="24.5" r="7.5" fill={accent} fillOpacity="0.92" />
      <text x="20" y="27.2" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0F172A">
        {label}
      </text>
    </svg>
  );
}
