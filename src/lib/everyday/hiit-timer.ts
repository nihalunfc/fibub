// Pure maths for the HIIT timer (#T1920). No DOM, no clock: the page passes elapsed milliseconds in.
export type Kind = 'prep' | 'work' | 'rest' | 'setrest' | 'cool';
export type Plan = { prep: number; work: number; rest: number; rounds: number; sets: number; setRest: number; cool: number; skipLastRest: boolean };
export type Seg = { kind: Kind; sec: number; round: number; set: number; start: number };
export const LIMITS = { sec: 3600, rounds: 200, sets: 50 };
export const PRESETS: { id: string; name: string; plan: Plan; note: string }[] = [
  { id: 'tabata', name: 'Tabata', plan: { prep: 10, work: 20, rest: 10, rounds: 8, sets: 1, setRest: 60, cool: 0, skipLastRest: true }, note: '20 s hard, 10 s rest, 8 rounds (the Tabata protocol).' },
  { id: 'emom', name: 'EMOM 10', plan: { prep: 10, work: 60, rest: 0, rounds: 10, sets: 1, setRest: 60, cool: 0, skipLastRest: true }, note: 'Every minute on the minute: start a task each minute, rest with what is left.' },
  { id: 'classic', name: '30 / 30', plan: { prep: 10, work: 30, rest: 30, rounds: 10, sets: 1, setRest: 60, cool: 0, skipLastRest: true }, note: '30 s work, 30 s rest, 10 rounds.' },
  { id: 'long', name: '40 / 20', plan: { prep: 10, work: 40, rest: 20, rounds: 6, sets: 3, setRest: 60, cool: 0, skipLastRest: true }, note: '40 s work, 20 s rest, 6 rounds, 3 sets with a minute between sets.' },
  { id: 'beginner', name: 'Easy start', plan: { prep: 10, work: 20, rest: 40, rounds: 6, sets: 1, setRest: 60, cool: 60, skipLastRest: true }, note: '20 s work and 40 s rest for 6 rounds, then a 1 minute cool-down.' },
];
const clampInt = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : lo);
export function cleanPlan(p: Plan): Plan {
  return { prep: clampInt(p.prep, 0, LIMITS.sec), work: clampInt(p.work, 1, LIMITS.sec), rest: clampInt(p.rest, 0, LIMITS.sec), rounds: clampInt(p.rounds, 1, LIMITS.rounds),
    sets: clampInt(p.sets, 1, LIMITS.sets), setRest: clampInt(p.setRest, 0, LIMITS.sec), cool: clampInt(p.cool, 0, LIMITS.sec), skipLastRest: !!p.skipLastRest };
}
/** The whole session as a list of steps, in order. Zero-length steps are left out. */
export function buildPlan(raw: Plan): Seg[] {
  const p = cleanPlan(raw), segs: Seg[] = []; let t = 0;
  const add = (kind: Kind, sec: number, round: number, set: number) => { if (sec > 0) { segs.push({ kind, sec, round, set, start: t }); t += sec; } };
  add('prep', p.prep, 0, 0);
  for (let s = 1; s <= p.sets; s++) {
    for (let r = 1; r <= p.rounds; r++) {
      add('work', p.work, r, s);
      const lastRound = r === p.rounds, lastSet = s === p.sets;
      if (!lastRound) add('rest', p.rest, r, s);
      else if (!lastSet) add('setrest', p.setRest, r, s);
      else if (!p.skipLastRest && p.cool === 0) add('rest', p.rest, r, s);
    }
  }
  add('cool', p.cool, p.rounds, p.sets);
  return segs;
}
export const totalSec = (segs: Seg[]) => segs.reduce((a, s) => a + s.sec, 0);
export const workSec = (segs: Seg[]) => segs.filter((s) => s.kind === 'work').reduce((a, s) => a + s.sec, 0);
export type Where = { done: boolean; index: number; seg: Seg | null; leftMs: number; elapsedMs: number; totalMs: number; next: Seg | null };
/** Which step we are in after `elapsedMs` of running time. */
export function whereAt(segs: Seg[], elapsedMs: number): Where {
  const totalMs = totalSec(segs) * 1000, e = Math.max(0, elapsedMs);
  if (!segs.length || e >= totalMs) return { done: true, index: segs.length, seg: null, leftMs: 0, elapsedMs: totalMs, totalMs, next: null };
  let lo = 0, hi = segs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (segs[m].start * 1000 <= e) lo = m; else hi = m - 1; }
  const seg = segs[lo];
  return { done: false, index: lo, seg, leftMs: (seg.start + seg.sec) * 1000 - e, elapsedMs: e, totalMs, next: segs[lo + 1] ?? null };
}
/** m:ss, or h:mm:ss over an hour. */
export function mmss(sec: number): string {
  const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
/** Whole seconds to show on a countdown: rounds up so 0:00 only appears when the step is over. */
export const showSec = (leftMs: number) => Math.max(0, Math.ceil(leftMs / 1000 - 1e-9));
export const LABEL: Record<Kind, string> = { prep: 'Get ready', work: 'Work', rest: 'Rest', setrest: 'Rest between sets', cool: 'Cool down' };
/** Words to say out loud when a step starts. */
export function spoken(seg: Seg, p: Plan): string {
  if (seg.kind === 'prep') return 'Get ready';
  if (seg.kind === 'work') return p.rounds > 1 || p.sets > 1 ? `Work. Round ${seg.round}${p.sets > 1 ? ` of set ${seg.set}` : ''}` : 'Work';
  if (seg.kind === 'rest') return 'Rest';
  if (seg.kind === 'setrest') return `Set ${seg.set} done. Rest`;
  return 'Cool down';
}
export function summary(raw: Plan): string {
  const p = cleanPlan(raw), segs = buildPlan(p);
  return `${p.work} s work / ${p.rest} s rest x ${p.rounds} rounds${p.sets > 1 ? ` x ${p.sets} sets` : ''}: ${mmss(totalSec(segs))} in all, ${mmss(workSec(segs))} of work`;
}
