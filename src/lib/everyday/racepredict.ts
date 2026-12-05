// Race time prediction. Times in seconds, distances in metres.
export const MILE = 1609.344;
export const RACES: { id: string; name: string; m: number }[] = [
  { id: '1mi', name: '1 mile', m: MILE },
  { id: '3k', name: '3 km', m: 3000 },
  { id: '5k', name: '5 km', m: 5000 },
  { id: '10k', name: '10 km', m: 10000 },
  { id: '15k', name: '15 km', m: 15000 },
  { id: '10mi', name: '10 miles', m: 10 * MILE },
  { id: 'half', name: 'Half marathon', m: 21097.5 },
  { id: 'full', name: 'Marathon', m: 42195 },
];

/** Riegel (1981): T2 = T1 x (D2 / D1)^k, k = 1.06 in the paper. */
export const riegel = (t1: number, d1: number, d2: number, k = 1.06) => t1 * Math.pow(d2 / d1, k);

/** Cameron model: T2 = T1 x (D2 / D1) x a(D1) / a(D2), a(D) = 13.49681 - 0.000030363 D + 835.7114 / D^0.7905 (D in metres). */
const a = (d: number) => 13.49681 - 0.000030363 * d + 835.7114 / Math.pow(d, 0.7905);
export const cameron = (t1: number, d1: number, d2: number) => t1 * (d2 / d1) * (a(d1) / a(d2));

/** "h:mm:ss", "mm:ss" or plain minutes to seconds. NaN when it cannot be read. */
export function parseTime(s: string): number {
  const t = s.trim();
  if (!t) return NaN;
  const p = t.split(':').map((x) => x.trim());
  if (p.length > 3 || p.some((x) => x === '' || !/^\d+(\.\d+)?$/.test(x))) return NaN;
  const n = p.map(Number);
  if (n.length === 1) return n[0] * 60;
  if (n.length === 2) return n[0] * 60 + n[1];
  return n[0] * 3600 + n[1] * 60 + n[2];
}

export function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '–';
  const s = Math.round(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(r)}` : `${m}:${p(r)}`;
}

export const paceSec = (t: number, m: number, per: number) => (t / m) * per;
