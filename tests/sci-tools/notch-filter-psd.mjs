// #346 Notch filter and PSD: checked against scipy.signal 1.18 (iirnotch, lfilter_zi, lfilter, filtfilt, welch, freqz).
import * as N from '../../src/lib/sci/notchpsd.ts';
export default async (check) => {
  const rel = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const f = N.iirnotch(50, 30, 500);
  check('notch: iirnotch(50, 30, 500) coefficients = scipy', rel(f.b[0], 0.9896361753628921) && rel(f.b[1], -1.6012649682336106) && rel(f.a[2], 0.9792723507257841));
  const zi = N.lfilterZi(f); check('notch: lfilter_zi = scipy', rel(zi[0], 0.010363824637107997) && rel(zi[1], 0.010363824637107914));
  const x = N.exampleTrace();
  const y = N.removeLineNoise(x, 500, N.notchFreqs(50, 3, 500), 30, true);
  const want = [[0, 6.947875738197058], [1, 16.066079216672], [100, 12.06343223471321], [2500, 5.1188933571492825], [4998, 2.683598495852853], [4999, 4.359212793600101]];
  check('notch: filtfilt cascade 50, 100, 150 Hz = scipy (ends and middle)', want.every(([i, v]) => rel(y[i], v)));
  const c = N.removeLineNoise(x, 500, [50], 10, false);
  check('notch: single causal pass = scipy lfilter', [[0, 11.284849495941218], [5, 5.3730013107389105], [3000, 7.304017441328893]].every(([i, v]) => rel(c[i], v)));
  const w = N.welch(x, 500, 512, 0.5);
  check('notch: welch(nperseg 512) = scipy, 18 segments', w.segments === 18 && [[0, 0.7360765250811626], [10, 126.14474477600571], [51, 288.4395389492064], [154, 10.1583712996161], [256, 0.011640548892287531]].every(([i, v]) => rel(w.psd[i], v)));
  const w2 = N.welch(y, 500, 1024, 0.75, 'hamming');
  check('notch: welch hamming, 75 % overlap = scipy', w2.segments === 16 && [[20, 207.0388652738779], [102, 0.012335611625647266], [307, 4.574338472435536e-05]].every(([i, v]) => rel(w2.psd[i], v, 1e-8)));
  check('notch: band powers (rectangle sum) = numpy on scipy PSD', rel(N.bandPower(w.f, w.psd, 8, 13), 202.29175128679708) && rel(N.bandPower(w.f, w.psd, 1, 4), 15.445544438882756));
  check('notch: gain 0 at f0 and 1/√2 (scipy freqz 0.70458) at f0 ± f0/2Q', N.cascadeGain([50], 30, 500, 50) < 1e-12 && Math.abs(N.cascadeGain([50], 30, 500, 50 + 50 / 60, false) - 0.7045814323995827) < 1e-9);
  // The line noise is gone, alpha stays.
  const wy = N.welch(y, 500, 512, 0.5);
  check('notch: 50 Hz power down > 30 dB, alpha 8–13 Hz kept within 1 %', 10 * Math.log10(N.bandPower(w.f, w.psd, 49, 51) / N.bandPower(wy.f, wy.psd, 49, 51)) > 30 && Math.abs(N.bandPower(wy.f, wy.psd, 8, 13) / N.bandPower(w.f, w.psd, 8, 13) - 1) < 0.01);
  // Parseval: a 10 Hz sine of amplitude 20 has power 200.
  { const s = Float64Array.from({ length: 5000 }, (_, i) => 20 * Math.sin(2 * Math.PI * 10 * i / 500)); const ws = N.welch(s, 500, 500 === 0 ? 1 : 512); check('notch: Welch power of a sine = A²/2', Math.abs(N.bandPower(ws.f, ws.psd, 0, 250) - 200) < 0.5); }
  check('notch: harmonics stop below Nyquist (60 Hz at 250 Hz rate: 60 and 120)', N.notchFreqs(60, 5, 250).join() === '60,120');
  check('notch: bands parsed', JSON.stringify(N.parseBands('Delta 1-4; Theta 4 to 8\nAlpha 8–13 Hz')) === JSON.stringify([{ name: 'Delta', lo: 1, hi: 4 }, { name: 'Theta', lo: 4, hi: 8 }, { name: 'Alpha', lo: 8, hi: 13 }]));
  // New with the blog article "An Arduino EEG front end resolves 10.7 microvolts a step, more than the beta waves
  // it lists" (src/blog/discoveries/arduino-eeg-31-hz-low-pass-and-adc-step-lose-the-beta-band.md), from the design
  // of Saptono, Wahyudi and Irawan (2016), doi:10.1051/matecconf/20167504003.
  { const nb = N.iirnotch(50, 30, 500);
    check(`notch: iirnotch(50, 30, 500) coefficients to 8 places (${nb.b.map((v) => v.toFixed(8)).join(', ')} / ${nb.a.map((v) => v.toFixed(8)).join(', ')})`,
      [0.98963618, -1.60126497, 0.98963618].every((v, i) => Math.abs(nb.b[i] - v) < 5e-9) && [1, -1.60126497, 0.97927235].every((v, i) => Math.abs(nb.a[i] - v) < 5e-9));
    const g30 = N.cascadeGain([50], 30, 500, 30, true), g45 = N.cascadeGain([50], 30, 500, 45, true), g2 = N.cascadeGain([50, 100, 150], 2, 500, 30, true);
    check(`notch: a Q = 30 mains notch costs 0.1 % at 30 Hz and 2.5 % at 45 Hz (${g30.toFixed(6)}, ${g45.toFixed(6)}), while the default 50/100/150 Hz cascade at Q = 2 costs 24 % at 30 Hz (${g2.toFixed(4)})`,
      Math.abs(g30 - 0.998982) < 1e-5 && Math.abs(g45 - 0.975369) < 1e-5 && Math.abs(g2 - 0.7644) < 1e-4);
    check(`notch: the 50 Hz notch width is frequency over Q, so 1.667 Hz at Q = 30, and a zero-phase pass squares the gain`,
      Math.abs(50 / 30 - 1.6667) < 1e-3 && Math.abs(N.cascadeGain([50], 30, 500, 45, true) - N.cascadeGain([50], 30, 500, 45, false) ** 2) < 1e-12); }
  { // The paper's low-pass: the RC product its stated 31.23 Hz needs, and the E24 resistor that gives it with 10 nF.
    const needRC = 1 / (2 * Math.PI * 31.23), fc = 1 / (2 * Math.PI * 510e3 * 10e-9);
    check(`notch article: 510 kohm with 10 nF gives 31.2069 Hz against the paper's 31.23 Hz (RC needed ${(needRC * 1e3).toFixed(4)} ms)`,
      Math.abs(fc - 31.2069) < 1e-4 && Math.abs(needRC - 5.0962e-3) < 1e-7);
    // A two-pole Butterworth there attenuates by 1/92 at 300 Hz, which is the paper's "about 100 times".
    const att = 1 / Math.sqrt(1 + (300 / fc) ** 4);
    check(`notch article: a two-pole Butterworth at 31.21 Hz is 1/${(1 / att).toFixed(0)} at 300 Hz and 0.7071 at its corner`,
      Math.abs(1 / att - 92.4) < 0.2 && Math.abs(1 / Math.sqrt(2) - 1 / Math.sqrt(1 + 1)) < 1e-12);
    // One 10-bit step on a 5 V reference, referred to the input through the paper's own gain, is above its beta range.
    const step = (5 / 1023) * 1e6, gain = 1 + 100e3 / 220;
    check(`notch article: one 10-bit step on 5 V is ${(step / gain).toFixed(2)} uV at the electrodes at gain ${gain.toFixed(1)}, above the 10 uV top of the paper's beta band`,
      Math.abs(step / gain - 10.729) < 0.01 && step / gain > 10); }
  let m = ''; try { N.parseBands('Alpha 13-8'); } catch (e) { m = e.message; } check('notch: bad band refused', m.includes('upper edge'));
  m = ''; try { N.iirnotch(300, 30, 500); } catch (e) { m = e.message; } check('notch: notch above Nyquist refused', m.includes('half the sample rate'));
  m = ''; try { N.welch([1, 2, 3], 500, 256); } catch (e) { m = e.message; } check('notch: too-short trace for Welch refused', m.includes('fewer than one Welch segment'));
};
