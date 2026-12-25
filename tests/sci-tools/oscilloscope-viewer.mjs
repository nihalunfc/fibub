// #979 Oscilloscope CSV viewer. Noise-free traces are checked against theory (RC rise time τ ln 9, the RC phase lag
// atan(ωτ), the delay τ ln 2); the noisy example against an independent numpy implementation written for these tests.
import * as S from '../../src/lib/sci/phscope.ts';
export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  { const e = S.exampleCapture(4000, 1e-6, 10e-6, 45, 0), m = S.measure(e.t, e.c1), m2 = S.measure(e.t, e.c2), p = S.phase(e.t, e.c1, e.c2, m.freq, m.up, m2.up);
    check('scope: noise-free frequency and duty cycle', near(m.freq, 1000, 1e-9) && near(m.duty, 0.5, 1e-9) && near(m2.freq, 1000, 1e-9));
    check('scope: RC rise and fall time = τ ln 9', near(m.rise, 10e-6 * Math.log(9), 0.02e-6) && near(m.fall, 10e-6 * Math.log(9), 0.02e-6));
    check('scope: fundamental phase = 45° − atan(ωτ)', near(p.dft, 45 - Math.atan(2 * Math.PI * 1000 * 1e-5) * 180 / Math.PI, 0.01) && p.periods === 3);
    check('scope: edge phase = 45° − 360 f τ ln 2', near(p.edge, 45 - 360 * 1000 * 10e-6 * Math.LN2, 0.01));
    check('scope: sine RMS = amplitude/√2', near(m2.acRms, Math.SQRT1_2, 1e-9) && near(m2.top, 1, 1e-6) && near(m2.base, -1, 1e-6)); }
  { const e = S.exampleCapture(), m = S.measure(e.t, e.c1), m2 = S.measure(e.t, e.c2), p = S.phase(e.t, e.c1, e.c2, m.freq, m.up, m2.up);
    check('scope: noisy example matches numpy', near(m.freq, 999.9919626789739, 1e-9) && near(m.rise, 2.1887703117960677e-05, 1e-15) && near(m.fall, 2.1838067931819664e-05, 1e-15) && near(m2.freq, 1000.026197184194, 1e-9));
    check('scope: noisy levels and phase match numpy', near(m.base, 0.006705433302612672, 1e-12) && near(m.top, 3.2959696400472587, 1e-12) && near(p.dft, 41.39181762601231, 1e-9) && near(m2.acRms, 0.7071486198512376, 1e-12)); }
  // New with the blog article "A substation transient recorder specified at 300 MS/s reads its own 5 ns edge
  // 25 % too slow" (src/blog/discoveries/gis-fast-transient-recorder-sampling-rate-rise-time.md), from the test
  // waveforms of Wu, Wu, Gu and Jiao (2020), doi:10.1051/e3sconf/202018501021.
  { const LN9 = Math.log(9), tau = 5e-9 / LN9, halfT = 1e-6, A = 10;
    const sq = (t) => { const p = ((t % (2 * halfT)) + 2 * halfT) % (2 * halfT); return p < halfT ? A - 2 * A * Math.exp(-p / tau) : -A + 2 * A * Math.exp(-(p - halfT) / tau); };
    const grab = (rate, phase, cycles = 4) => { const dt = 1 / rate, n = Math.ceil((cycles * 2 * halfT) / dt), t = [], y = []; for (let i = 0; i < n; i++) { const tt = (i + phase) * dt; t.push(tt); y.push(sq(tt)); } return S.measure(t, y); };
    const fast = grab(2.5e9, 0.37), slow = grab(300e6, 0.37);
    check(`scope: an exact 5 ns single-pole edge on a 500 kHz square reads 5.000 ns at 2.5 GS/s (${(fast.rise * 1e9).toFixed(3)} ns, duty ${(fast.duty * 100).toFixed(2)} %, ${(fast.freq / 1e3).toFixed(2)} kHz)`,
      near(fast.rise * 1e9, 5.0, 0.01) && near(fast.fall * 1e9, 5.0, 0.01) && near(fast.duty * 100, 50, 0.01) && near(fast.freq / 1e3, 500, 0.01));
    check(`scope: the same edge reads ${(slow.rise * 1e9).toFixed(3)} ns at 300 MS/s, 1.5 samples an edge (bias, not noise)`,
      near(slow.rise * 1e9, 6.980, 0.01) && near(slow.fall * 1e9, 6.980, 0.01) && near(slow.duty * 100, 50, 0.01));
    let mn = Infinity, mx = -Infinity;
    for (let k = 0; k < 40; k++) { const r = grab(300e6, k / 40).rise * 1e9; if (r < mn) mn = r; if (r > mx) mx = r; }
    check(`scope: over 40 sampling phases at 300 MS/s the reading stays inside 5.3 to 7.3 ns (${mn.toFixed(3)} to ${mx.toFixed(3)})`, mn > 5.3 && mn < 5.4 && mx > 7.2 && mx < 7.3); }
  // A standard 1.2/50 us lightning impulse: its 10-90 % rise time is 0.8165 us, not its 1.2 us front time.
  { const t1 = 68.224e-6, t2 = 404.2e-9, w = (t) => Math.exp(-t / t1) - Math.exp(-t / t2);
    let peak = 0; for (let t = 0; t < 20e-6; t += 1e-9) peak = Math.max(peak, w(t));
    const rate = 1e9, n = Math.round(200e-6 * rate), t = [], y = [];
    for (let i = 0; i < n; i++) { const tt = i / rate - 2e-6; t.push(tt); y.push(tt <= 0 ? 0 : (5.5 * w(tt)) / peak); }
    const m = S.measure(t, y);
    check(`scope: a 1.2/50 us impulse at 5.5 kV peak measures a 10-90 % rise time of 0.8165 us (${(m.rise * 1e6).toFixed(4)} us, peak ${m.max.toFixed(3)} kV)`,
      near(m.rise * 1e6, 0.8165, 0.002) && near(m.max, 5.5, 0.002)); }
  { const csv = 'Model,DS1104\nRecord Length,5\n\nTime,CH1,CH2\n0,0,1\n0.001,1,0\n0.002,0,1\n0.003,1,0\n0.004,0,1\n';
    const s = S.parseScope(csv); check('scope: metadata lines skipped, header and time column found', s.timeFromColumn && s.channels.length === 2 && s.channels[0].name === 'CH1' && s.t.length === 5 && near(s.dt, 0.001, 1e-15) && s.skipped === 3); }
  { const s = S.parseScope('1\n2\n3\n4\n5\n', 0.5); check('scope: one column with a sample interval', !s.timeFromColumn && s.channels.length === 1 && s.t[4] === 2); }
  check('scope: no time and no interval refused', (() => { try { S.parseScope('3\n1\n2\n5\n'); return false; } catch (e) { return /sample interval/.test(e.message); } })());
  { const t = [0, 1, 2, 3, 4, 5, 6], y = [0, 0, 2, 2, 0, 0, 2]; check('scope: crossings with interpolation', S.crossings(t, y, 1, 0.1, 1).join() === '1.5,5.5' && S.crossings(t, y, 1, 0.1, -1).join() === '3.5'); }
};
