// Wire size from voltage drop and ampacity. Plain TypeScript, no DOM.
export type Mat = 'cu' | 'al';
export type System = 'dc' | 'ac1' | 'ac3';
export const RHO20: Record<Mat, number> = { cu: 0.017241, al: 0.028264 }; // ohm mm2 / m at 20 C
export const ALPHA: Record<Mat, number> = { cu: 0.00393, al: 0.00403 };
export const rho = (m: Mat, tC: number) => RHO20[m] * (1 + ALPHA[m] * (tC - 20));
export const FT = 0.3048;
// Minimum conductor area (mm2) so the drop stays within pct of the supply voltage.
export function minArea(sys: System, mat: Mat, amps: number, volts: number, lenM: number, pct: number, tC: number) {
  const k = sys === 'ac3' ? Math.sqrt(3) : 2;
  return (k * amps * lenM * rho(mat, tC)) / (volts * pct / 100);
}
export function drop(sys: System, mat: Mat, amps: number, volts: number, lenM: number, area: number, tC: number) {
  const k = sys === 'ac3' ? Math.sqrt(3) : 2;
  const v = (k * amps * lenM * rho(mat, tC)) / area;
  return { volts: v, pct: (v / volts) * 100 };
}
// AWG and kcmil sizes with area in mm2 and NEC 310.16 ampacity (30 C ambient, not more than 3 current-carrying conductors).
export const AWG: { n: string; mm2: number; cu60?: number; cu75?: number; al60?: number; al75?: number }[] = [
  { n: '14 AWG', mm2: 2.081, cu60: 15, cu75: 20 },
  { n: '12 AWG', mm2: 3.309, cu60: 20, cu75: 25, al60: 15, al75: 20 },
  { n: '10 AWG', mm2: 5.261, cu60: 30, cu75: 35, al60: 25, al75: 30 },
  { n: '8 AWG', mm2: 8.367, cu60: 40, cu75: 50, al60: 35, al75: 40 },
  { n: '6 AWG', mm2: 13.3, cu60: 55, cu75: 65, al60: 40, al75: 50 },
  { n: '4 AWG', mm2: 21.15, cu60: 70, cu75: 85, al60: 55, al75: 65 },
  { n: '3 AWG', mm2: 26.67, cu60: 85, cu75: 100, al60: 65, al75: 75 },
  { n: '2 AWG', mm2: 33.62, cu60: 95, cu75: 115, al60: 75, al75: 90 },
  { n: '1 AWG', mm2: 42.41, cu60: 110, cu75: 130, al60: 85, al75: 100 },
  { n: '1/0 AWG', mm2: 53.49, cu60: 125, cu75: 150, al60: 100, al75: 120 },
  { n: '2/0 AWG', mm2: 67.43, cu60: 145, cu75: 175, al60: 115, al75: 135 },
  { n: '3/0 AWG', mm2: 85.01, cu60: 165, cu75: 200, al60: 130, al75: 155 },
  { n: '4/0 AWG', mm2: 107.2, cu60: 195, cu75: 230, al60: 150, al75: 180 },
  { n: '250 kcmil', mm2: 126.7, cu60: 215, cu75: 255, al60: 170, al75: 205 },
  { n: '300 kcmil', mm2: 152, cu60: 240, cu75: 285, al60: 195, al75: 230 },
  { n: '350 kcmil', mm2: 177.3, cu60: 260, cu75: 310, al60: 210, al75: 250 },
  { n: '400 kcmil', mm2: 202.7, cu60: 280, cu75: 335, al60: 225, al75: 270 },
  { n: '500 kcmil', mm2: 253.4, cu60: 320, cu75: 380, al60: 260, al75: 310 },
];
// IEC 60364-5-52 Table B.52.4, reference method C (clipped direct), PVC insulation, 30 C ambient.
export const MM2 = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
export const IEC_CU2 = [19.5, 27, 36, 46, 63, 85, 112, 138, 168, 213, 258, 299, 344, 392, 461, 530];
export const IEC_CU3 = [17.5, 24, 32, 41, 57, 76, 96, 119, 144, 184, 223, 259, 294, 341, 403, 464];
export const IEC_AL2 = [NaN, NaN, NaN, NaN, NaN, 66, 83, 103, 125, 160, 195, 226, 261, 298, 352, 406];
export const IEC_AL3 = [NaN, NaN, NaN, NaN, NaN, 59, 73, 90, 110, 140, 170, 197, 227, 259, 305, 351];
export function iecAmp(mat: Mat, three: boolean, i: number) { return (mat === 'cu' ? (three ? IEC_CU3 : IEC_CU2) : three ? IEC_AL3 : IEC_AL2)[i]; }
export const SMALL_CAP: Record<Mat, Record<string, number>> = { cu: { '14 AWG': 15, '12 AWG': 20, '10 AWG': 30 }, al: { '12 AWG': 15, '10 AWG': 25 } };
export function pickAwg(mat: Mat, col: 60 | 75, area: number, amps: number) {
  const key = (mat + col) as 'cu60' | 'cu75' | 'al60' | 'al75';
  for (const s of AWG) {
    const t = s[key]; if (t === undefined) continue;
    // NEC 240.4(D): small conductors are limited to 15/20/30 A (copper 14/12/10 AWG) and 15/25 A (aluminium 12/10 AWG).
    const cap = SMALL_CAP[mat][s.n]; const a = cap ? Math.min(t, cap) : t;
    if (s.mm2 >= area && a >= amps) return { ...s, amp: a };
  }
  return null;
}
export function pickMm2(mat: Mat, three: boolean, area: number, amps: number) {
  for (let i = 0; i < MM2.length; i++) { const a = iecAmp(mat, three, i); if (Number.isFinite(a) && MM2[i] >= area && a >= amps) return { mm2: MM2[i], amp: a }; }
  return null;
}
