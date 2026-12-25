// Figures for src/blog/discoveries/glacier-margin-refraction-thinnest-layer-a-hammer-survey-can-resolve.md, made with
// the maths of the Seismic refraction interpreter (src/lib/sci/refraction.ts: forward travel times, segment fitting,
// crossover offsets and intercept-time depths).
// Run: node scripts/blog-figures/glacier-margin-refraction-thinnest-layer-a-hammer-survey-can-resolve.mjs
import fs from 'node:fs';
import { forwardTimes, segment, crossover, interceptDepths } from '../../src/lib/sci/refraction.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/glacier-margin-refraction-thinnest-layer-a-hammer-survey-can-resolve.md', import.meta.url);

// Inputs from the paper: Watts, Booth, Reinardy, Killingbeck, Jansson, Clark, Chandler and Nesje (2022),
// Frontiers in Earth Science 10: 734682 (CC BY 4.0).
// Lateral Moraine site: v1 = 1860 +/- 60, v2 = 2420 +/- 20, v3 = 4460 +/- 20 m/s; Z1 = 1.5 +/- 0.7 m; Z2 = 8-13 m;
// geophones 1.5 m apart over a 70.5 m spread; offset shots 1.5 m and 30 m beyond each end; test pits reached 0.8 m.
// Terminal Moraine site: 2460 +/- 70 m/s over 2920 +/- 30 m/s; Z1 between 0.8 and 4.0 m, about 1.6 m most likely;
// geophones 1 m apart over about 49 m; test pits 0.56, 0.42 and 0.38 m deep.
const LAT = { v: [1860, 2420, 4460], z1: 1.5, dz1: 0.7, z2: [8, 13], dx: 1.5, spread: 70.5, shotOff: 1.5, pit: 0.8 };
const TER = { v: [2460, 2920], z1: 1.6, z1range: [0.8, 4.0], dx: 1, spread: 49, pits: [0.56, 0.42, 0.38] };
const PICK = 0.0005; // OUR ASSUMPTION: 0.5 ms of first-arrival pick error, ordinary for a sledgehammer source.

// How many metres of depth one millisecond of intercept time is worth, for each pair of layers: h = ti V_j / 2cos(th).
const perMs = (vj, vn) => { const c = Math.sqrt(1 - (vj / vn) ** 2); return (vj / (2 * c)) / 1000; };
const msPerM = (vj, vn) => 1 / perMs(vj, vn);

// Travel-time curves and the offsets where each refractor takes over.
const geo = (c) => Array.from({ length: Math.round(c.spread / c.dx) + 1 }, (_, i) => c.shotOff ?? c.dx ? (c.shotOff ?? 0) + i * c.dx : i * c.dx);
const offsets = Array.from({ length: 48 }, (_, i) => LAT.shotOff + i * LAT.dx); // 1.5 to 72.0 m
const branchFor = (z2) => forwardTimes(LAT.v, [LAT.z1, z2 - LAT.z1], offsets);
const headsFor = (z2) => forwardTimes(LAT.v, [LAT.z1, z2 - LAT.z1], [0]).heads;
const xcFor = (z2) => { const hd = headsFor(z2); return [1, 2].map((n) => (hd[n].ti - hd[n - 1].ti) / (1 / LAT.v[n - 1] - 1 / LAT.v[n])); };

const latTi = (z1, z2) => forwardTimes(LAT.v, [z1, z2 - z1], [0]).heads.map((d) => d.ti * 1000);
const terTi = (h) => forwardTimes(TER.v, [h], [0]).heads[1].ti * 1000;
const terXc = (h) => { const t = forwardTimes(TER.v, [h], [0]).heads[1].ti; return t / (1 / TER.v[0] - 1 / TER.v[1]); };

// Monte Carlo: the real geometry, 0.5 ms of pick noise, refitted with the tool's own segment finder.
const stat = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return { m, sd: Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length) }; };
let seed = 20261207;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const Z2TRUE = 10;
const clean = branchFor(Z2TRUE).first;
// An interpreter picks the branches by eye, so we hand the tool the true crossover offsets as breaks. The automatic
// break finder is tried separately below, because with only five direct-wave picks it often mis-splits the curve.
const BREAKS = xcFor(Z2TRUE);
const run = (opts, pick = PICK, n = 300) => {
  const r = [];
  let refused = 0;
  for (let k = 0; k < n; k++) {
    const t = clean.map((v) => v + gauss() * pick);
    try {
      const { lines } = segment(offsets, t, 3, opts);
      const h = interceptDepths(lines.map((l) => l.v), lines.map((l) => l.ti));
      if (h.every((v) => Number.isFinite(v) && v > 0)) r.push({ v1: lines[0].v, h1: h[0], z2: h[0] + h[1] });
      else refused++;
    } catch { refused++; }
  }
  return { r, refused };
};
const fixed = run({ breaks: BREAKS });
const mc = fixed.r;
seed = 20261207;
const auto = run({});
// What pick precision would be needed for the paper's own quoted +/- 60 m/s on v1?
seed = 20261207;
const sweep = [0.1, 0.2, 0.3, 0.5, 1.0].map((ms) => {
  const g = run({ breaks: BREAKS }, ms / 1000, 200);
  const sv = stat(g.r.map((r) => r.v1)), sh = stat(g.r.map((r) => r.h1)), sz = stat(g.r.map((r) => r.z2));
  return { ms, n: g.r.length, sv: sv.sd, sh: sh.sd, sz: sz.sd };
});
const sH1 = stat(mc.map((r) => r.h1)), sZ2 = stat(mc.map((r) => r.z2)), sV1 = stat(mc.map((r) => r.v1));
const aH1 = stat(auto.r.map((r) => r.h1)), aZ2 = stat(auto.r.map((r) => r.z2));

