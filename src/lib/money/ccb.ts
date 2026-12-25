// Canada Child Benefit maths (#T1177). Plain TypeScript, no DOM.
// Benefit year July 2026 to June 2027, based on 2025 adjusted family net income (AFNI).
// Source: canada.ca "Canada child benefit: How much you can get" and "Child disability benefit", checked 2026-12-05.
export const CCB = {
  year: 'July 2026 to June 2027', base: '2025',
  under6: 8157, from6: 6883, t1: 38237, t2: 82847,
  rate1: [0.07, 0.135, 0.19, 0.23], fixed2: [3123, 6022, 8476, 10260], rate2: [0.032, 0.057, 0.08, 0.095],
  cdb: 3480, cdbRate1: 0.032, cdbRate2: 0.057,
};
export interface In { afni: number; under6: number; from6: number; disabled: number }
export interface Out { children: number; max: number; reduction: number; annual: number; monthly: number; cdbMax: number; cdbReduction: number; cdb: number; cdbMonthly: number; total: number; totalMonthly: number; perUnder6: number; perFrom6: number }

const wh = (x: number) => Math.max(0, Math.floor(x));
export function ccb(a: In): Out {
  const u = wh(a.under6), o = wh(a.from6), n = u + o;
  const afni = Math.max(0, a.afni);
  const dis = Math.min(wh(a.disabled), n);
  const max = u * CCB.under6 + o * CCB.from6;
  let reduction = 0;
  if (n > 0) {
    const i = Math.min(n, 4) - 1;
    reduction = afni > CCB.t2 ? CCB.fixed2[i] + CCB.rate2[i] * (afni - CCB.t2) : Math.max(0, afni - CCB.t1) * CCB.rate1[i];
  }
  const annual = Math.max(0, max - reduction);
  const cdbMax = dis * CCB.cdb;
  const cdbReduction = dis > 0 && afni > CCB.t2 ? (dis === 1 ? CCB.cdbRate1 : CCB.cdbRate2) * (afni - CCB.t2) : 0;
  const cdb = Math.max(0, cdbMax - cdbReduction);
  const share = max > 0 ? annual / max : 0;
  return { children: n, max, reduction: Math.min(reduction, max), annual, monthly: annual / 12, cdbMax, cdbReduction, cdb, cdbMonthly: cdb / 12, total: annual + cdb, totalMonthly: (annual + cdb) / 12, perUnder6: CCB.under6 * share, perFrom6: CCB.from6 * share };
}
/** AFNI at which the CCB (not the CDB) reaches 0, or null with no children. */
export function zeroPoint(a: Omit<In, 'afni'>): number | null {
  if (wh(a.under6) + wh(a.from6) < 1) return null;
  let lo = 0, hi = 5e6;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ccb({ ...a, afni: mid }).annual > 0) lo = mid; else hi = mid; }
  return Math.ceil(hi);
}
