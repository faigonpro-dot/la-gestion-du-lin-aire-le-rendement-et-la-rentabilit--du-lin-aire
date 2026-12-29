export function formatEuro(value: number, decimals = 2): string {
  const isWhole = Math.abs(value - Math.round(value)) < 0.005;
  const effectiveDecimals = isWhole ? 0 : decimals;
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: effectiveDecimals,
    maximumFractionDigits: effectiveDecimals,
  }).format(value) + ' €';
}

export function formatNumber(value: number, decimals = 2): string {
  const isWhole = Math.abs(value - Math.round(value)) < 0.005;
  const effectiveDecimals = isWhole ? 0 : decimals;
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: effectiveDecimals,
    maximumFractionDigits: effectiveDecimals,
  }).format(value);
}

export function formatLinear(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: value % 1 === 0 ? 0 : value * 10 % 1 === 0 ? 1 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function calcRendement(ca: number, size: number): number {
  if (!Number.isFinite(size) || size <= 0) return 0;
  return ca / size;
}

export function calcRentabilite(marge: number, size: number): number {
  if (!Number.isFinite(size) || size <= 0) return 0;
  return marge / size;
}

/**
 * Parses a French-formatted numeric string (spaces, commas, optional €, /mld, /m²)
 * Returns null if invalid or empty.
 */
export function parseStudentNumber(raw: string): number | null {
  const cleaned = raw
    .replace(/\u00a0|\u202f|\s/g, '')
    .replace(/[€a-zA-Z²/]+/g, '')
    .replace(',', '.');
  if (!cleaned || cleaned === '-' || cleaned === '.') return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export type CheckStatus = 'exact' | 'rounded' | 'wrong' | 'empty';

/**
 * Checks a student's numeric answer against the expected value.
 * Accepts exact match within ±0.05 and also acknowledges whole-number rounding (tolerance ±1).
 */
export function checkNumericAnswer(raw: string, expected: number): CheckStatus {
  const parsed = parseStudentNumber(raw);
  if (parsed === null) return 'empty';
  const diff = Math.abs(parsed - expected);
  if (diff <= 0.06) return 'exact';
  // Accept rounded integer (like PDF's 843 for 843.33)
  if (Math.abs(parsed - Math.round(expected)) <= 0.01 || diff <= 0.6) {
    return 'rounded';
  }
  return 'wrong';
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
