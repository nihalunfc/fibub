// Pure maths for the Powerlifting score tool (#T1921). No DOM.
// Wilks (2020) and DOTS: points = total x 500 / polynomial(bodyweight kg). IPF GL: points = total x 100 / (A - B e^(-C x bodyweight kg)).
// Coefficients as published (see the tool's guide.md sources); GL is the IPF's own 2020 formula.
export type Sex = 'male' | 'female';
export type Gear = 'classic' | 'equipped';
export type Lifts = 'total' | 'bench';
export const LB = 0.45359237;

const WILKS2020 = {
  male: [47.46178854, 8.472061379, 0.07369410346, -0.001395833811, 7.07665973070743e-6, -1.20804336482315e-8],
  female: [-125.4255398, 13.71219419, -0.03307250631, -0.001050400051, 9.38773881462799e-6, -2.3334613884954e-8],
} as const;
const DOTS = {
  male: [-307.75076, 24.090025, -0.1918759221, 0.0007391293, -0.000001093],
  female: [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706],
} as const;
// IPF GL 2020 constants [A, B, C]
const GL: Record<Sex, Record<Gear, Record<Lifts, readonly [number, number, number]>>> = {
  male: {
    classic: { total: [1199.72839, 1025.18162, 0.00921], bench: [320.98041, 281.40258, 0.01008] },
    equipped: { total: [1236.25115, 1449.21864, 0.01644], bench: [381.22073, 733.79378, 0.02398] },
  },
  female: {
    classic: { total: [610.32796, 1045.59282, 0.03048], bench: [142.40398, 442.52671, 0.04724] },
    equipped: { total: [758.63878, 949.31382, 0.02435], bench: [221.82209, 357.00377, 0.02937] },
  },
};

export const poly = (c: readonly number[], x: number) => c.reduce((s, k, i) => s + k * x ** i, 0);
/** Wilks (2020) coefficient: 500 / polynomial of bodyweight (kg). */
export const wilksCoef = (sex: Sex, bw: number) => 500 / poly(WILKS2020[sex], bw);
/** DOTS coefficient: 500 / polynomial of bodyweight (kg). */
export const dotsCoef = (sex: Sex, bw: number) => 500 / poly(DOTS[sex], bw);
/** IPF GL coefficient, rounded to 6 decimals as the IPF does. */
export const glCoef = (sex: Sex, gear: Gear, lifts: Lifts, bw: number) => {
  const [A, B, C] = GL[sex][gear][lifts];
  return Math.round((100 / (A - B * Math.exp(-C * bw))) * 1e6) / 1e6;
};
/** Bodyweight (kg) both polynomial formulas were fitted on, roughly. Outside it the points are only a rough guide. */
export const FIT_MIN = 40, FIT_MAX = 200;

export type ScoreResult = {
  ok: boolean; message: string; note: string;
  totalKg: number; bwKg: number;
  wilks: number; dots: number; gl: number;
  wilksCoef: number; dotsCoef: number; glCoef: number;
};
export const toKg = (v: number, unit: 'kg' | 'lb') => (unit === 'lb' ? v * LB : v);
export function parseNum(s: string): number { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) ? v : 0; }

export function score(totalIn: number, bwIn: number, unit: 'kg' | 'lb', sex: Sex, gear: Gear, lifts: Lifts): ScoreResult {
  const z = { totalKg: 0, bwKg: 0, wilks: 0, dots: 0, gl: 0, wilksCoef: 0, dotsCoef: 0, glCoef: 0, note: '' };
  const bad = (message: string): ScoreResult => ({ ok: false, message, ...z });
  if (!(bwIn > 0)) return bad('Type your bodyweight.');
  if (!(totalIn > 0)) return bad(lifts === 'bench' ? 'Type your bench press (the best single lift) to get points.' : 'Type your total (squat + bench + deadlift) to get points.');
  const bw = toKg(bwIn, unit), total = toKg(totalIn, unit);
  if (bw < 30 || bw > 300) return bad('Bodyweight must be between 30 and 300 kg (66 to 661 lb).');
  if (total > 1500) return bad('That total looks too big (the world record is under 1,300 kg). Check the number and the unit.');
  const wc = wilksCoef(sex, bw), dc = dotsCoef(sex, bw), gc = glCoef(sex, gear, lifts, bw);
  let note = '';
  if (bw < FIT_MIN || bw > FIT_MAX) note = `Wilks and DOTS were fitted to bodyweights of about ${FIT_MIN} to ${FIT_MAX} kg, so at ${Math.round(bw)} kg treat them as rough.`;
  else if (sex === 'female' && bw > 150) note = 'Few women over 150 kg were in the data these formulas were fitted on, so treat the points as rough.';
  if (lifts === 'bench') note = (note ? note + ' ' : '') + 'Wilks and DOTS are made for a three-lift total; for a bench-only score use the GL number.';
  return { ok: true, message: '', note, totalKg: total, bwKg: bw, wilks: total * wc, dots: total * dc, gl: total * gc, wilksCoef: wc, dotsCoef: dc, glCoef: gc };
}
/** Total (kg) needed to reach a number of points at a bodyweight, for each formula. */
export const totalFor = (points: number, coef: number) => (coef > 0 ? points / coef : 0);
