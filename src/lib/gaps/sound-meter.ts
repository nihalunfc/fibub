// Sound meter maths: A-weighting (IEC 61672-1 analogue response, as a digital biquad cascade), RMS to dBFS, level statistics and Leq.
// Phone microphones are not calibrated, so levels are estimates: estimated dB = dBFS + calibration offset.
const F1 = 20.598997, F2 = 107.65265, F3 = 737.86223, F4 = 12194.217;
const W = (f: number) => 2 * Math.PI * f;
// Analogue A-weighting magnitude in dB, exact IEC 61672-1 formula (0 dB at 1 kHz after the +2.00 dB constant).
export function aWeightDb(f: number): number {
  const f2 = f * f;
  const ra = (F4 ** 2 * f2 * f2) / ((f2 + F1 ** 2) * Math.sqrt((f2 + F2 ** 2) * (f2 + F3 ** 2)) * (f2 + F4 ** 2));
  return 20 * Math.log10(ra) + 2.0;
}
export type Biquad = { b: [number, number, number]; a: [number, number] };
// Bilinear transform of (b2 s^2 + b1 s + b0) / (a2 s^2 + a1 s + a0).
function bilinear(b: [number, number, number], a: [number, number, number], fs: number): Biquad {
  const c = 2 * fs, [b0, b1, b2] = b, [a0, a1, a2] = a;
  const B0 = b2 * c * c + b1 * c + b0, B1 = 2 * b0 - 2 * b2 * c * c, B2 = b2 * c * c - b1 * c + b0;
  const A0 = a2 * c * c + a1 * c + a0, A1 = 2 * a0 - 2 * a2 * c * c, A2 = a2 * c * c - a1 * c + a0;
  return { b: [B0 / A0, B1 / A0, B2 / A0], a: [A1 / A0, A2 / A0] };
}
export function biquadMag(q: Biquad, f: number, fs: number): number {
  const w = (2 * Math.PI * f) / fs, c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
  const nr = q.b[0] + q.b[1] * c1 + q.b[2] * c2, ni = -(q.b[1] * s1 + q.b[2] * s2);
  const dr = 1 + q.a[0] * c1 + q.a[1] * c2, di = -(q.a[0] * s1 + q.a[1] * s2);
  return Math.hypot(nr, ni) / Math.hypot(dr, di);
}
// A-weighting as three biquads plus a gain that sets 1 kHz to 0 dB.
export function aWeightFilter(fs: number): { sections: Biquad[]; gain: number } {
  const w1 = W(F1), w2 = W(F2), w3 = W(F3), w4 = W(F4);
  const sections = [
    bilinear([0, 0, 1], [w1 * w1, 2 * w1, 1], fs),
    bilinear([0, 0, 1], [w2 * w3, w2 + w3, 1], fs),
    bilinear([w4 * w4, 0, 0], [w4 * w4, 2 * w4, 1], fs),
  ];
  const at1k = sections.reduce((m, s) => m * biquadMag(s, 1000, fs), 1);
  return { sections, gain: 1 / at1k };
}
export const aWeightDigitalDb = (f: number, fs: number) => { const F = aWeightFilter(fs); return 20 * Math.log10(F.gain * F.sections.reduce((m, s) => m * biquadMag(s, f, fs), 1)); };
// Filter a block of samples (state starts at zero).
export function applyFilter(F: { sections: Biquad[]; gain: number }, x: Float32Array): Float32Array {
  let y = Float32Array.from(x, (v) => v * F.gain);
  for (const s of F.sections) {
    const out = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const v = y[i], o = s.b[0] * v + s.b[1] * x1 + s.b[2] * x2 - s.a[0] * y1 - s.a[1] * y2;
      x2 = x1; x1 = v; y2 = y1; y1 = o; out[i] = o;
    }
    y = out;
  }
  return y;
}
export const rms = (x: ArrayLike<number>, from = 0) => { let s = 0; const n = x.length - from; for (let i = from; i < x.length; i++) s += x[i] * x[i]; return n > 0 ? Math.sqrt(s / n) : 0; };
// Level relative to a full-scale value of 1.0 (a full-scale square wave is 0 dBFS; a full-scale sine reads -3.01).
export const dbfs = (r: number) => 20 * Math.log10(Math.max(r, 1e-9));
export const estimateDb = (dbFs: number, offset: number) => dbFs + offset;
export type Stats = { n: number; min: number; max: number; sum: number; energy: number };
export const newStats = (): Stats => ({ n: 0, min: Infinity, max: -Infinity, sum: 0, energy: 0 });
export function addLevel(s: Stats, db: number): Stats {
  return { n: s.n + 1, min: Math.min(s.min, db), max: Math.max(s.max, db), sum: s.sum + db, energy: s.energy + 10 ** (db / 10) };
}
export const avgDb = (s: Stats) => (s.n ? s.sum / s.n : NaN);
// Equivalent continuous level over the session: the energy average, in dB.
export const leq = (s: Stats) => (s.n ? 10 * Math.log10(s.energy / s.n) : NaN);
export const REFERENCE: { db: number; what: string }[] = [
  { db: 10, what: 'Breathing, a very quiet room' },
  { db: 30, what: 'Whisper, quiet library' },
  { db: 50, what: 'Quiet office, light rain' },
  { db: 60, what: 'Normal conversation' },
  { db: 70, what: 'Busy traffic heard from inside, vacuum cleaner' },
  { db: 85, what: 'Hearing risk after 8 hours (NIOSH limit): heavy city traffic, a loud restaurant' },
  { db: 100, what: 'Motorcycle, power tools, nightclub (risk in minutes)' },
  { db: 110, what: 'Rock concert, car horn nearby' },
  { db: 120, what: 'Thunderclap, siren close by (can hurt at once)' },
];
// NIOSH (1998): 85 dBA is the 8-hour limit and every 3 dB more halves the safe time.
export const safeHours = (db: number) => 8 / 2 ** ((db - 85) / 3);
export const nearestRef = (db: number) => REFERENCE.reduce((b, r, i) => (Math.abs(r.db - db) < Math.abs(REFERENCE[b].db - db) ? i : b), 0);
