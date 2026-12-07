// Figures for src/blog/discoveries/europa-clipper-reason-radar-9-60-mhz-ice-depth-resolution.md, made with the maths
// of the GPR viewer (src/lib/sci/gpr.ts: depthOf, epsOf) and the EM spectrum explorer (src/lib/sci/em-spectrum.ts).
// Run: node scripts/blog-figures/europa-clipper-reason-radar-9-60-mhz-ice-depth-resolution.mjs
import fs from 'node:fs';
import { depthOf, epsOf } from '../../src/lib/sci/gpr.ts';
import { photon } from '../../src/lib/sci/em-spectrum.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/europa-clipper-reason-radar-9-60-mhz-ice-depth-resolution.md', import.meta.url);
// From the paper (Blankenship et al. 2024, Space Sci Rev 220, 51, doi:10.1007/s11214-024-01072-3, CC BY 4.0):
// HF 9 MHz (33.3 m wavelength) with 1 MHz bandwidth, VHF 60 MHz (5 m) with 10 MHz bandwidth; vertical resolution in
// ice <=300 m (HF, to 30 km) and <=30 m (VHF, top 3 km); precision <=150 m and <=15 m; clean ice eps = 3.15, brine-
// filled ice eps = 9, ice at pore close-off eps ~2.8; spacecraft altitude 35-1000 km; tides ~30 m with an ocean vs 1 m.
const C = 0.299792458; // m/ns
const speed = (eps) => C / Math.sqrt(eps); // the GPR viewer's epsOf() run backwards
const ICE = [{ k: 'porous ice, ε 2.8', e: 2.8 }, { k: 'clean ice, ε 3.15', e: 3.15 }, { k: 'brine-filled ice, ε 9', e: 9 }];
const v = speed(3.15);
const twoWayUs = (d, vv) => (2 * d) / vv / 1000; // depthOf(t, v) = v t / 2 turned round, in µs
const res = {
  speeds: ICE.map((i) => ({ k: i.k, v: speed(i.e).toFixed(4), epsBack: epsOf(speed(i.e)).toFixed(3) })),
  tUs: [300, 3000, 30000].map((d) => ({ d, t: twoWayUs(d, v).toFixed(2), back: depthOf(twoWayUs(d, v) * 1000, v).toFixed(1) })),
  t30kmBrine: twoWayUs(30000, speed(9)).toFixed(1),
  idealIce: [1, 10].map((B) => ((v * 1000) / (2 * B)).toFixed(2)), vacuumHalf: [1, 10].map((B) => ((C * 1000) / (2 * B)).toFixed(2)), cOverB: [1, 10].map((B) => ((C * 1000) / B).toFixed(1)),
  marginX: (300 / ((v * 1000) / 2)).toFixed(2),
  lam: [9e6, 60e6].map((f) => { const l = 299792458 / f; return { f, vac: l.toFixed(2), ice: (l / Math.sqrt(3.15)).toFixed(2), eV: photon(l).eV.toExponential(2) }; }),
  blind: [7 * 30, 7 * 300], altUs: [(2 * 35000) / C / 1000, (2 * 1e6) / C / 1e6].map((x) => x.toFixed(2)), tideNs: ((2 * 30) / C).toFixed(1), precNs: ((2 * 15) / C).toFixed(1),
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: depth reached against two-way echo time for three kinds of ice, from depthOf().
const ts = Array.from({ length: 121 }, (_, i) => i * 4); // µs
const fig1 = chart({
  title: 'How deep an echo comes from, by the ice it crosses', xLabel: 'Two-way echo time (µs)', yLabel: 'Depth (km)',
  series: ICE.map((i, n) => ({ name: i.k, kind: 'line', x: ts, y: ts.map((t) => depthOf(t * 1000, speed(i.e)) / 1000), colour: ['var(--muted)', 'var(--c-blog)', 'var(--c-tools)'][n] })),
  xDomain: [0, 480], yDomain: [0, 45], yTicks: [0, 10, 20, 30, 40],
  hlines: [{ y: 30, text: 'HF target: 30 km' }, { y: 3, text: 'VHF: 3 km' }],
  desc: `Depth against two-way radar echo time. In clean ice (permittivity 3.15, ${res.speeds[1].v} metres per nanosecond) an echo from 30 km returns after ${res.tUs[2].t} microseconds, from 3 km after ${res.tUs[1].t}. Through brine-filled ice it would take ${res.t30kmBrine} microseconds to 30 km.`,
  height: 270,
});
// Figure 2: the finest layer spacing a pulse of bandwidth B can separate in clean ice, v/(2B), with the paper's requirements.
const Bs = Array.from({ length: 116 }, (_, i) => 0.5 + i * 0.1);
const fig2 = chart({
  title: 'Bandwidth sets the layer spacing the radar can tell apart', xLabel: 'Bandwidth (MHz)', yLabel: 'Vertical resolution in ice (m)',
  series: [
    { name: 'ideal in clean ice, v/2B', kind: 'line', x: Bs, y: Bs.map((B) => (v * 1000) / (2 * B)) },
    { name: 'REASON requirement', kind: 'dots', size: 5, x: [1, 10], y: [300, 30], colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 12], yDomain: [0, 320], yTicks: [0, 100, 200, 300],
  desc: `Ideal vertical resolution in clean ice, wave speed divided by twice the bandwidth: ${res.idealIce[0]} metres at 1 megahertz and ${res.idealIce[1]} metres at 10 megahertz. The radar's requirements are 300 and 30 metres, ${res.marginX} times looser.`,
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'depth', figure(fig1, 'Figure 1. Depth = v × t ÷ 2, the GPR viewer\'s depth axis, for the three ice types the REASON team models (permittivity 2.8, 3.15 and 9). Lines mark the high-frequency (30 km) and very-high-frequency (3 km) sounding depths.'));
  md = inject(md, 'res', figure(fig2, 'Figure 2. The ideal vertical resolution of a radar pulse in clean ice, v ÷ (2 × bandwidth), with the radar\'s two stated requirements as dots: 300 m for the 1 MHz band and 30 m for the 10 MHz band.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
