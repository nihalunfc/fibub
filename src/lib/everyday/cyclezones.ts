// Cycling FTP and Coggan power zones. Pure maths, no DOM.
export type Zone = { pLo: number; pHi: number | null; n: number; name: string; lo: number; hi: number | null; hrLo: number | null; hrHi: number | null; feel: string };

// Allen and Coggan, Training and Racing with a Power Meter: percent of FTP, and percent of lactate threshold heart rate (LTHR) for zones 1 to 5.
// Zone limits are the published "56-75" style integers; here each zone starts one percent above the last one.
export const ZONES: { n: number; name: string; lo: number; hi: number | null; hrLo: number | null; hrHi: number | null; feel: string }[] = [
  { n: 1, name: 'Active recovery', lo: 0, hi: 55, hrLo: 0, hrHi: 68, feel: 'Very easy spinning' },
  { n: 2, name: 'Endurance', lo: 56, hi: 75, hrLo: 69, hrHi: 83, feel: 'All-day pace, can talk easily' },
  { n: 3, name: 'Tempo', lo: 76, hi: 90, hrLo: 84, hrHi: 94, feel: 'Steady, breathing deeper' },
  { n: 4, name: 'Threshold', lo: 91, hi: 105, hrLo: 95, hrHi: 105, feel: 'Hard, about an hour at most' },
  { n: 5, name: 'VO2max', lo: 106, hi: 120, hrLo: 106, hrHi: null, feel: '3 to 8 minute efforts' },
  { n: 6, name: 'Anaerobic capacity', lo: 121, hi: 150, hrLo: null, hrHi: null, feel: '30 s to 2 min efforts' },
  { n: 7, name: 'Neuromuscular power', lo: 151, hi: null, hrLo: null, hrHi: null, feel: 'Sprints under 15 s' },
];

export const ftpFrom20 = (avgWatts: number) => avgWatts * 0.95;
export const ftpFromRamp = (bestMinuteWatts: number) => avgRamp(bestMinuteWatts);
const avgRamp = (w: number) => w * 0.75;
export const wPerKg = (ftp: number, kg: number) => ftp / kg;

export function zones(ftp: number, lthr: number | null): Zone[] {
  return ZONES.map((z) => ({
    ...z,
    pLo: z.lo,
    pHi: z.hi,
    lo: Math.round((z.lo / 100) * ftp),
    hi: z.hi == null ? null : Math.round((z.hi / 100) * ftp),
    hrLo: lthr && z.hrLo != null ? Math.round((z.hrLo / 100) * lthr) : null,
    hrHi: lthr && z.hrHi != null ? Math.round((z.hrHi / 100) * lthr) : null,
  }));
}

/** Rough descriptor for FTP in watts per kilogram (adult riders; women's values run about 10 percent lower). */
export function category(wkg: number): string {
  if (wkg < 2) return 'getting started or returning to riding';
  if (wkg < 3) return 'a fit recreational rider';
  if (wkg < 4) return 'a strong club-level rider';
  if (wkg < 5) return 'a rider at racing-category level';
  return 'in the elite or professional range';
}
