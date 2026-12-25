// #630 Sampling and aliasing explorer. The apparent frequency is checked against the peak of numpy.fft.rfft of the
// sampled sine (Hann window, parabolic peak refinement) for 12 cases, embedded below as [f, fs, numpy peak].
import { alias, fold, samples, aliasWave, sincRecon } from '../../src/lib/sci/eng-alias.ts';

const REF = [[30, 100, 29.999999999999993], [70, 100, 30.0], [130, 100, 29.99999999999999], [180, 100, 20.000000000000032], [23, 24, 0.9999999999999724], [30000, 44100, 14099.98197022129], [60, 50, 10.0], [5, 1000, 4.99999999999924], [255, 100, 45.000000000000036], [99, 10, 0.9999999999999546], [1234.5, 1000, 234.49999999999994], [0.75, 1, 0.25000000000000083]];
const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

export default async (check) => {
  for (const [f, fs, peak] of REF) check(`aliasing: ${f} Hz sampled at ${fs} Hz appears at ${+peak.toFixed(4)} Hz (numpy FFT peak)`, Math.abs(alias(f, fs).apparent - peak) < 2e-3 * Math.max(1, fs / 1000) && close(fold(f, fs), alias(f, fs).apparent));
  { const a = alias(30, 100); check('aliasing: 30 Hz at 100 Hz is zone 1, not aliased', a.zone === 1 && !a.aliased && !a.inverted && a.k === 0); }
  { const a = alias(70, 100); check('aliasing: 70 Hz at 100 Hz is zone 2, inverted, shows as −30 Hz', a.zone === 2 && a.aliased && a.inverted && a.signed === -30 && a.k === 1); }
  { const a = alias(130, 100); check('aliasing: 130 Hz at 100 Hz is zone 3, +30 Hz', a.zone === 3 && !a.inverted && close(a.signed, 30)); }
  { const a = alias(23, 24); check('aliasing: wagon wheel, 23 turns/s filmed at 24 frames/s appears as −1 (backwards)', close(a.signed, -1)); }
  { const a = alias(50, 100); check('aliasing: exactly fs/2 is an edge case', a.edge && a.zone === 1 && !a.aliased); }
  { const a = alias(100, 100); check('aliasing: exactly fs looks like 0 Hz (zone 2 edge)', a.edge && a.apparent === 0 && a.zone === 2); }
  // The alias passes through every sample; the sinc reconstruction from many samples is close to the alias between samples.
  for (const [f, fs] of [[70, 100], [130, 100], [23, 24], [255, 100]]) {
    const s = samples(f, fs, 1.5, 0.4, 40, -20);
    check(`aliasing: alias of ${f} Hz at ${fs} Hz passes through all 40 samples`, s.t.every((t, i) => close(aliasWave(f, fs, 1.5, 0.4, t), s.x[i], 1e-9)));
    const big = samples(f, fs, 1.5, 0.4, 4001, -2000), t = 0.37 / fs;
    check(`aliasing: sinc reconstruction between samples gives the alias (${f} Hz at ${fs} Hz)`, Math.abs(sincRecon(big.x, -2000, fs, t) - aliasWave(f, fs, 1.5, 0.4, t)) < 2e-3);
  }
  { const s = samples(30, 100, 1, 0, 401, -200); check('aliasing: below Nyquist, sinc reconstruction gives the original', Math.abs(sincRecon(s.x, -200, 100, 0.0123) - Math.sin(2 * Math.PI * 30 * 0.0123)) < 5e-3); }
  // New with the article on the video tachometer (Sensors 20(24): 7314, doi:10.3390/s20247314, CC BY 4.0): a
  // three-bladed rotor filmed at 250 frames a second. The blade-passing frequency is 3 x RPM / 60 = RPM / 20.
  const FPS = 250, f1 = (rpm) => rpm / 60, abs = (a, b, tol) => Math.abs(a - b) <= tol;
  const AT1500 = [[3, 75, 75, 1, false], [6, 150, 100, 2, true], [9, 225, 25, 2, true], [12, 300, 50, 3, false], [15, 375, 125, 3, false]];
  for (const [k, trueHz, appHz, zone, rev] of AT1500) {
    const a = alias(k * f1(1500), FPS);
    check(`aliasing: rotor at 1500 RPM, ${k}/rev is ${trueHz} Hz and films as ${appHz} Hz (zone ${zone})`, abs(k * f1(1500), trueHz, 1e-9) && abs(a.apparent, appHz, 1e-9) && a.zone === zone && a.inverted === rev);
  }
  // The folded k/rev lands exactly on the m/rev peak at RPM = 60 fs / (k + m). Seven collisions below 2000 RPM.
  for (const [k, m, rpm] of [[15, 3, 833.3333333], [15, 1, 937.5], [12, 3, 1000], [12, 1, 1153.846154], [9, 3, 1250], [9, 1, 1500], [6, 3, 1666.666667]]) {
    check(`aliasing: ${k}/rev folds onto ${m}/rev at ${Math.round(rpm)} RPM (250 fps)`, abs(fold(k * f1(rpm), FPS), m * f1(rpm), 1e-6) && abs(rpm, (60 * FPS) / (k + m), 1e-6));
  }
  // The 1500 RPM coincidence is sharp: 10 RPM either side and the fold misses the 1/rev peak by 1.667 Hz.
  check('aliasing: the 9/rev fold is exactly on 1/rev at 1500 RPM and 1.667 Hz off at 1490 and 1510', abs(fold(9 * f1(1500), FPS) - f1(1500), 0, 1e-9)
    && abs(Math.abs(fold(9 * f1(1490), FPS) - f1(1490)), 5 / 3, 1e-9) && abs(Math.abs(fold(9 * f1(1510), FPS) - f1(1510)), 5 / 3, 1e-9));
  // The blade-passing frequency itself is safe to 2500 RPM, on the edge there, and runs backwards to 5000 RPM.
  check('aliasing: blade passing is unaliased up to 2500 RPM at 250 fps', [500, 1000, 1500, 1900, 2400].every((rpm) => !alias(3 * f1(rpm), FPS).aliased));
  check('aliasing: blade passing is exactly at Nyquist at 2500 RPM', alias(3 * f1(2500), FPS).edge && abs(3 * f1(2500), FPS / 2, 1e-9));
  check('aliasing: between 2500 and 5000 RPM the rotor films backwards, and looks frozen at 5000', alias(3 * f1(3000), FPS).inverted && abs(alias(3 * f1(3000), FPS).apparent, 100, 1e-9) && abs(alias(3 * f1(5000), FPS).apparent, 0, 1e-9));
  // The paper's stated resolution is exactly its frame rate over its segment length.
  check('aliasing: 250 fps on 256-sample segments gives 0.97656 Hz, which is 19.53 RPM on the blade-passing peak', abs(FPS / 256, 0.9765625, 1e-12) && abs(FPS / 256 / 0.05, 19.53125, 1e-9));
};
