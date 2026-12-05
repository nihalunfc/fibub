// Pizza dough maths (plain TypeScript, no DOM). The yeast rule is fibub's own rule of thumb.
export const STYLES = {
  ny: { name: 'New York', ball: 280, hyd: 62, salt: 2, oil: 2, sugar: 1, hours: 24, temp: 4 },
  neapolitan: { name: 'Neapolitan', ball: 250, hyd: 62, salt: 2.8, oil: 0, sugar: 0, hours: 24, temp: 4 },
  pan: { name: 'Pan (thick)', ball: 450, hyd: 70, salt: 2, oil: 3, sugar: 0, hours: 24, temp: 4 },
} as const;
export type StyleId = keyof typeof STYLES;
/** Instant dry yeast as % of flour: K divided by (hours x 2^((T-20)/10)): activity doubles about every 10 C. K = 2.4 gives about 0.3% for 24 h at 4 C and 0.1% for 24 h at 20 C. */
export const idyPercent = (hours: number, tempC: number): number => {
  const p = 2.4 / (hours * Math.pow(2, (tempC - 20) / 10));
  return Math.min(2, Math.max(0.02, p));
};
export const YEAST_X = { idy: 1, ady: 1.25, fresh: 3 } as const;
export type YeastType = keyof typeof YEAST_X;
export const toC = (f: number) => ((f - 32) * 5) / 9;
export function recipe(a: { balls: number; ball: number; hyd: number; salt: number; oil: number; sugar: number; hours: number; tempC: number; yeast: YeastType }) {
  const idy = idyPercent(a.hours, a.tempC), yp = idy * YEAST_X[a.yeast];
  const dough = a.balls * a.ball;
  const total = 100 + a.hyd + a.salt + a.oil + a.sugar + yp;
  const flour = (dough * 100) / total;
  const f = (p: number) => (flour * p) / 100;
  return { dough, flour, water: f(a.hyd), salt: f(a.salt), oil: f(a.oil), sugar: f(a.sugar), yeast: f(yp), yeastPct: yp, idyPct: idy, total };
}
