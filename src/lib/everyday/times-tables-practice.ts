// Times tables practice: question lists, scoring, tricky facts. No DOM.
export type Q = { a: number; b: number };
export type Mode = 'order' | 'mixed' | 'timed';
export const ans = (q: Q) => q.a * q.b;
export const label = (q: Q) => `${q.a} × ${q.b}`;
/** Fisher-Yates with an injectable random so tests are repeatable. */
export function shuffle<T>(l: T[], rnd: () => number = Math.random): T[] {
  const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
/** Every fact for the chosen tables, times 1..maxMul. */
export function allFacts(tables: number[], maxMul: number): Q[] {
  const t = [...new Set(tables)].filter((n) => Number.isInteger(n) && n >= 1 && n <= 20).sort((x, y) => x - y);
  const m = Math.min(20, Math.max(1, Math.floor(maxMul) || 12));
  return t.flatMap((a) => Array.from({ length: m }, (_, i) => ({ a, b: i + 1 })));
}
/** In order: table by table, 1 to max. Mixed: a shuffled round of `count` facts (all facts if fewer). Timed: an endless shuffled supply. */
export function build(mode: Mode, tables: number[], maxMul: number, rnd: () => number = Math.random, count = 20): Q[] {
  const f = allFacts(tables, maxMul);
  if (!f.length) return [];
  if (mode === 'order') return f;
  const s = shuffle(f, rnd);
  if (mode === 'mixed') return s.slice(0, Math.min(count, s.length));
  const out: Q[] = []; while (out.length < 200) out.push(...shuffle(f, rnd)); return out;
}
export type Score = { right: number; asked: number; misses: Map<string, number> };
export const newScore = (): Score => ({ right: 0, asked: 0, misses: new Map() });
/** Parse a typed answer. Returns NaN for blank or not-a-whole-number. */
export const parseAnswer = (s: string) => { const t = s.trim(); return /^\d{1,4}$/.test(t) ? Number(t) : NaN; };
export function record(sc: Score, q: Q, given: number): boolean {
  const ok = given === ans(q); sc.asked++;
  if (ok) sc.right++; else sc.misses.set(label(q), (sc.misses.get(label(q)) || 0) + 1);
  return ok;
}
export const percent = (sc: Score) => (sc.asked ? Math.round((sc.right / sc.asked) * 100) : 0);
/** Most-missed facts first. */
export const tricky = (sc: Score) => [...sc.misses.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], undefined, { numeric: true }));
export function chart(tables: number[], maxMul: number) {
  const t = [...new Set(tables)].filter((n) => n >= 1 && n <= 20).sort((a, b) => a - b);
  const m = Math.min(20, Math.max(1, Math.floor(maxMul) || 12));
  return { head: ['×', ...Array.from({ length: m }, (_, i) => String(i + 1))], rows: t.map((a) => [String(a), ...Array.from({ length: m }, (_, i) => String(a * (i + 1)))]) };
}
export const verdict = (p: number, asked: number) => !asked ? 'Answer a few questions to see a score.' : p === 100 ? 'Perfect score. Try a bigger table or the timed round.' : p >= 80 ? 'Great work. Practise the tricky facts below.' : p >= 50 ? 'Good start. Do the tricky facts again.' : 'Keep going. Little and often works best; try one table at a time.';
