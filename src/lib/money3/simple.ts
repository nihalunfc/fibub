// Simple interest: I = P x R x T / 100 (R a yearly percentage, T in years). No DOM.
export const toYears = (t: number, unit: 'y' | 'm' | 'd') => (unit === 'y' ? t : unit === 'm' ? t / 12 : t / 365);
export const fromYears = (y: number, unit: 'y' | 'm' | 'd') => (unit === 'y' ? y : unit === 'm' ? y * 12 : y * 365);
export const interest = (P: number, R: number, Y: number) => (P * R * Y) / 100;
export const compound = (P: number, R: number, Y: number, perYear: number) => P * Math.pow(1 + R / 100 / perYear, perYear * Y);
export type Solve = 'interest' | 'principal' | 'rate' | 'time';
export interface Known { P: number; R: number; Y: number; I: number }
export function solve(mode: Solve, v: { P: number; R: number; Y: number; I: number }): { k?: Known; why?: string } {
  const { P, R, Y, I } = v;
  if (mode === 'interest') return { k: { P, R, Y, I: interest(P, R, Y) } };
  if (mode === 'principal') { if (!(R > 0 && Y > 0)) return { why: 'Rate and time must both be more than 0 to find the principal.' }; return { k: { P: (I * 100) / (R * Y), R, Y, I } }; }
  if (mode === 'rate') { if (!(P > 0 && Y > 0)) return { why: 'Principal and time must both be more than 0 to find the rate.' }; return { k: { P, R: (I * 100) / (P * Y), Y, I } }; }
  if (!(P > 0 && R > 0)) return { why: 'Principal and rate must both be more than 0 to find the time.' };
  return { k: { P, R, Y: (I * 100) / (P * R), I } };
}
