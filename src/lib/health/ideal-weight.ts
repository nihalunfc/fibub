// Healthy weight range from height (BMI cut-offs) and the four classic "ideal body weight" formulas. Adults only. Not medical advice.
// BMI 18.5 to 24.9 (WHO). Asian cut-offs 23 and 27.5 (WHO expert consultation, Lancet 2004). Formulas as listed by Pai and Paloucek, Ann Pharmacother 2000.
export type Sex = 'm' | 'f';
export const FORMULAS: Record<string, { name: string; year: number; m: [number, number]; f: [number, number] }> = {
  devine: { name: 'Devine', year: 1974, m: [50, 2.3], f: [45.5, 2.3] },
  robinson: { name: 'Robinson', year: 1983, m: [52, 1.9], f: [49, 1.7] },
  miller: { name: 'Miller', year: 1983, m: [56.2, 1.41], f: [53.1, 1.36] },
  hamwi: { name: 'Hamwi', year: 1964, m: [48, 2.7], f: [45.5, 2.2] },
};
const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
export const inchesToCm = (ft: number, inch: number) => (pos(ft) * 12 + pos(inch)) * 2.54;
export const kgToLb = (kg: number) => kg * 2.2046226;
export interface Range { lo: number; hi: number }
/** Weight range in kg for a BMI range at a given height. */
export const bmiRange = (cm: number, lo: number, hi: number): Range => { const m = pos(cm) / 100; return { lo: lo * m * m, hi: hi * m * m }; };
export const bmi = (kg: number, cm: number) => { const m = pos(cm) / 100; return m > 0 ? pos(kg) / (m * m) : 0; };
export function formulas(cm: number, sex: Sex) {
  const over = pos(cm) / 2.54 - 60;
  return Object.entries(FORMULAS).map(([id, f]) => { const [base, per] = f[sex]; return { id, name: f.name, year: f.year, kg: base + per * over }; });
}
export function ideal(cm: number, sex: Sex, asian: boolean) {
  const f = formulas(cm, sex);
  const kgs = f.map((x) => x.kg);
  const range = bmiRange(cm, 18.5, asian ? 22.9 : 24.9);
  return { formulas: f, formulaLow: Math.min(...kgs), formulaHigh: Math.max(...kgs), range, short: pos(cm) / 2.54 < 60 };
}
export function bmiBand(b: number, asian: boolean) {
  if (b <= 0) return '';
  if (b < 18.5) return 'underweight';
  if (b < (asian ? 23 : 25)) return 'in the healthy range';
  if (b < (asian ? 27.5 : 30)) return 'overweight';
  return 'in the obese range';
}
