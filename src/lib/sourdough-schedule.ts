// Sourdough schedule: starter feeding amounts and a timeline worked back from the bake time.
// Times are rules of thumb at 24 C: warmer is faster, cooler is slower. Real dough is ready by look and feel, not by the clock.
export const RATIOS = { '1:1:1': [1, 1, 1], '1:2:2': [1, 2, 2], '1:5:5': [1, 5, 5] } as const;
export type RatioId = keyof typeof RATIOS;
/** Hours for a starter to peak at 24 C after feeding at this ratio (middle of the usual 4-6, 6-8 and 10-12 hour ranges). */
export const PEAK_H: Record<RatioId, number> = { '1:1:1': 5, '1:2:2': 7, '1:5:5': 11 };
export const REF_C = 24;
/** Rule of thumb: every 8 C warmer halves the rise time, every 8 C cooler doubles it. Kept between 10 and 35 C. */
export const tempFactor = (c: number) => Math.pow(2, (REF_C - Math.min(35, Math.max(10, c))) / 8);
export type Feed = { ok: false; msg: string } | { ok: true; starter: number; flour: number; water: number; parts: number };
export function feed(total: number, ratio: RatioId): Feed {
  if (!Number.isFinite(total) || total <= 0) return { ok: false, msg: 'Type how much fed starter you want in grams, more than 0.' };
  if (total > 100000) return { ok: false, msg: 'That is too much starter. Check the number.' };
  const [s, f, w] = RATIOS[ratio], p = s + f + w, r = (n: number) => Math.round(n * 10) / 10;
  return { ok: true, starter: r(total * s / p), flour: r(total * f / p), water: r(total * w / p), parts: p };
}
const round5 = (min: number) => Math.round(min / 5) * 5;
export type Step = { id: string; at: number; label: string; note: string };
export type Plan = { ok: false; msg: string } | { ok: true; steps: Step[]; factor: number; levainMin: number; bulkMin: number; proofMin: number };
export type Opts = { bake: number; temp: number; ratio: RatioId; cold: boolean; coldH: number; autolyse: boolean };
const MIN = 60000;
export function plan(o: Opts): Plan {
  if (!Number.isFinite(o.bake)) return { ok: false, msg: 'Choose the day and time you want to put the loaf in the oven.' };
  if (!Number.isFinite(o.temp) || o.temp < 5 || o.temp > 40) return { ok: false, msg: 'Type a kitchen temperature between 5 and 40 C.' };
  if (o.cold && !(o.coldH >= 4 && o.coldH <= 48)) return { ok: false, msg: 'Cold proof in the fridge: choose 4 to 48 hours.' };
  const k = tempFactor(o.temp), levainMin = round5(PEAK_H[o.ratio] * 60 * k), bulkMin = round5(5 * 60 * k), proofMin = o.cold ? Math.round(o.coldH * 60) : round5(90 * k);
  const preheat = o.bake - 45 * MIN, shape = o.bake - proofMin * MIN, pre = shape - 30 * MIN, mix = pre - bulkMin * MIN, aut = mix - 60 * MIN, fd = (o.autolyse ? aut : mix) - levainMin * MIN;
  const steps: Step[] = [
    { id: 'feed', at: fd, label: 'Feed the starter', note: `Build the levain. Ready to use about ${(levainMin / 60).toFixed(1)} h later, domed and bubbly.` },
    ...(o.autolyse ? [{ id: 'autolyse', at: aut, label: 'Mix flour and water', note: 'Rest 1 hour (autolyse).' }] : []),
    { id: 'mix', at: mix, label: 'Add levain and salt, mix', note: `Bulk rise starts, about ${(bulkMin / 60).toFixed(1)} h with a few folds.` },
    { id: 'preshape', at: pre, label: 'Pre-shape', note: 'Rest 30 minutes on the bench.' },
    { id: 'shape', at: shape, label: o.cold ? 'Final shape, into the fridge' : 'Final shape, proof', note: o.cold ? `Cold proof about ${o.coldH} h.` : `Proof about ${(proofMin / 60).toFixed(1)} h at room temperature.` },
    { id: 'preheat', at: preheat, label: 'Heat the oven', note: 'About 45 minutes with the pot or stone inside.' },
    { id: 'bake', at: o.bake, label: 'Bake', note: 'Loaf goes in. Usually 40 to 50 minutes.' },
  ].sort((a, b) => a.at - b.at);
  return { ok: true, steps, factor: k, levainMin, bulkMin, proofMin };
}
