// Lakh, crore and arab to thousand, million and billion (and back). Exact: the typed number is read as digits and
// worked with whole-number (BigInt) arithmetic, so 1.5 crore is exactly 15,000,000 and nothing goes through floating point.
// Words and digit grouping come from src/lib/docs/numwords.ts. Plain TypeScript, no DOM.
import { groupDigits, plainWords } from '../docs/numwords.ts';

export type Unit = { id: string; name: string; short: string; pow: number; system: 'indian' | 'intl' | 'base' };
export const UNITS: Unit[] = [
  { id: 'one', name: 'Ones (plain number)', short: 'ones', pow: 0, system: 'base' },
  { id: 'thousand', name: 'Thousand', short: 'thousand', pow: 3, system: 'base' },
  { id: 'lakh', name: 'Lakh (lac)', short: 'lakh', pow: 5, system: 'indian' },
  { id: 'million', name: 'Million', short: 'million', pow: 6, system: 'intl' },
  { id: 'crore', name: 'Crore', short: 'crore', pow: 7, system: 'indian' },
  { id: 'arab', name: 'Arab (100 crore)', short: 'arab', pow: 9, system: 'indian' },
  { id: 'billion', name: 'Billion', short: 'billion', pow: 9, system: 'intl' },
  { id: 'kharab', name: 'Kharab (100 arab)', short: 'kharab', pow: 11, system: 'indian' },
  { id: 'trillion', name: 'Trillion', short: 'trillion', pow: 12, system: 'intl' },
];
export const unitOf = (id: string) => UNITS.find((u) => u.id === id) ?? UNITS[0];

export const MAX_BASE_DIGITS = 15;
const SCALE = 6; // decimals kept in the answers

/** Typed text to an exact decimal: digits as a BigInt and how many of them sit after the point. Null when it is not a plain non-negative number. */
export function parseDecimal(raw: string): { n: bigint; dp: number } | null {
  const s = raw.trim().replace(/[,\s_]/g, '');
  if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null;
  const [i = '', f = ''] = s.split('.');
  const frac = f.slice(0, 12);
  return { n: BigInt((i || '0') + frac), dp: frac.length };
}

/** value x unit as an exact whole-number-of-ones fraction: { num / 10^dp } with num a BigInt. */
export function toBase(raw: string, unitId: string): { num: bigint; dp: number } | null {
  const p = parseDecimal(raw);
  if (!p) return null;
  return { num: p.n * 10n ** BigInt(unitOf(unitId).pow), dp: p.dp };
}

/** Plain decimal text of num / 10^dp (up to `max` decimals, trailing zeros dropped). */
function decText(num: bigint, dp: number, max = SCALE): string {
  // bring to exactly `max` decimals, rounding half up
  let v = num;
  if (dp > max) { const d = 10n ** BigInt(dp - max); v = (num + d / 2n) / d; dp = max; }
  const s = v.toString().padStart(dp + 1, '0');
  const int = dp ? s.slice(0, -dp) : s;
  const frac = dp ? s.slice(-dp).replace(/0+$/, '') : '';
  return frac ? `${int}.${frac}` : int;
}

/** The base amount (in ones) as plain decimal text, e.g. "15000000". */
export function baseText(b: { num: bigint; dp: number }): string { return decText(b.num, b.dp, 6); }

/** The base amount in another unit, as plain decimal text with up to 6 decimals (trailing zeros dropped). */
export function inUnit(b: { num: bigint; dp: number }, unitId: string): string {
  const pow = unitOf(unitId).pow;
  // num / 10^dp / 10^pow = (num * 10^SCALE) / 10^(dp+pow), then round
  const scaled = b.num * 10n ** BigInt(SCALE);
  const div = 10n ** BigInt(b.dp + pow);
  const q = (scaled + div / 2n) / div;
  return decText(q, SCALE, SCALE);
}

export type Result = {
  ok: boolean; message: string; base: string; indianGrouped: string; intlGrouped: string; indianWords: string; intlWords: string;
  rows: { unit: Unit; text: string; grouped: string }[]; sentence: string;
};

const withCommas = (t: string, sys: 'indian' | 'intl') => groupDigits(t, sys);

export function convert(raw: string, unitId: string): Result {
  const empty: Result = { ok: false, message: '', base: '', indianGrouped: '', intlGrouped: '', indianWords: '', intlWords: '', rows: [], sentence: '' };
  if (raw.trim() === '') return { ...empty, message: 'Type a number to convert.' };
  if (/^\s*-/.test(raw)) return { ...empty, message: 'Type a number that is zero or more. Lakh and crore are used for sizes and amounts.' };
  const b = toBase(raw, unitId);
  if (!b) return { ...empty, message: 'Type a plain number such as 1.5 or 2,50,000. Letters and symbols cannot be converted.' };
  const base = baseText(b);
  const intDigits = base.split('.')[0].length;
  if (intDigits > MAX_BASE_DIGITS) return { ...empty, message: `That is more than ${MAX_BASE_DIGITS} digits once written out in ones. Try a smaller number.` };
  const u = unitOf(unitId);
  const rows = UNITS.filter((x) => x.id !== 'one').map((x) => {
    const text = inUnit(b, x.id);
    return { unit: x, text, grouped: withCommas(text, x.system === 'indian' ? 'indian' : 'intl') };
  });
  const indianGrouped = withCommas(base, 'indian'), intlGrouped = withCommas(base, 'intl');
  const intl = rows.find((r) => r.unit.id === 'million')!, ind = rows.find((r) => r.unit.id === 'crore')!;
  return {
    ok: true, message: '', base, indianGrouped, intlGrouped,
    indianWords: plainWords(base, 'indian'), intlWords: plainWords(base, 'intl'), rows,
    sentence: `${raw.trim()} ${u.short} = ${intlGrouped} = ${indianGrouped} (Indian grouping) = ${ind.text} crore = ${intl.text} million`,
  };
}

/** The usual rule-of-thumb table: what one of each Indian unit equals. */
export const EQUALS: [string, string, string][] = [
  ['1 lakh', '1,00,000', '100,000 (one hundred thousand, 0.1 million)'],
  ['1 crore', '1,00,00,000', '10,000,000 (ten million, 100 lakh)'],
  ['1 arab', '1,00,00,00,000', '1,000,000,000 (one billion, 100 crore)'],
  ['1 kharab', '1,00,00,00,00,000', '100,000,000,000 (100 billion, 100 arab)'],
];
