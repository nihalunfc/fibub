// Work back from serving time (fibub's own scheduling; no outside rules). Times are minutes after midnight on serving day;
// negative means the day before.
export type Dish = { name: string; prep: number; cook: number; rest: number; oven: boolean; temp: number };
export type Step = { at: number; dish: string; what: string };
export type Clash = { a: string; b: string; from: number; to: number; tempA: number; tempB: number };
export type Plan = { ok: false; msg: string } | { ok: true; steps: Step[]; start: number; clashes: Clash[]; total: number };
const num = (v: number) => Number.isFinite(v) && v >= 0;
export function plan(dishes: Dish[], serve: number, tolerance = 15): Plan {
  if (!Number.isFinite(serve)) return { ok: false, msg: 'Pick the time you want to serve.' };
  const list = dishes.filter((d) => d.name.trim() !== '' || d.prep + d.cook + d.rest > 0);
  if (!list.length) return { ok: false, msg: 'Add at least one dish with a name and some minutes.' };
  for (const d of list) {
    if (!num(d.prep) || !num(d.cook) || !num(d.rest)) return { ok: false, msg: `Check the minutes for "${d.name || 'a dish'}": use 0 or more.` };
    if (d.prep + d.cook + d.rest <= 0) return { ok: false, msg: `"${d.name || 'A dish'}" needs some minutes in prep, cooking or rest.` };
    if (d.prep + d.cook + d.rest > 48 * 60) return { ok: false, msg: `"${d.name}" takes more than 48 hours. Check the minutes.` };
  }
  const steps: Step[] = [], ovens: { name: string; from: number; to: number; temp: number }[] = [];
  list.forEach((d, k) => {
    const name = d.name.trim() || `Dish ${k + 1}`;
    const end = serve - d.rest, cookStart = end - d.cook, prepStart = cookStart - d.prep;
    if (d.prep > 0) steps.push({ at: prepStart, dish: name, what: 'Start preparing' });
    if (d.cook > 0) steps.push({ at: cookStart, dish: name, what: d.oven ? `Put in the oven${num(d.temp) && d.temp > 0 ? ` at ${d.temp}°` : ''}` : 'Start cooking' });
    if (d.rest > 0) steps.push({ at: end, dish: name, what: 'Take out and rest' });
    if (d.oven && d.cook > 0) ovens.push({ name, from: cookStart, to: end, temp: d.temp });
  });
  steps.push({ at: serve, dish: 'Everything', what: 'Serve' });
  steps.sort((p, q) => p.at - q.at || (p.what === 'Serve' ? 1 : 0) - (q.what === 'Serve' ? 1 : 0));
  const clashes: Clash[] = [];
  for (let x = 0; x < ovens.length; x++) for (let y = x + 1; y < ovens.length; y++) {
    const A = ovens[x], B = ovens[y], from = Math.max(A.from, B.from), to = Math.min(A.to, B.to);
    if (to > from && Math.abs((A.temp || 0) - (B.temp || 0)) > tolerance) clashes.push({ a: A.name, b: B.name, from, to, tempA: A.temp, tempB: B.temp });
  }
  return { ok: true, steps, start: steps[0].at, clashes, total: serve - steps[0].at };
}
/** "18:30", or "18:30 (day before)" for a time before midnight. */
export function clock(min: number): string {
  const day = Math.floor(min / 1440), m = ((Math.round(min) % 1440) + 1440) % 1440;
  const t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return day < 0 ? `${t} (day before)` : t;
}
export const hm = (min: number) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h ${m ? m + ' min' : ''}`.trim() : `${m} min`; };
