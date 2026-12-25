// Pure helpers for the click speed test.
export const DURATIONS = [1, 5, 10, 30, 60];

/** Clicks per second, rounded to 2 places. */
export function cps(clicks: number, seconds: number): number {
  if (!(seconds > 0)) return 0;
  return Math.round((clicks / seconds) * 100) / 100;
}

export function rating(c: number): string {
  if (c < 3) return 'Slow and steady';
  if (c < 5) return 'Average';
  if (c < 7) return 'Quick';
  if (c < 9) return 'Very fast';
  if (c < 12) return 'Excellent';
  return 'Extreme (often a drag-click or a gaming mouse)';
}

/** Keep the best (highest CPS) result per duration for this session. */
export function updateBest(best: Record<number, number>, seconds: number, value: number): { best: Record<number, number>; isBest: boolean } {
  const isBest = !(seconds in best) || value > best[seconds];
  return { best: isBest ? { ...best, [seconds]: value } : best, isBest };
}

/** Count only real key presses of Space that are not auto-repeats. */
export function countsAsSpace(e: { code?: string; key?: string; repeat?: boolean; isTrusted?: boolean }): boolean {
  return !!e.isTrusted && !e.repeat && (e.code === 'Space' || e.key === ' ');
}
