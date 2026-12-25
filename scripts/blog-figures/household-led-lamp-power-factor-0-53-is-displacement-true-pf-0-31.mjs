// Figures for src/blog/discoveries/household-led-lamp-power-factor-0-53-is-displacement-true-pf-0-31.md.
// Built with the maths of the RMS of waveforms tool (src/lib/sci/rms-waveform.ts: shape, measure and the exact
// rms / mean-of-magnitude factors), extended to an arbitrary periodic current by the same midpoint sum.
// Run: node scripts/blog-figures/household-led-lamp-power-factor-0-53-is-displacement-true-pf-0-31.mjs
import fs from 'node:fs';
import { shape, measure, EXACT } from '../../src/lib/sci/rms-waveform.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/household-led-lamp-power-factor-0-53-is-displacement-true-pf-0-31.md', import.meta.url);
const r = (x, d = 5) => +x.toFixed(d);
const N = 200000;

/**
 * Midpoint sum over one cycle, exactly as the tool's `measure` does it, extended to return the rms of the
 * fundamental as well, so the distortion of any periodic waveform follows: THD = sqrt(rms^2 - f1^2) / f1.
 */
function stats(f) {
  let s = 0, a = 0, s2 = 0, c1 = 0, sn1 = 0, mx = 0;
  for (let k = 0; k < N; k++) {
    const u = (k + 0.5) / N, v = f(u);
    s += v; a += Math.abs(v); s2 += v * v;
    c1 += v * Math.cos(2 * Math.PI * u); sn1 += v * Math.sin(2 * Math.PI * u);
    mx = Math.max(mx, Math.abs(v));
  }
  const rms = Math.sqrt(s2 / N), absMean = a / N;
  const A = (2 * c1) / N, B = (2 * sn1) / N, f1 = Math.hypot(A, B) / Math.SQRT2;
  return { mean: s / N, absMean, rms, f1, thd: Math.sqrt(Math.max(0, rms * rms - f1 * f1)) / f1, form: rms / absMean, crest: mx / rms };
}

// ---- Step 0: the sum is validated against the tool's own exact factors for its six waveforms.
const WAVES = ['sine', 'square', 'triangle', 'saw', 'half', 'full'];
const validate = WAVES.map((w) => {
  const st = stats((u) => shape(w, u)), m = measure(w, 1, N), ex = EXACT[w];
  return { w, rms: r(st.rms, 7), toolRms: r(m.rms, 7), exactRms: r(ex.rms, 7), absMean: r(st.absMean, 7), exactAbsMean: r(ex.absMean, 7), form: r(st.form, 5), crest: r(st.crest, 4), thd: w === 'full' ? null : r(st.thd, 6) };
});

// ---- Values printed by Lange and Pasko (2018), ITM Web of Conferences 19: 01006 (CC BY 4.0).
// Fig. 4: the phase angle between voltage and current for the first harmonic, one value per bulb, in the
// figure's own order: 7 household, then 9 industrial, then 4 road.
const ANG = [-59.4, -57.8, -54.9, -59.6, -59.6, -67.6, -29.5, -24.8, -15.3, -14.7, -27.7, -16.3, -20.7, -22.2, -20.4, -20.4, -24.0, -23.3, -12.3, -22.1];
const GROUPS = [{ name: 'Household', from: 0, to: 7, thd: 1.4 }, { name: 'Industrial', from: 7, to: 16, thd: 0.2 }, { name: 'Road', from: 16, to: 20, thd: 0.2 }];
const QUOTED = { household: 0.53, road: 0.93 };
const dist = (thd) => 1 / Math.sqrt(1 + thd * thd);
const cosOf = (a) => Math.cos((Math.abs(a) * Math.PI) / 180);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

const lamps = ANG.map((a, i) => {
  const g = GROUPS.find((x) => i >= x.from && i < x.to);
  return { i: i + 1, group: g.name, angle: a, cos1: cosOf(a), df: dist(g.thd), truePf: cosOf(a) * dist(g.thd) };
});
const byGroup = GROUPS.map((g) => {
  const set = lamps.slice(g.from, g.to);
  return {
    name: g.name, n: set.length, thd: g.thd, meanAngle: mean(set.map((l) => Math.abs(l.angle))),
    cosOfMeanAngle: cosOf(mean(set.map((l) => Math.abs(l.angle)))), meanCos1: mean(set.map((l) => l.cos1)),
    meanTruePf: mean(set.map((l) => l.truePf)), df: dist(g.thd),
  };
});
const sixDrivers = lamps.slice(0, 6); // the six household bulbs whose angle sits in the 55-68 degree cluster
const hhMeanAngle = mean(sixDrivers.map((l) => Math.abs(l.angle)));
const hhCos = cosOf(hhMeanAngle), hhTrue = hhCos * dist(1.4);

