// Breathing patterns. Times in seconds. No DOM.
export type Pattern = { name: string; in: number; hold1: number; out: number; hold2: number };
export const PATTERNS: Record<string, Pattern> = {
  box: { name: 'Box breathing', in: 4, hold1: 4, out: 4, hold2: 4 },
  '478': { name: '4-7-8 breathing', in: 4, hold1: 7, out: 8, hold2: 0 },
  coherent: { name: 'Coherent breathing', in: 5.5, hold1: 0, out: 5.5, hold2: 0 }, // 11 s a breath = 5.45 breaths a minute, usually called 5.5
  custom: { name: 'My own pattern', in: 4, hold1: 2, out: 6, hold2: 0 },
};
export type Phase = 'Breathe in' | 'Hold' | 'Breathe out' | 'Rest';
export const cycleLen = (p: Pattern) => p.in + p.hold1 + p.out + p.hold2;
export const breathsPerMin = (p: Pattern) => 60 / cycleLen(p);

/** Where in the cycle are we after this many seconds? progress runs 0..1 inside the phase; size is 0 (empty lungs) to 1 (full). */
export function phaseAt(elapsed: number, p: Pattern) {
  const len = cycleLen(p), t = ((elapsed % len) + len) % len, cycle = Math.floor(elapsed / len);
  const segs: [Phase, number, number][] = [['Breathe in', p.in, 0], ['Hold', p.hold1, 1], ['Breathe out', p.out, 2], ['Rest', p.hold2, 3]];
  let at = 0;
  for (const [phase, d, k] of segs) {
    if (d <= 0) continue;
    if (t < at + d) {
      const progress = (t - at) / d, left = at + d - t;
      const size = k === 0 ? progress : k === 1 ? 1 : k === 2 ? 1 - progress : 0;
      return { phase, progress, left, size, cycle };
    }
    at += d;
  }
  return { phase: 'Breathe in' as Phase, progress: 0, left: p.in, size: 0, cycle };
}

export function valid(p: Pattern): string {
  const v = [p.in, p.hold1, p.out, p.hold2];
  if (v.some((x) => !Number.isFinite(x) || x < 0 || x > 30)) return 'Each time must be a number from 0 to 30 seconds.';
  if (p.in <= 0 || p.out <= 0) return 'Breathe in and breathe out need more than 0 seconds.';
  return '';
}
