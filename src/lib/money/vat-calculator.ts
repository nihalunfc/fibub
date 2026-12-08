// Pure maths for vat-calculator (#T1545). No DOM. Money is rounded to 2 places per line.
export interface Region { id: string; name: string; rates: number[]; src: string }
export const REGIONS: Region[] = [
  { id: 'uk', name: 'United Kingdom', rates: [20, 5, 0], src: 'gov.uk/vat-rates' },
  { id: 'de', name: 'Germany', rates: [19], src: 'europa.eu' },
  { id: 'fr', name: 'France', rates: [20], src: 'europa.eu' },
  { id: 'ie', name: 'Ireland', rates: [23], src: 'europa.eu' },
  { id: 'es', name: 'Spain', rates: [21], src: 'europa.eu' },
  { id: 'it', name: 'Italy', rates: [22], src: 'europa.eu' },
  { id: 'nl', name: 'Netherlands', rates: [21], src: 'europa.eu' },
];
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export interface Line { net: number; vat: number; gross: number }
/** mode "add": amount is net. "remove": amount is gross (VAT included). */
export function line(amount: number, rate: number, mode: 'add' | 'remove'): Line | null {
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount < 0 || rate < 0 || rate > 100) return null;
  if (mode === 'add') { const net = r2(amount); const vat = r2(amount * rate / 100); return { net, vat, gross: r2(net + vat) }; }
  const gross = r2(amount); const net = r2(amount / (1 + rate / 100)); return { net, vat: r2(gross - net), gross };
}
export const total = (ls: Line[]): Line => ({ net: r2(ls.reduce((a, l) => a + l.net, 0)), vat: r2(ls.reduce((a, l) => a + l.vat, 0)), gross: r2(ls.reduce((a, l) => a + l.gross, 0)) });
