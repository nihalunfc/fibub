// Bra size from under-bust and bust (inches inside). Method: band = under-bust to the nearest even inch,
// cup = bust minus band, one inch per cup step. Brands differ.
export const CUP_UK = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG', 'H', 'HH', 'J', 'JJ', 'K'];
export const CUP_US = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD/F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];
export const CUP_EU = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];
// Australia / NZ: UK letters up to DD, then single letters E, F, G ... (Wikipedia, Bra size, checked 2026-12-08).
export const CUP_AU = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'];
export const CM = 2.54;
export const BAND_MIN = 28, BAND_MAX = 50;
// diff (inches, whole) 0 = AA, 1 = A, 2 = B ...
export const bandFromUnderbust = (inch: number) => Math.floor(inch / 2 + 0.5) * 2;
export const euBand = (uk: number) => 70 + (uk - 32) * 2.5;
export const auBand = (uk: number) => uk - 22;
export type Bra = { band: number; diff: number; ok: boolean; why: string; uk: string; us: string; eu: string; au: string; sisters: { band: number; uk: string; diff: number }[] };
export function calc(under: number, bust: number, unit: 'cm' | 'in'): Bra | { error: string } {
  if (!(under > 0) || !(bust > 0) || !Number.isFinite(under) || !Number.isFinite(bust)) return { error: 'Type both measurements as numbers above 0.' };
  const u = unit === 'cm' ? under / CM : under, b = unit === 'cm' ? bust / CM : bust;
  if (u < 20 || u > 70 || b < 20 || b > 80) return { error: `These measurements look unusual (under-bust ${unit === 'cm' ? '50 to 177 cm' : '20 to 70 in'} is expected). Check you typed them in ${unit === 'cm' ? 'centimetres' : 'inches'}.` };
  if (b < u) return { error: 'The bust measurement should be at least as big as the under-bust measurement. Check the two numbers are the right way round.' };
  const band = bandFromUnderbust(u);
  if (band < BAND_MIN || band > BAND_MAX) return { error: `The band would be ${band}, outside the usual ${BAND_MIN} to ${BAND_MAX} range. Many brands make sizes beyond this; check their own chart.` };
  const diff = Math.max(0, Math.round(b - band));
  if (diff >= CUP_UK.length) return { error: 'That is a bigger difference than standard charts cover. Check the numbers, or ask a specialist fitter.' };
  const names = (d: number, band2: number) => ({ band2, uk: CUP_UK[d], us: CUP_US[d], eu: CUP_EU[d] });
  const sisters = [];
  for (const [db, dc] of [[-2, 1], [2, -1]]) { const nb = band + db, nd = diff + dc; if (nb >= BAND_MIN && nb <= BAND_MAX && nd >= 0 && nd < CUP_UK.length) sisters.push({ band: nb, uk: CUP_UK[nd], diff: nd }); }
  return { band, diff, ok: true, why: `Under-bust ${u.toFixed(1)} in rounds to band ${band}. Bust ${b.toFixed(1)} in minus ${band} is about ${diff} in, which is cup step ${diff}.`, uk: `${band}${CUP_UK[diff]}`, us: `${band}${CUP_US[diff]}`, eu: `${euBand(band)}${CUP_EU[diff]}`, au: `${auBand(band)}${CUP_AU[diff]}`, sisters };
}
