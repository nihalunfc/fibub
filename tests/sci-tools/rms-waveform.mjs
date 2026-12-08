// #1416 RMS from a waveform. Checked against a NumPy script averaging v² over 10⁶ samples for each shape (peak 1):
// sine 0.707107, square 1, triangle 0.577350, sawtooth 0.577350, half-wave 0.5, full-wave 0.707107; mean |v| for a
// sine 0.636620. 325 V peak sine: mean of v² 52812.5 V², rms 229.810 V.
import * as W from '../../src/lib/sci/rms-waveform.ts';
import { n3 } from '../../src/lib/sci/em-p34.ts';
import { seeded, isRight } from '../../src/lib/sci/elec-quiz.ts';
const near = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.abs(b) + 1e-9;

export default async (check, h) => {
  let ok = true;
  for (const w of ['sine', 'square', 'triangle', 'saw', 'half', 'full']) {
    const m = W.measure(w, 1, 20000), e = W.EXACT[w];
    if (!near(m.rms, e.rms, 1e-4) || Math.abs(m.mean - e.mean) > 1e-4 || !near(m.absMean, e.absMean, 1e-4)) ok = false;
  }
  check('rms: numerical slices match the exact factors for all six shapes', ok);
  check('rms: exact factors match NumPy', near(W.EXACT.sine.rms, 0.707107) && near(W.EXACT.triangle.rms, 0.57735) && near(W.EXACT.half.rms, 0.5) && near(W.EXACT.sine.absMean, 0.63662));
  const m = W.measure('sine', 325);
  check('rms: Indian mains peak 325 V gives 230 V rms', near(m.meanSq, 52812.5, 1e-9) && near(m.rms, 229.81, 1e-5));
  check('rms: shapes have peak 1', W.shape('sine', 0.25) === 1 && W.shape('triangle', 0.25) === 1 && W.shape('triangle', 0.75) === -1 && W.shape('saw', 0) === -1 && W.shape('half', 0.75) === 0 && W.shape('full', 0.75) === 1);
  let okq = true;
  for (let k = 1; k <= 60; k++) for (const q of W.questions(seeded(k))) { if (!(q.answer > 0) || !isRight(String(q.answer), q) || isRight(String(q.answer * 1.1), q)) okq = false; if (!q.steps.join(' ').includes(n3(q.answer))) okq = false; }
  check('rms: 60 seeded question sets check out', okq);

  // New with the article on ITM Web of Conferences 19: 01006 (doi:10.1051/itmconf/20181901006, CC BY 4.0):
  // the form factor (rms / mean of the magnitude) of each shape, and what an averaging meter scaled for a
  // sine makes of them. A half-wave rectified sine's distortion is exactly 100 %, the article's anchor.
  const form = (w) => W.EXACT[w].rms / W.EXACT[w].absMean;
  h.near('rms: form factor of a sine is pi/(2 root 2)', form('sine'), Math.PI / (2 * Math.SQRT2), 1e-12);
  h.near('rms: form factor of a full-wave rectified sine equals the sine one', form('full'), form('sine'), 1e-12);
  h.near('rms: form factor of a square wave is exactly 1', form('square'), 1, 1e-15);
  h.near('rms: form factor of a triangle and a sawtooth is 2/root 3', form('triangle'), 2 / Math.sqrt(3), 1e-12);
  h.near('rms: form factor of a sawtooth matches the triangle', form('saw'), form('triangle'), 1e-15);
  h.near('rms: form factor of a half-wave rectified sine is pi/2', form('half'), Math.PI / 2, 1e-12);
  const h1 = W.EXACT.half.rms / Math.SQRT2; // rms of its fundamental: peak/2 is the fundamental amplitude
  h.near('rms: a half-wave rectified sine has distortion of exactly 100 %', Math.sqrt(W.EXACT.half.rms ** 2 - h1 ** 2) / h1, 1, 1e-12);
  h.near('rms: an averaging meter scaled for a sine reads a half-wave sine 29.2893 % low', form('sine') / form('half') - 1, 1 / Math.SQRT2 - 1, 1e-12);
  h.near('rms: it reads a triangle or sawtooth 3.8091 % low', form('sine') / form('triangle') - 1, -0.0380876, 1e-6);
  // The LED-lamp numbers the article quotes.
  const df = (thd) => 1 / Math.sqrt(1 + thd * thd);
  h.near('rms: 140 % distortion multiplies the rms current by 1.7204651', 1 / df(1.4), 1.7204651, 1e-7);
  h.near('rms: 20 % distortion multiplies it by 1.0198039', 1 / df(0.2), 1.0198039, 1e-7);
  h.near('rms: household LED true power factor from the 59.817 degree mean', Math.cos((59.817 * Math.PI) / 180) * df(1.4), 0.2922253, 1e-6);
  h.near('rms: road LED true power factor from the 20.425 degree mean', Math.cos((20.425 * Math.PI) / 180) * df(0.2), 0.9189314, 1e-6);
};