// ---- The two readings of the quoted figures.
const readings = {
  household: {
    quoted: QUOTED.household, angleForQuoted: (Math.acos(QUOTED.household) * 180) / Math.PI,
    ifItWereP_over_S: QUOTED.household / dist(1.4), angleIfP_over_S: (Math.acos(QUOTED.household / dist(1.4)) * 180) / Math.PI,
    df: dist(1.4), trueFromMean: hhTrue, rmsMultiplier: Math.sqrt(1 + 1.4 ** 2), ampsVsUnity: 1 / hhTrue,
  },
  road: {
    quoted: QUOTED.road, angleForQuoted: (Math.acos(QUOTED.road) * 180) / Math.PI,
    ifItWereP_over_S: QUOTED.road / dist(0.2), angleIfP_over_S: (Math.acos(QUOTED.road / dist(0.2)) * 180) / Math.PI,
    df: dist(0.2), trueFromMean: byGroup[2].cosOfMeanAngle * dist(0.2), rmsMultiplier: Math.sqrt(1 + 0.2 ** 2),
    ampsVsUnity: 1 / (byGroup[2].cosOfMeanAngle * dist(0.2)),
  },
};

// ---- A conduction-angle current for the household bulb (OUR model), solved for the paper's 140 % distortion.
const pulse = (thDeg) => {
  const th = (thDeg * Math.PI) / 180, c = Math.cos(th);
  return (u) => {
    const a = 2 * Math.PI * u;
    const w1 = Math.abs((((a - Math.PI / 2 + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
    const w2 = Math.abs((((a - 3 * Math.PI / 2 + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
    return (w1 <= th ? Math.cos(w1) - c : 0) - (w2 <= th ? Math.cos(w2) - c : 0);
  };
};
const solveTh = (thd) => { let lo = 1, hi = 89; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; stats(pulse(m)).thd > thd ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const shapes = [1.4, 0.2].map((t) => { const th = solveTh(t), st = stats(pulse(th)); return { thd: t, halfAngle: th, form: st.form, crest: st.crest, rms: st.rms, f1: st.f1, check: st.thd }; });
const sineForm = EXACT.sine.rms / EXACT.sine.absMean;
const meterError = shapes.map((s) => (sineForm / s.form - 1) * 100);

// ---- Figure 1: what the paper quotes, and what its own figures imply, lamp by lamp.
const xs = lamps.map((l) => l.i);
const fig1 = chart({
  title: 'Quoted power factor and true power factor, bulb by bulb', xLabel: "Bulb, in the paper's own figure order", yLabel: 'Power factor',
  series: [
    { name: 'cos φ₁ from the phase angle (what is quoted)', kind: 'dots', x: xs, y: lamps.map((l) => r(l.cos1, 5)), size: 4 },
    { name: 'cos φ₁ × distortion factor (the true one)', kind: 'dots', x: xs, y: lamps.map((l) => r(l.truePf, 5)), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 20.5], yDomain: [0.15, 1.02], xTicks: [1, 5, 7, 10, 16, 20],
  bands: [{ x0: 0.5, x1: 7.5, text: 'household (THD_i 140 %)' }, { x0: 16.5, x1: 20.5, text: 'road' }],
  hlines: [{ y: 0.53, text: 'quoted 0.53' }, { y: 0.93, text: 'quoted 0.93' }],
  desc: 'For each of the twenty bulbs, the cosine of the first-harmonic phase angle the paper prints, and the same value multiplied by the distortion factor its own current distortion allows. For the household group the two differ by a factor of 1.7; for the road group they nearly coincide.',
  height: 300,
});

// ---- Figure 2: why the slip matters for one group and not the other.
const ts = Array.from({ length: 161 }, (_, i) => i * 0.0125);
const fig2 = chart({
  title: 'True power factor against current distortion', xLabel: 'Current distortion THD_i', yLabel: 'True power factor P / (V I)',
  series: [
    { name: `Household: cos φ₁ = ${r(hhCos, 3)}`, kind: 'line', x: ts, y: ts.map((t) => r(hhCos * dist(t), 5)) },
    { name: `Road: cos φ₁ = ${r(byGroup[2].cosOfMeanAngle, 3)}`, kind: 'line', x: ts, y: ts.map((t) => r(byGroup[2].cosOfMeanAngle * dist(t), 5)), colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 2], yDomain: [0.15, 1.0],
  vlines: [{ x: 0.2, text: '20 %' }, { x: 1.4, text: '140 %', left: true }],
  hlines: [{ y: 0.53, text: 'quoted 0.53' }, { y: 0.93, text: 'quoted 0.93' }],
  xFmt: (v) => `${Math.round(v * 100)} %`,
  desc: 'The true power factor falls with current distortion for a fixed phase angle. At 20 per cent distortion the road lamps lose almost nothing, so the quoted 0.93 is nearly right; at 140 per cent the household bulbs lose 42 per cent of their power factor.',
  height: 290,
});

// ---- Figure 3: the current waveform that distortion implies, against a sine of the same rms.
// Non-uniform sampling: 6 degrees across the cycle, 0.5 degrees inside the two conduction windows, so the
// narrow pulses are drawn accurately without a 700-point path. The sine needs 5-degree steps only.
const degs = [...Array.from({ length: 61 }, (_, i) => i * 6), ...Array.from({ length: 61 }, (_, i) => 75 + i * 0.5), ...Array.from({ length: 61 }, (_, i) => 255 + i * 0.5)].sort((a, b) => a - b);
const sdeg = Array.from({ length: 73 }, (_, i) => i * 5);
const p140 = pulse(shapes[0].halfAngle), st140 = stats(p140);
const scale = st140.rms; // normalise both curves to unit rms so the shapes can be compared
const fig3 = chart({
  title: 'A current with 140 % distortion, beside a sine of the same rms', xLabel: 'Phase through one mains cycle (degrees)', yLabel: 'Current ÷ its own rms value',
  series: [
    { name: `Conduction half-angle ${r(shapes[0].halfAngle, 1)}° (our model)`, kind: 'line', x: degs, y: degs.map((d) => r(p140(d / 360) / scale, 3)) },
    { name: 'Sine of the same rms', kind: 'line', x: sdeg, y: sdeg.map((d) => r(shape('sine', d / 360) / EXACT.sine.rms, 3)), colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 360], yDomain: [-3.4, 3.4], xTicks: [0, 90, 180, 270, 360],
  hlines: [{ y: 0, text: '' }],
  desc: 'One mains cycle. The modelled lamp current is two narrow pulses of about 37 degrees each reaching three times its rms value, while a sine of the same rms never passes 1.41 times it.',
  height: 290,
});

console.log(JSON.stringify({
  validate,
  lamps: lamps.map((l) => ({ i: l.i, group: l.group, angle: l.angle, cos1: r(l.cos1, 5), truePf: r(l.truePf, 5) })),
  byGroup: byGroup.map((g) => ({ ...g, meanAngle: r(g.meanAngle, 3), cosOfMeanAngle: r(g.cosOfMeanAngle, 5), meanCos1: r(g.meanCos1, 5), meanTruePf: r(g.meanTruePf, 5), df: r(g.df, 5) })),
  household6: { meanAngle: r(hhMeanAngle, 3), cos: r(hhCos, 5), truePf: r(hhTrue, 5) },
  readings: JSON.parse(JSON.stringify(readings, (k, v) => (typeof v === 'number' ? r(v, 5) : v))),
  shapes: shapes.map((s, i) => ({ thd: s.thd, halfAngle: r(s.halfAngle, 3), fullConduction: r(2 * s.halfAngle, 2), form: r(s.form, 4), crest: r(s.crest, 4), thdCheck: r(s.check, 6), meterError: r(meterError[i], 3) })),
  sineForm: r(sineForm, 5),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'lamps', figure(fig1, "Figure 1. The cosine of each bulb's first-harmonic phase angle, as printed in the paper's Fig. 4, and the true power factor that follows once its own current distortion is applied. Household bulbs are taken at 140 % distortion and the industrial and road groups at 20 %, both from the paper's conclusions."));
  md = inject(md, 'thd', figure(fig2, 'Figure 2. True power factor against current distortion at a fixed phase angle, for the household mean of 59.8° and the road mean of 20.4°. The quoted values sit on the left-hand axis, where the distortion is small.'));
  md = inject(md, 'wave', figure(fig3, "Figure 3. A capacitor-input rectifier current solved for 140 % distortion (our model), beside a sine of the same rms drawn from the tool's own `shape` function. Both are divided by their own rms value."));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
