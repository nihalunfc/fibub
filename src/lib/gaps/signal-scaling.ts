// Process-signal scaling, thermocouple (NIST ITS-90) and RTD (IEC 60751) conversions. Plain TypeScript, no DOM.

export type Signal = { id: string; name: string; unit: string; min: number; max: number };
export const SIGNALS: Signal[] = [
  { id: '4-20mA', name: '4 to 20 mA', unit: 'mA', min: 4, max: 20 },
  { id: '0-20mA', name: '0 to 20 mA', unit: 'mA', min: 0, max: 20 },
  { id: '0-10V', name: '0 to 10 V', unit: 'V', min: 0, max: 10 },
  { id: '1-5V', name: '1 to 5 V', unit: 'V', min: 1, max: 5 },
  { id: '0-5V', name: '0 to 5 V', unit: 'V', min: 0, max: 5 },
];

/** Signal value (mA or V) to engineering units on a linear range. */
export function signalToEng(sig: number, sMin: number, sMax: number, eLo: number, eHi: number) {
  return eLo + ((sig - sMin) / (sMax - sMin)) * (eHi - eLo);
}
/** Engineering value to signal value. */
export function engToSignal(eng: number, sMin: number, sMax: number, eLo: number, eHi: number) {
  return sMin + ((eng - eLo) / (eHi - eLo)) * (sMax - sMin);
}
/** Percent of span (0 at the low end, 100 at the high end). */
export const percentOfSpan = (sig: number, sMin: number, sMax: number) => ((sig - sMin) / (sMax - sMin)) * 100;
/** NAMUR NE43 failure bands for a 4-20 mA loop: below 3.8 mA or above 20.5 mA means a fault. */
export function loopStatus(mA: number) {
  if (mA < 3.8) return 'Below 3.8 mA: under-range or broken wire (NAMUR NE43 fault band)';
  if (mA > 20.5) return 'Above 20.5 mA: over-range or fault (NAMUR NE43 fault band)';
  if (mA < 4) return 'Slightly under 4 mA: below the normal range';
  if (mA > 20) return 'Slightly over 20 mA: above the normal range';
  return 'Normal range';
}

// ---- Thermocouples: NIST Monograph 175 (ITS-90) reference polynomials, E in mV, t in degrees C ----
type Seg = { lo: number; hi: number; c: number[]; exp?: [number, number, number] };
const poly = (c: number[], t: number) => c.reduceRight((a, k) => a * t + k, 0);
export const TC: Record<string, { name: string; segs: Seg[] }> = {
  K: {
    name: 'Type K (chromel-alumel)',
    segs: [
      { lo: -270, hi: 0, c: [0, 3.9450128025e-2, 2.3622373598e-5, -3.2858906784e-7, -4.9904828777e-9, -6.7509059173e-11, -5.741032742800e-13, -3.1088872894e-15, -1.0451609365e-17, -1.9889266878e-20, -1.6322697486e-23] },
      { lo: 0, hi: 1372, c: [-1.7600413686e-2, 3.8921204975e-2, 1.8558770032e-5, -9.9457592874e-8, 3.1840945719e-10, -5.6072844889e-13, 5.6075059059e-16, -3.2020720003e-19, 9.7151147152e-23, -1.2104721275e-26], exp: [0.1185976, -1.183432e-4, 126.9686] },
    ],
  },
  J: {
    name: 'Type J (iron-constantan)',
    segs: [
      { lo: -210, hi: 760, c: [0, 5.0381187815e-2, 3.047583693e-5, -8.568106572e-8, 1.3228195295e-10, -1.7052958337e-13, 2.0948090697e-16, -1.2538395336e-19, 1.5631725697e-23] },
      { lo: 760, hi: 1200, c: [2.9645625681e5, -1.4976127786e3, 3.1787103924, -3.1847686701e-3, 1.5720819004e-6, -3.0691369056e-10] },
    ],
  },
  T: {
    name: 'Type T (copper-constantan)',
    segs: [
      { lo: -270, hi: 0, c: [0, 3.8748106364e-2, 4.4194434347e-5, 1.1844323105e-7, 2.0032973554e-8, 9.0138019559e-10, 2.2651156593e-11, 3.6071154205e-13, 3.8493939883e-15, 2.8213521925e-17, 1.4251594779e-19, 4.8768662286e-22, 1.079553927e-24, 1.3945027062e-27, 7.9795153927e-31] },
      { lo: 0, hi: 400, c: [0, 3.8748106364e-2, 3.329222788e-5, 2.0618243404e-7, -2.1882256846e-9, 1.0996880928e-11, -3.0815758772e-14, 4.547913529e-17, -2.7512901673e-20] },
    ],
  },
};
export function tcRange(type: string): [number, number] { const s = TC[type].segs; return [s[0].lo, s[s.length - 1].hi]; }

/** Thermocouple voltage in mV for a temperature in degrees C (reference junction at 0 C). NaN outside the range. */
export function tcMv(type: string, t: number): number {
  const d = TC[type]; if (!d) return NaN;
  const [lo, hi] = tcRange(type);
  if (!(t >= lo && t <= hi)) return NaN;
  const seg = d.segs.find((s) => t <= s.hi) ?? d.segs[d.segs.length - 1];
  let e = poly(seg.c, t);
  if (seg.exp) e += seg.exp[0] * Math.exp(seg.exp[1] * (t - seg.exp[2]) ** 2);
  return e;
}
/** Temperature in degrees C for a voltage in mV (reference junction at 0 C), solved from the forward polynomials. */
export function tcTemp(type: string, mv: number): number {
  const [lo, hi] = tcRange(type);
  const eLo = tcMv(type, lo), eHi = tcMv(type, hi);
  if (!(mv >= eLo && mv <= eHi)) return NaN;
  let a = lo, b = hi;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (tcMv(type, m) < mv) a = m; else b = m; }
  return (a + b) / 2;
}
/** Voltage the meter reads for a hot-junction temperature when the meter terminals are at refC. */
export const tcMeasured = (type: string, hotC: number, refC: number) => tcMv(type, hotC) - tcMv(type, refC);
/** Hot-junction temperature from a measured voltage and the terminal (cold-junction) temperature. */
export const tcHot = (type: string, measuredMv: number, refC: number) => tcTemp(type, measuredMv + tcMv(type, refC));

// ---- RTD: Callendar-Van Dusen, IEC 60751 ----
export const CVD = { A: 3.9083e-3, B: -5.775e-7, C: -4.183e-12 };
/** Resistance in ohms at t degrees C for an RTD with R0 ohms at 0 C (100 for Pt100, 1000 for Pt1000). */
export function rtdOhms(r0: number, t: number) {
  const { A, B, C } = CVD;
  return t >= 0 ? r0 * (1 + A * t + B * t * t) : r0 * (1 + A * t + B * t * t + C * (t - 100) * t ** 3);
}
/** Temperature in degrees C for a resistance, valid from -200 to 850 C. NaN outside. */
export function rtdTemp(r0: number, r: number) {
  const { A, B } = CVD;
  if (!(r >= rtdOhms(r0, -200) && r <= rtdOhms(r0, 850))) return NaN;
  if (r >= r0) return (-A + Math.sqrt(A * A - 4 * B * (1 - r / r0))) / (2 * B);
  let a = -200, b = 0;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (rtdOhms(r0, m) < r) a = m; else b = m; }
  return (a + b) / 2;
}