const out = {};

out.times = chart({
  title: 'Lateral Moraine: who arrives first, and where',
  xLabel: 'Offset from the shot (m)', yLabel: 'First-arrival time (ms)',
  series: [
    { name: 'basement at 8 m', x: offsets, y: branchFor(8).first.map((t) => t * 1000) },
    { name: 'basement at 13 m', x: offsets, y: branchFor(13).first.map((t) => t * 1000), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  vlines: [
    { x: xcFor(10)[0], text: '8.3 m: layer 2 takes over' },
    { x: xcFor(8)[1], text: '26 m', dy: 16 },
    { x: xcFor(13)[1], text: '45 m', dy: 32 },
  ],
  desc: 'Modelled first arrivals on the paper’s own geometry. The second layer takes over at 8.3 m; the basement takes over between 26 and 45 m depending on its depth.',
  height: 300,
});

const tiAxis = Array.from({ length: 61 }, (_, i) => i * 0.05); // 0 to 3 ms
out.perms = chart({
  title: 'How many metres of depth one millisecond is worth',
  xLabel: 'Intercept time (ms)', yLabel: 'Layer thickness (m)',
  series: [
    { name: 'Lateral Moraine, 1860 over 2420 m/s', x: tiAxis, y: tiAxis.map((t) => t * perMs(1860, 2420)) },
    { name: 'Terminal Moraine, 2460 over 2920 m/s', x: tiAxis, y: tiAxis.map((t) => t * perMs(2460, 2920)), colour: 'var(--c-tools)' },
  ],
  bands: [{ x0: 0, x1: 0.5, text: 'below one pick error' }],
  hlines: [{ y: 1.5, text: 'Lateral Z1 = 1.5 m' }, { y: 1.6, text: '' }, { y: 0.56, text: 'deepest Terminal test pit' }],
  desc: 'The intercept time of a refracted arrival is proportional to the layer thickness. The slope is 1.45 m per millisecond at the Lateral site and 2.28 m per millisecond at the Terminal site.',
  height: 300,
});

out.mc = chart({
  title: '120 re-interpretations with 0.5 ms of pick error',
  xLabel: 'Fitted thickness of layer 1 (m)', yLabel: 'Fitted depth to the basement (m)',
  series: [
    { name: 'noisy re-fits', x: mc.slice(0, 120).map((r) => +r.h1.toFixed(2)), y: mc.slice(0, 120).map((r) => +r.z2.toFixed(2)), kind: 'dots', size: 2.2 },
    { name: 'the model they came from', x: [LAT.z1], y: [Z2TRUE], kind: 'dots', size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 3.5], yDomain: [7, 13.5],
  bands: [{ x0: LAT.z1 - LAT.dz1, x1: LAT.z1 + LAT.dz1, text: "paper's Z1 range" }],
  hlines: [{ y: 8, text: "paper's Z2 range, 8 to 13 m" }, { y: 13, text: '' }],
  desc: 'Three hundred re-interpretations of the same survey with half a millisecond of random pick error. The top-layer thickness scatters across the paper’s stated range; the basement depth scatters far less than its stated range.',
  height: 300,
});

{
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'times', figure(out.times, 'Figure 1. Modelled first-arrival times on the Lateral Moraine geometry (48 geophones 1.5 m apart, shot 1.5 m off the end) for the paper’s three velocities, with the basement at the two ends of its stated depth range. Our model, not the paper’s picks.'));
  md = inject(md, 'perms', figure(out.perms, 'Figure 2. Layer thickness against the intercept time that measures it, for each site’s velocity pair. The shaded strip is everything a half-millisecond pick cannot distinguish from zero thickness.'));
  md = inject(md, 'mc', figure(out.mc, 'Figure 3. The first 120 of 300 re-interpretations of a synthetic Lateral Moraine survey with 0.5 ms of pick scatter, fitted with the tool’s own three-branch segment finder. The band and the dashed lines are the ranges the paper quotes.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', Object.entries(out).map(([k, s]) => `${k} ${(s.length / 1024).toFixed(1)} KB`).join(', '));
}

console.log('geophones:', offsets.length, 'offsets', offsets[0], 'to', offsets.at(-1), 'm');
console.log('metres per ms of intercept time: lateral 1-2', perMs(1860, 2420).toFixed(4), '; lateral 2-3', perMs(2420, 4460).toFixed(4), '; terminal', perMs(2460, 2920).toFixed(4));
console.log('ms per metre: lateral 1-2', msPerM(1860, 2420).toFixed(4), '; lateral 2-3', msPerM(2420, 4460).toFixed(4), '; terminal', msPerM(2460, 2920).toFixed(4));
console.log('lateral intercept times (ms) for Z1 = 0.8 / 1.5 / 2.2 m:', [0.8, 1.5, 2.2].map((h) => forwardTimes([1860, 2420], [h], [0]).heads[1].ti * 1000).map((v) => v.toFixed(3)).join(' / '));
console.log('lateral crossover (m) for the same:', [0.8, 1.5, 2.2].map((h) => { const t = forwardTimes([1860, 2420], [h], [0]).heads[1].ti; return (t / (1 / 1860 - 1 / 2420)).toFixed(2); }).join(' / '));
console.log('lateral: direct-wave geophones inside the 8.29 m crossover:', offsets.filter((x) => x < xcFor(10)[0]).length, 'of', offsets.length);
console.log('lateral ti3 (ms) and crossover (m) for Z2 = 8 / 10 / 13 m:', [8, 10, 13].map((z) => `${latTi(1.5, z)[2].toFixed(3)} ms, ${xcFor(z)[1].toFixed(2)} m`).join(' | '));
console.log('lateral: critical distance of the basement head wave for Z2 = 8 / 13 m:', [8, 13].map((z) => headsFor(z)[2].xcrit.toFixed(2)).join(' / '), 'm');
console.log('Z2 range 8-13 m is', ((13 - 8) * msPerM(2420, 4460)).toFixed(2), 'ms of intercept time =', (((13 - 8) * msPerM(2420, 4460)) / 0.5).toFixed(1), 'pick errors');
console.log('Z1 range 0.8-2.2 m is', ((2.2 - 0.8) * msPerM(1860, 2420)).toFixed(3), 'ms =', (((2.2 - 0.8) * msPerM(1860, 2420)) / 0.5).toFixed(2), 'pick errors');
console.log('terminal intercept times (ms) for 0.8 / 1.6 / 4.0 m:', [0.8, 1.6, 4.0].map((h) => terTi(h).toFixed(3)).join(' / '), '; crossovers (m)', [0.8, 1.6, 4.0].map((h) => terXc(h).toFixed(2)).join(' / '));
console.log('terminal range 0.8-4.0 m is', (terTi(4) - terTi(0.8)).toFixed(3), 'ms of intercept time');
console.log('terminal test pits', TER.pits.join(', '), 'm give intercept times', TER.pits.map((p) => terTi(p).toFixed(3)).join(', '), 'ms');
console.log('thinnest layer one pick error can see: lateral', (0.5 * perMs(1860, 2420)).toFixed(3), 'm; terminal', (0.5 * perMs(2460, 2920)).toFixed(3), 'm');
console.log('lateral: the 0.8 m test pit and the 1.5 m refractor differ by', (forwardTimes([1860, 2420], [1.5], [0]).heads[1].ti * 1000 - forwardTimes([1860, 2420], [0.8], [0]).heads[1].ti * 1000).toFixed(3), 'ms');
console.log('monte carlo:', mc.length, 'of 300 usable; V1', sV1.m.toFixed(1), '+/-', sV1.sd.toFixed(1), 'm/s; h1', sH1.m.toFixed(2), '+/-', sH1.sd.toFixed(2), 'm; Z2', sZ2.m.toFixed(2), '+/-', sZ2.sd.toFixed(2), 'm');
console.log('monte carlo, automatic breaks:', auto.r.length, 'of 300 usable,', auto.refused, 'refused or impossible; h1', aH1.m.toFixed(2), '+/-', aH1.sd.toFixed(2), 'm; Z2', aZ2.m.toFixed(2), '+/-', aZ2.sd.toFixed(2), 'm');
console.log('monte carlo h1 range', Math.min(...mc.map((r) => r.h1)).toFixed(2), 'to', Math.max(...mc.map((r) => r.h1)).toFixed(2), 'm; Z2 range', Math.min(...mc.map((r) => r.z2)).toFixed(2), 'to', Math.max(...mc.map((r) => r.z2)).toFixed(2), 'm');
console.log('pick-error sweep (ms, usable of 200, sd V1 m/s, sd h1 m, sd Z2 m):');
sweep.forEach((r) => console.log('  ', r.ms, r.n, r.sv.toFixed(1), r.sh.toFixed(2), r.sz.toFixed(2)));
console.log('check-it-yourself picks (offset m, time ms) for Z2 = 10 m:');
console.log('  ' + offsets.map((x, i) => `${x} ${(clean[i] * 1000).toFixed(2)}`).join('; '));
