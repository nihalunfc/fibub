// Uptime budget: allowed downtime for an availability %, the reverse, and series/parallel availability.
// Year = 365 days, month = a twelfth of a year, quarter = a quarter of a year.
export const DAY = 86400;
export const PERIODS: { id: string; label: string; seconds: number }[] = [
  { id: 'day', label: 'Per day', seconds: DAY },
  { id: 'week', label: 'Per week', seconds: 7 * DAY },
  { id: 'month', label: 'Per month', seconds: (365 * DAY) / 12 },
  { id: 'quarter', label: 'Per quarter', seconds: (365 * DAY) / 4 },
  { id: 'year', label: 'Per year', seconds: 365 * DAY },
];

/** Seconds of downtime allowed in a period at availability pct (0 to 100). NaN if pct is not valid. */
export function downtimeSeconds(pct: number, periodSeconds: number): number {
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) return NaN;
  return ((100 - pct) / 100) * periodSeconds;
}

/** Availability % when downtimeSec of downtime happened in a period. NaN if out of range. */
export function availabilityFromDowntime(downtimeSec: number, periodSeconds: number): number {
  if (!Number.isFinite(downtimeSec) || downtimeSec < 0 || downtimeSec > periodSeconds) return NaN;
  return (1 - downtimeSec / periodSeconds) * 100;
}

/** Plain-words duration, e.g. "8 h 45 min 36 s". */
export function formatDuration(sec: number): string {
  if (!Number.isFinite(sec)) return '';
  if (sec <= 0) return '0 s';
  if (sec < 60) return (sec < 10 ? +sec.toFixed(2) : +sec.toFixed(1)) + ' s';
  let s = Math.round(sec);
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const parts: string[] = [];
  if (d) parts.push(d + ' d');
  if (h) parts.push(h + ' h');
  if (m) parts.push(m + ' min');
  if (s && !d) parts.push(s + ' s');
  return parts.join(' ');
}

/** Parts that must all work (in series): multiply the availabilities. Input in %, output in %. */
export function seriesAvailability(pcts: number[]): number {
  if (!pcts.length || pcts.some((p) => !Number.isFinite(p) || p < 0 || p > 100)) return NaN;
  return pcts.reduce((a, p) => a * (p / 100), 1) * 100;
}

/** Copies where any one is enough (in parallel): 1 minus the chance that all are down. */
export function parallelAvailability(pcts: number[]): number {
  if (!pcts.length || pcts.some((p) => !Number.isFinite(p) || p < 0 || p > 100)) return NaN;
  return (1 - pcts.reduce((a, p) => a * (1 - p / 100), 1)) * 100;
}

/** The "nines" count, e.g. 99.9 gives 3. */
export function nines(pct: number): number {
  if (!(pct > 0) || pct >= 100) return NaN;
  return Math.floor(-Math.log10(1 - pct / 100) + 1e-9);
}
