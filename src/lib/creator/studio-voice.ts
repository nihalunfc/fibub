// Voice clean-up chain for Studio voice (#T2364) and Clean sound (#T2327). Plain TypeScript, no DOM, so it runs in a
// Web Worker. Every stage is fibub's own audio kit: hum notches and spectral-subtraction denoise (repair.ts), biquad
// EQ and compressor (master.ts), loudness to a target with a true-peak ceiling (master.ts, ITU-R BS.1770 / EBU R 128).
// The de-esser is a split-band design (Linkwitz-Riley crossover): the band above `hz` is turned down only while it is
// louder than a threshold.
import { quietest, noiseProfile, denoise, detectHum, removeHum } from '../audio/repair.ts';
import { pass, peaking, highShelf, runBiquad, compress, hitTarget, integratedLufs, truePeakDb, type Biquad } from '../audio/master.ts';

export type VoiceOptions = {
  /** Background noise reduction in dB (0 = off). */
  noiseDb: number;
  /** Remove mains hum when it is found. */
  hum: boolean;
  /** Voice EQ: high-pass at 80 Hz, less mud, more presence. */
  eq: boolean;
  /** De-esser strength 0 (off) to 1 (strong). */
  deEss: number;
  /** Gentle compression. */
  compress: boolean;
  /** Loudness target in LUFS (for example -16 podcast, -14 social). */
  target: number;
  /** True-peak ceiling in dB. */
  ceilingDb?: number;
};

export const PRESETS = {
  podcast: { noiseDb: 12, hum: true, eq: true, deEss: 0.5, compress: true, target: -16 },
  social: { noiseDb: 12, hum: true, eq: true, deEss: 0.5, compress: true, target: -14 },
  video: { noiseDb: 10, hum: true, eq: true, deEss: 0.3, compress: true, target: -14 },
} satisfies Record<string, VoiceOptions>;

/** Voice EQ filters at a sample rate. */
export function voiceEq(rate: number): Biquad[] {
  return [pass('high', 80, rate), peaking(250, -2, 1, rate), peaking(3200, 3, 0.9, rate), highShelf(10000, 1.5, rate)];
}

/** Turn the part of the sound above `hz` down while it is louder than `thresholdDb` (relative to full scale). */
export function deEss(x: Float32Array, rate: number, amount: number, hz = 5500, thresholdDb = -32): { out: Float32Array; maxGrDb: number } {
  if (amount <= 0) return { out: x, maxGrDb: 0 };
  // Linkwitz-Riley split (two Butterworth stages each), so low + high add back to the original when nothing is reduced
  const hp = pass('high', hz, rate), lp = pass('low', hz, rate);
  const hi = runBiquad(runBiquad(x, hp), hp), lo = runBiquad(runBiquad(x, lp), lp);
  const ratio = 2 + amount * 6, thr = Math.pow(10, thresholdDb / 20), out = new Float32Array(x.length);
  const att = Math.exp(-1 / (0.001 * rate)), rel = Math.exp(-1 / (0.05 * rate));
  let env = 0, maxGr = 1;
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(hi[i]);
    env = a > env ? att * env + (1 - att) * a : rel * env + (1 - rel) * a;
    // above the threshold the level is brought down so it rises 1 dB per `ratio` dB over
    const g = env > thr ? Math.pow(env / thr, 1 / ratio - 1) : 1;
    if (g < maxGr) maxGr = g;
    out[i] = lo[i] + hi[i] * g;
  }
  return { out, maxGrDb: -20 * Math.log10(maxGr) };
}

export type VoiceReport = { humHz: number | null; gainDb: number; lufsIn: number; lufsOut: number; truePeakOut: number; deEssDb: number; reached: boolean };

/** Run the whole chain. `onStep` gets a plain label before each stage. */
export function cleanVoice(chans: Float32Array[], rate: number, o: VoiceOptions, onStep?: (label: string) => void): { chans: Float32Array[]; report: VoiceReport } {
  let x = chans.map((c) => c.slice());
  const lufsIn = integratedLufs(x, rate), rep: VoiceReport = { humHz: null, gainDb: 0, lufsIn, lufsOut: lufsIn, truePeakOut: truePeakDb(x), deEssDb: 0, reached: false };
  if (o.hum && x[0].length > rate) {
    onStep?.('Looking for hum');
    const h = detectHum(x, rate);
    if (h.hz && h.db > 6) { x = removeHum(x, rate, h.hz, 8, 4); rep.humHz = h.hz; }
  }
  if (o.noiseDb > 0 && x[0].length > rate) {
    onStep?.('Removing background noise');
    const at = quietest(x, rate, 0.5), prof = noiseProfile(x, at, at + Math.round(rate * 0.5));
    x = denoise(x, rate, prof, { reduceDb: o.noiseDb, smoothing: 2 });
  }
  if (o.eq) { onStep?.('Shaping the voice'); const f = voiceEq(rate); x = x.map((c) => f.reduce((s, b) => runBiquad(s, b), c)); }
  if (o.deEss > 0) { onStep?.('Softening harsh S sounds'); x = x.map((c) => { const r = deEss(c, rate, o.deEss); rep.deEssDb = Math.max(rep.deEssDb, r.maxGrDb); return r.out; }); }
  if (o.compress) { onStep?.('Evening out the volume'); x = compress(x, rate, { thresholdDb: -22, ratio: 2.5, attackMs: 12, releaseMs: 140, makeupDb: 0, kneeDb: 6 }).chans; }
  onStep?.('Setting the loudness');
  const t = hitTarget(x, rate, o.target, { ceilingDb: o.ceilingDb ?? -1, releaseMs: 120 }, { maxGainDb: 30 });
  rep.gainDb = t.gainDb; rep.lufsOut = t.lufs; rep.truePeakOut = t.truePeakDb; rep.reached = t.reached;
  return { chans: t.chans, report: rep };
}
