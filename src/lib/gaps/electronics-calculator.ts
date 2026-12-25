// Small-circuit electronics maths: 555 timer, voltage divider, RC and RL, LC resonance, SMD codes. Plain TypeScript, no DOM.
const LN2 = Math.LN2;

/** Format a number with an SI prefix, e.g. eng(0.0001, 'F') = '100 uF'. */
export function eng(x: number, unit: string, digits = 4): string {
  if (!Number.isFinite(x)) return '-';
  if (x === 0) return '0 ' + unit;
  const P: [number, string][] = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'u'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
  const a = Math.abs(x);
  const [m, s] = P.find(([m]) => a >= m * 0.9999999) ?? P[P.length - 1];
  return `${+(x / m).toPrecision(digits)} ${s}${unit}`;
}

// ---- 555 timer ----
/** Astable: r1, r2 in ohms, c in farads. */
export function astable555(r1: number, r2: number, c: number) {
  const high = LN2 * (r1 + r2) * c, low = LN2 * r2 * c, period = high + low;
  return { high, low, period, freq: 1 / period, duty: (high / period) * 100 };
}
/** R2 for a wanted frequency with R1 and C fixed (duty cycle follows). NaN when R1 is too big for that frequency. */
export function astableR2(freq: number, r1: number, c: number) {
  const r2 = (1 / (freq * c * LN2) - r1) / 2;
  return r2 > 0 ? r2 : NaN;
}
/** Monostable pulse width: T = ln(3) R C, about 1.1 R C. */
export const monostable555 = (r: number, c: number) => Math.log(3) * r * c;

// ---- Voltage divider ----
export const dividerOut = (vin: number, r1: number, r2: number) => (vin * r2) / (r1 + r2);
/** R2 that gives vout from vin with R1 known. */
export const dividerR2 = (vin: number, vout: number, r1: number) => (vout > 0 && vout < vin ? (r1 * vout) / (vin - vout) : NaN);
/** R1 that gives vout from vin with R2 known. */
export const dividerR1 = (vin: number, vout: number, r2: number) => (vout > 0 && vout < vin ? (r2 * (vin - vout)) / vout : NaN);

// ---- RC and RL ----
export const tauRC = (r: number, c: number) => r * c;
export const tauRL = (l: number, r: number) => l / r;
/** Fraction (0 to 1) of the final value reached after t seconds of charging with time constant tau. */
export const charged = (t: number, tau: number) => 1 - Math.exp(-t / tau);
/** Time to reach a fraction (0 to 1, not 1) of the final value. */
export const timeTo = (frac: number, tau: number) => (frac > 0 && frac < 1 ? -tau * Math.log(1 - frac) : NaN);
/** RC low-pass or high-pass cutoff frequency, Hz. */
export const cutoffRC = (r: number, c: number) => 1 / (2 * Math.PI * r * c);

// ---- LC resonance ----
export const resonance = (l: number, c: number) => 1 / (2 * Math.PI * Math.sqrt(l * c));
export const resonanceC = (f: number, l: number) => 1 / (l * (2 * Math.PI * f) ** 2);
export const resonanceL = (f: number, c: number) => 1 / (c * (2 * Math.PI * f) ** 2);
export const charImpedance = (l: number, c: number) => Math.sqrt(l / c);

// ---- SMD resistor codes ----
export const E96 = [100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976];
const EIA96_MULT: Record<string, number> = { Z: 0.001, Y: 0.01, S: 0.01, X: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 10000, F: 100000 };
export type Decoded = { value: number; how: string } | { error: string };

