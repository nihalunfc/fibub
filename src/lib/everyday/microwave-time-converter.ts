// Microwave time between wattages: time at the new wattage = time x (recipe watts / your watts).
// Plain proportion (energy = power x time); fibub's own working. Real ovens vary, so check early.
export const WATTS = [600, 700, 800, 900, 1000, 1100, 1200];
export type Result = { error: string } | {
  seconds: number; clock: string; factor: number; standing: number; table: { watts: number; seconds: number; clock: string }[]; warn: string; steps: string;
};
export const clock = (sec: number) => { const s = Math.round(sec); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const toSeconds = (min: number, sec: number) => (Number.isFinite(min) ? min : 0) * 60 + (Number.isFinite(sec) ? sec : 0);

export function convert(o: { min: number; sec: number; recipeW: number; yourW: number; standing?: number }): Result {
  const base = toSeconds(o.min, o.sec);
  if (!(base > 0)) return { error: 'Type the cooking time from the package or recipe (minutes and/or seconds).' };
  if (base > 3 * 3600) return { error: 'That is over 3 hours. Check the time.' };
  if (!(o.recipeW > 0) || !(o.yourW > 0)) return { error: 'Type both wattages as numbers more than 0.' };
  if (o.recipeW > 3000 || o.yourW > 3000) return { error: 'Home microwaves are between about 500 and 1,800 watts. Check the wattage.' };
  const factor = o.recipeW / o.yourW;
  const seconds = Math.round(base * factor);
  const standing = Number.isFinite(o.standing as number) && (o.standing as number) > 0 ? (o.standing as number) : 0;
  let warn = '';
  if (o.yourW < 500) warn = 'Under about 500 watts, food heats very slowly and unevenly. Stir often and check the temperature.';
  else if (factor > 1.5 || factor < 0.67) warn = 'The two wattages are far apart, so the answer is rougher. Heat in short bursts and check.';
  const table = WATTS.map((w) => { const s = Math.round(base * (o.recipeW / w)); return { watts: w, seconds: s, clock: clock(s) }; });
  return { seconds, clock: clock(seconds), factor, standing, table, warn, steps: `${clock(base)} × ${o.recipeW} W ÷ ${o.yourW} W = ${clock(seconds)}` };
}
