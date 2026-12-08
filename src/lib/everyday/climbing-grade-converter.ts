// Approximate climbing grade conversion. Plain data and lookups, no DOM.
// No conversion is exact: grades depend on the route, the rock and the country. Treat every answer as one grade either way.
export interface RouteRow { yds: string; french: string; uiaa: string; ewbank: number; british: string; }
export interface BoulderRow { font: string; v: string; }

// Sport / single-pitch rope grades, easiest to hardest, one row per French grade.
const R = (yds: string, french: string, uiaa: string, ewbank: number, british: string): RouteRow => ({ yds, french, uiaa, ewbank, british });
export const ROUTES: RouteRow[] = [
  R('5.5', '4a', 'IV', 10, 'S'), R('5.6', '4b', 'V-', 11, 'HS'), R('5.7', '4c', 'V', 13, 'VS'), R('5.8', '5a', 'V+', 15, 'HVS'),
  R('5.9', '5b', 'VI-', 17, 'E1'), R('5.10a', '5c', 'VI', 18, 'E2'), R('5.10b', '6a', 'VI+', 19, 'E3'), R('5.10c', '6a+', 'VII-', 20, 'E3'),
  R('5.10d', '6b', 'VII', 21, 'E4'), R('5.11a', '6b+', 'VII+', 22, 'E4'), R('5.11b', '6c', 'VIII-', 23, 'E5'), R('5.11c', '6c+', 'VIII', 24, 'E5'),
  R('5.11d', '7a', 'VIII+', 25, 'E6'), R('5.12a', '7a+', 'IX-', 26, 'E6'), R('5.12b', '7b', 'IX', 27, 'E7'), R('5.12c', '7b+', 'IX+', 28, 'E7'),
  R('5.12d', '7c', 'X-', 29, 'E8'), R('5.13a', '7c+', 'X', 30, 'E8'), R('5.13b', '8a', 'X+', 31, 'E9'), R('5.13c', '8a+', 'XI-', 32, 'E9'),
  R('5.13d', '8b', 'XI', 33, 'E10'), R('5.14a', '8b+', 'XI+', 34, 'E10'), R('5.14b', '8c', 'XII-', 35, 'E11'), R('5.14c', '8c+', 'XII', 36, 'E11'),
  R('5.14d', '9a', 'XII+', 37, 'E11'), R('5.15a', '9a+', 'XII+', 38, 'E11'), R('5.15b', '9b', 'XIII-', 39, 'E11'), R('5.15c', '9b+', 'XIII', 40, 'E11'),
  R('5.15d', '9c', 'XIII+', 41, 'E11'),
];

// Bouldering: Fontainebleau grade and the matching V grade (V-scale, Hueco).
const B = (font: string, v: string): BoulderRow => ({ font, v });
export const BOULDERS: BoulderRow[] = [
  B('3', 'VB'), B('4', 'V0'), B('4+', 'V0'), B('5', 'V1'), B('5+', 'V2'), B('6A', 'V3'), B('6A+', 'V3'), B('6B', 'V4'), B('6B+', 'V4'),
  B('6C', 'V5'), B('6C+', 'V5'), B('7A', 'V6'), B('7A+', 'V7'), B('7B', 'V8'), B('7B+', 'V9'), B('7C', 'V10'), B('7C+', 'V11'),
  B('8A', 'V12'), B('8A+', 'V13'), B('8B', 'V14'), B('8B+', 'V15'), B('8C', 'V16'), B('8C+', 'V17'),
];

export type RouteSystem = 'yds' | 'french' | 'uiaa' | 'ewbank' | 'british';
export type BoulderSystem = 'font' | 'v';

const norm = (s: string) => s.trim().toUpperCase().replace(/\s+/g, '').replace(/^5,/, '5.').replace(/＋/g, '+').replace(/−|–/g, '-');

/** All rows that match what was typed. "5.10" matches 5.10a to 5.10d; "6a" matches only 6a; "VII" matches VII- to VII+. */
export function findRoutes(system: RouteSystem, text: string): RouteRow[] {
  const q = norm(text);
  if (!q) return [];
  if (system === 'ewbank') { const e = Number(q); return Number.isFinite(e) ? ROUTES.filter((r) => r.ewbank === Math.round(e)) : []; }
  const key = (r: RouteRow) => norm(String(r[system]));
  const exact = ROUTES.filter((r) => key(r) === q);
  if (exact.length) return exact;
  if (system === 'yds') return ROUTES.filter((r) => /^5\.\d+[A-D]$/.test(key(r)) && key(r).replace(/[A-D]$/, '') === q);
  if (system === 'uiaa') return ROUTES.filter((r) => key(r).replace(/[+-]$/, '') === q);
  if (system === 'french') return ROUTES.filter((r) => key(r).replace(/\+$/, '') === q);
  return [];
}

export function findBoulders(system: BoulderSystem, text: string): BoulderRow[] {
  const q = norm(text);
  if (!q) return [];
  return BOULDERS.filter((b) => norm(system === 'font' ? b.font : b.v) === q);
}

/** The distinct values of a column, in order, as "a to b" when there is more than one. */
export function span<T>(rows: T[], pick: (r: T) => string | number): string {
  const vals: string[] = [];
  for (const r of rows) { const v = String(pick(r)); if (!vals.includes(v)) vals.push(v); }
  return vals.length > 1 ? `${vals[0]} to ${vals[vals.length - 1]}` : vals[0] ?? '';
}