export function decodeResistor(raw: string): Decoded {
  const s = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!s) return { error: 'Type the code printed on the part, like 472, 1002, 4R7 or 01C.' };
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d*)([RKM])(\d*)$/)) && (m[1] || m[3])) {
    const mult = m[2] === 'R' ? 1 : m[2] === 'K' ? 1e3 : 1e6;
    return { value: Number(`${m[1] || '0'}.${m[3] || '0'}`) * mult, how: `${m[2]} marks the decimal point: ${m[1] || '0'}.${m[3] || '0'} x ${mult === 1 ? '1' : mult === 1e3 ? '1000' : '1000000'}` };
  }
  if ((m = s.match(/^(\d{2})([A-Z])$/)) && m[2] in EIA96_MULT) {
    const n = Number(m[1]);
    if (n < 1 || n > 96) return { error: 'EIA-96 codes run from 01 to 96.' };
    return { value: E96[n - 1] * EIA96_MULT[m[2]], how: `EIA-96: code ${m[1]} is ${E96[n - 1]} ohms, letter ${m[2]} multiplies by ${EIA96_MULT[m[2]]}` };
  }
  if ((m = s.match(/^(\d{2})(\d)$/))) return { value: Number(m[1]) * 10 ** Number(m[2]), how: `3 digits: ${m[1]} followed by ${m[2]} zeros` };
  if ((m = s.match(/^(\d{3})(\d)$/))) return { value: Number(m[1]) * 10 ** Number(m[2]), how: `4 digits: ${m[1]} followed by ${m[2]} zeros` };
  return { error: 'That does not look like a 3-digit, 4-digit, R-notation or EIA-96 code.' };
}
/** Codes for a resistance in ohms. Fields are empty strings when the value cannot be written that way. */
export function encodeResistor(ohms: number) {
  const out = { three: '', four: '', eia96: '' };
  if (!(ohms > 0)) return out;
  const sig = (digits: number) => {
    let e = Math.floor(Math.log10(ohms)) - (digits - 1);
    let d = Math.round(ohms / 10 ** e);
    if (d >= 10 ** digits) { d = Math.round(d / 10); e += 1; }
    return { d, e, exact: Math.abs(d * 10 ** e - ohms) <= ohms * 1e-9 };
  };
  const a = sig(2), b = sig(3);
  if (a.exact && a.e >= 0 && a.e <= 9) out.three = `${a.d}${a.e}`;
  else if (a.exact && ohms < 100) out.three = String(ohms).replace('.', 'R');
  if (b.exact && b.e >= 0 && b.e <= 9) out.four = `${b.d}${b.e}`;
  // EIA-96: find the 3-digit mantissa in the E96 list
  const mant = b.d;
  const idx = E96.indexOf(mant);
  if (b.exact && idx >= 0) {
    const mult = ohms / mant; // 3-digit mantissa times mult
    const letter = Object.entries({ Z: 0.001, Y: 0.01, X: 0.1, A: 1, B: 10, C: 100, D: 1000, E: 10000, F: 100000 }).find(([, v]) => Math.abs(v - mult) < v * 1e-9);
    if (letter) out.eia96 = `${String(idx + 1).padStart(2, '0')}${letter[0]}`;
  }
  return out;
}

// ---- Ceramic capacitor codes ----
const TOL: Record<string, string> = { B: '+/-0.1 pF', C: '+/-0.25 pF', D: '+/-0.5 pF', F: '+/-1%', G: '+/-2%', J: '+/-5%', K: '+/-10%', M: '+/-20%', Z: '+80% / -20%' };
export function decodeCapacitor(raw: string): { pF: number; how: string; tol?: string } | { error: string } {
  const s = raw.trim().toUpperCase().replace(/\s+/g, '');
  let m = s.match(/^(\d)R(\d)([A-Z])?$/);
  if (m) return { pF: Number(`${m[1]}.${m[2]}`), how: `R is a decimal point: ${m[1]}.${m[2]} pF`, tol: m[3] ? TOL[m[3]] : undefined };
  m = s.match(/^(\d{2})(\d)([A-Z])?$/);
  if (!m) return { error: 'Type the 3 digits printed on the capacitor, like 104, 473 or 4R7 (a tolerance letter may follow).' };
  if (m[3] && !TOL[m[3]]) return { error: `Tolerance letter ${m[3]} is not one of B, C, D, F, G, J, K, M, Z.` };
  const d3 = Number(m[2]);
  const mult = d3 === 8 ? 0.01 : d3 === 9 ? 0.1 : 10 ** d3;
  return { pF: Number(m[1]) * mult, how: `${m[1]} x 10^${d3 >= 8 ? (d3 === 8 ? -2 : -1) : d3} pF`, tol: m[3] ? TOL[m[3]] : undefined };
}
/** 3-digit code for a capacitance in picofarads, or '' if it cannot be written exactly. */
export function encodeCapacitor(pF: number): string {
  if (!(pF > 0)) return '';
  if (pF < 10) { const t = Math.round(pF * 10) / 10; return Math.abs(t - pF) < 1e-9 ? String(t).replace('.', 'R') : ''; }
  let e = Math.floor(Math.log10(pF)) - 1;
  const d = Math.round(pF / 10 ** e);
  if (Math.abs(d * 10 ** e - pF) > pF * 1e-9 || e > 9 || d < 10 || d > 99) return '';
  return `${d}${e}`;
}
export const capNames = (pF: number) => (pF >= 1e6 ? `${+(pF / 1e6).toPrecision(4)} uF` : pF >= 1e3 ? `${+(pF / 1e3).toPrecision(4)} nF` : `${+pF.toPrecision(4)} pF`);

/** Read a value typed with an SI prefix: "10k", "4.7u", "100nF", "1M", "2.2 mH". NaN if it cannot be read. */
export function parseVal(raw: string): number {
  const m = raw.trim().replace('µ', 'u').replace('μ', 'u').match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*([pnumkMG])?\s*[a-zA-ZΩ]{0,4}$/);
  if (!m) return NaN;
  const P: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, m: 1e-3, k: 1e3, M: 1e6, G: 1e9 };
  return Number(m[1]) * (m[2] ? P[m[2]] : 1);
}
