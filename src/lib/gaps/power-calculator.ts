// Electrical power maths for single- and three-phase AC. Plain TypeScript, no DOM.
// kW = real power, kVA = apparent power, kVAR = reactive power, pf = power factor (0 to 1, lagging).
export type Phases = 1 | 3;
export type Known = { V?: number; A?: number; kW?: number; kVA?: number; kVAR?: number; pf?: number };
export type Solved = { V?: number; A?: number; kW?: number; kVA?: number; kVAR?: number; pf?: number; warnings: string[] };

export const phaseFactor = (ph: Phases) => (ph === 3 ? Math.sqrt(3) : 1);
const has = (x: number | undefined): x is number => typeof x === 'number' && Number.isFinite(x);

/** Fill in every value that can be worked out from the ones given. Blank means unknown. */
export function solvePower(ph: Phases, given: Known): Solved {
  const k = phaseFactor(ph);
  const v: Known = {};
  for (const key of ['V', 'A', 'kW', 'kVA', 'kVAR', 'pf'] as const) if (has(given[key])) v[key] = given[key];
  const warnings: string[] = [];
  if (has(v.pf) && (v.pf <= 0 || v.pf > 1)) { warnings.push('Power factor must be above 0 and at most 1.'); delete v.pf; }
  for (const key of ['V', 'A', 'kW', 'kVA', 'kVAR'] as const) if (has(v[key]) && v[key]! < 0) { warnings.push('Use positive numbers only.'); delete v[key]; }
  const set = (key: keyof Known, val: number) => { if (!has(v[key]) && Number.isFinite(val)) { v[key] = val; return true; } return false; };
  for (let pass = 0; pass < 8; pass++) {
    let ch = false;
    const { V, A, kW: P, kVA: S, kVAR: Q, pf } = v;
    if (has(V) && has(A)) ch = set('kVA', (k * V * A) / 1000) || ch;
    if (has(S) && has(V) && V > 0) ch = set('A', (S * 1000) / (k * V)) || ch;
    if (has(S) && has(A) && A > 0) ch = set('V', (S * 1000) / (k * A)) || ch;
    if (has(S) && has(pf)) ch = set('kW', S * pf) || ch;
    if (has(P) && has(S) && S > 0) ch = set('pf', Math.min(1, P / S)) || ch;
    if (has(P) && has(pf)) ch = set('kVA', P / pf) || ch;
    if (has(S) && has(P)) ch = set('kVAR', Math.sqrt(Math.max(0, S * S - P * P))) || ch;
    if (has(S) && has(Q)) ch = set('kW', Math.sqrt(Math.max(0, S * S - Q * Q))) || ch;
    if (has(P) && has(Q)) ch = set('kVA', Math.hypot(P, Q)) || ch;
    if (has(P) && has(pf)) ch = set('kVAR', P * Math.tan(Math.acos(pf))) || ch;
    if (has(Q) && has(pf) && pf < 1) ch = set('kW', Q / Math.tan(Math.acos(pf))) || ch;
    if (has(S) && has(pf)) ch = set('kVAR', S * Math.sin(Math.acos(pf))) || ch;
    if (has(Q) && has(pf) && pf < 1) ch = set('kVA', Q / Math.sin(Math.acos(pf))) || ch;
    if (has(P) && has(Q) && P + Q > 0) ch = set('pf', P / Math.hypot(P, Q)) || ch;
    if (has(Q) && has(S) && S > 0) ch = set('pf', Math.sqrt(Math.max(0, 1 - (Q / S) ** 2))) || ch;
    if (!ch) break;
  }
  // Check that the numbers the user typed agree with each other.
  const S = v.kVA, P = v.kW, Q = v.kVAR;
  if (has(S) && has(P) && P > S * 1.001) warnings.push('Real power (kW) cannot be bigger than apparent power (kVA).');
  if (has(S) && has(P) && has(Q) && Math.abs(S * S - P * P - Q * Q) > 0.01 * S * S + 1e-9) warnings.push('The kW, kVAR and kVA you typed do not fit together (kVA squared = kW squared + kVAR squared). The first values were used.');
  if (has(v.V) && has(v.A) && has(S) && Math.abs(S - (k * v.V * v.A) / 1000) > 0.01 * S + 1e-9) warnings.push('Volts, amps and kVA you typed do not agree. Clear one of them.');
  return { ...v, warnings };
}

export const HP_KW = 0.7457; // 1 mechanical (imperial) horsepower in kW
export const HP_METRIC_KW = 0.73550; // 1 metric horsepower (PS) in kW

/** Motor full-load current from shaft output power. eff and pf are fractions (0.9 = 90%). */
export function motorCurrent(o: { power: number; unit: 'hp' | 'kW'; V: number; ph: Phases; eff: number; pf: number }) {
  const outKw = o.unit === 'hp' ? o.power * HP_KW : o.power;
  const inKw = outKw / o.eff;
  const kva = inKw / o.pf;
  const A = (kva * 1000) / (phaseFactor(o.ph) * o.V);
  return { outKw, inKw, kva, A, lossKw: inKw - outKw };
}

/** Capacitor kVAR needed to raise power factor from pf1 to pf2 at real power kW. */
export function pfCorrection(o: { kW: number; pf1: number; pf2: number; V?: number; f?: number; ph?: Phases }) {
  const t = (pf: number) => Math.tan(Math.acos(pf));
  const kvar = o.kW * (t(o.pf1) - t(o.pf2));
  const before = o.kW / o.pf1, after = o.kW / o.pf2;
  let microF: number | null = null;
  if (o.V && o.f && kvar > 0) {
    // Delta-connected bank: each of the 3 capacitors sees the line voltage. Single-phase: one capacitor.
    const n = o.ph === 3 ? 3 : 1;
    microF = ((kvar * 1000) / (n * 2 * Math.PI * o.f * o.V * o.V)) * 1e6;
  }
  return { kvar, kvaBefore: before, kvaAfter: after, microF };
}
