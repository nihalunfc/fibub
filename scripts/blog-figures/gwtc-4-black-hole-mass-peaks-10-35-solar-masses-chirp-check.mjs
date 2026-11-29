// Figures for src/blog/discoveries/gwtc-4-black-hole-mass-peaks-10-35-solar-masses-chirp-check.md, made with the maths of the
// Gravitational-wave chirp tool (src/lib/sci/phgw.ts) and the Cosmology calculator (src/lib/sci/cosmo.ts).
// Run: node scripts/blog-figures/gwtc-4-black-hole-mass-peaks-10-35-solar-masses-chirp-check.mjs
import fs from 'node:fs';
import * as W from '../../src/lib/sci/phgw.ts';
import { cosmology, omegaR, presets } from '../../src/lib/sci/cosmo.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gwtc-4-black-hole-mass-peaks-10-35-solar-masses-chirp-check.md', import.meta.url);

// From the abstract (LIGO-Virgo-KAGRA 2026, ApJL 1005, L51, doi:10.3847/2041-8213/ae771e, CC BY 4.0): 158 events;
// primary black hole masses with overdensities at 10 and 35 solar masses; mass ratio peaking at q = 0.7;
// local BBH merger rate 13 to 26 Gpc^-3 yr^-1 (90 %).
const Q = 0.7, F0 = 20, D = 1000, RATE = [13, 26];
const systems = [[10, 10 * Q], [35, 35 * Q], [10, 10], [35, 35]];
const info = (m1, m2) => { const Mc = W.chirpMass(m1, m2), fi = W.fIsco(m1 + m2); return { m1, m2: +m2.toFixed(2), Mc: +Mc.toFixed(3), fIsco: +fi.toFixed(1), T_s: +(W.tau(F0, Mc) - W.tau(fi, Mc)).toFixed(3), cycles: +W.cycles(F0, fi, Mc).toFixed(1), h20: +W.strain(F0, Mc, D).toExponential(3), fdot20: +W.fdot(F0, Mc).toFixed(2) }; };
const rows = systems.map(([a, b]) => info(a, b));
const lo = rows[0], hi = rows[1];
// Our rough reach estimate: for the inspiral, signal-to-noise scales as Mc^(5/6)/d, so reach ~ Mc^(5/6), volume ~ Mc^(5/2).
const reach = (hi.Mc / lo.Mc) ** (5 / 6), vol = (hi.Mc / lo.Mc) ** 2.5;
const p = presets.planck18, Or = omegaR(p.H0), c = (z) => cosmology({ H0: p.H0, Om: p.Om, Or, OL: 1 - p.Om - Or }, z);
const counts = Object.fromEntries([0.1, 0.2].map((z) => { const v = c(z).vcGpc3; return [z, { vcGpc3: +v.toFixed(3), perYear: RATE.map((r) => Math.round(r * v)) }]; }));
console.log(JSON.stringify({ rows, reach: +reach.toFixed(2), vol: +vol.toFixed(1), counts, ratioCycles: +(lo.cycles / hi.cycles).toFixed(1), ratioT: +(lo.T_s / hi.T_s).toFixed(1), ratioH: +(hi.h20 / lo.h20).toFixed(2) }, null, 1));

// Figure 1: frequency against time to the end of inspiral for the two peak binaries.
const track = (r) => { const fi = r.fIsco, n = 160; const fs = Array.from({ length: n + 1 }, (_, i) => F0 * (fi / F0) ** (i / n)); return { x: fs.map((f) => -(W.tau(f, r.Mc) - W.tau(fi, r.Mc))), y: fs }; };
const t1 = track(lo), t2 = track(hi);
const fig1 = chart({
  title: 'Chirps of the two peak binaries from 20 Hz', xLabel: 'Time before the end of inspiral (s)', yLabel: 'GW frequency (Hz)',
  series: [
    { name: `10 + 7 M☉ (${lo.cycles.toFixed(0)} cycles)`, kind: 'line', x: t1.x, y: t1.y },
    { name: `35 + 24.5 M☉ (${hi.cycles.toFixed(0)} cycles)`, kind: 'line', dash: '5 4', x: t2.x, y: t2.y },
  ],
  xDomain: [-8.5, 0], yDomain: [0, 280], yTicks: [0, 50, 100, 150, 200, 250],
  desc: 'Gravitational-wave frequency against time for two binaries from 20 hertz. The 10 plus 7 solar-mass binary sweeps for 8.1 seconds up to 259 hertz; the 35 plus 24.5 solar-mass binary lasts under one second and ends at 74 hertz.',
  height: 280,
});

// Figure 2: how the rough reach grows with primary mass at q = 0.7, relative to a 10 + 7 binary.
const ms = Array.from({ length: 91 }, (_, i) => 5 + i * 0.5);
const fig2 = chart({
  title: 'How far each binary can be heard, relative to 10 + 7', xLabel: 'Primary black hole mass (M☉), mass ratio 0.7', yLabel: 'Relative reach',
  series: [{ name: 'reach ∝ chirp mass^(5/6), inspiral only', kind: 'line', x: ms, y: ms.map((m) => (W.chirpMass(m, m * Q) / lo.Mc) ** (5 / 6)) }],
  xDomain: [5, 50], yDomain: [0, 4], yTicks: [0, 1, 2, 3, 4],
  vlines: [{ x: 10, text: '10 M☉ peak' }, { x: 35, text: '35 M☉ peak' }], hlines: [{ y: reach, text: `${reach.toFixed(2)}× farther` }],
  desc: 'Relative distance to which an inspiral can be heard, against primary mass from 5 to 50 solar masses at mass ratio 0.7. A 35 solar-mass primary is heard about 2.8 times farther than a 10 solar-mass one, so in about 23 times the volume.',
  height: 280,
});

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'chirps', figure(fig1, `Figure 1. From the Gravitational-wave chirp tool's maths: a binary at the 10 M☉ peak spends ${lo.T_s.toFixed(1)} s and ${lo.cycles.toFixed(0)} cycles above 20 Hz, one at the 35 M☉ peak under 1 s and ${hi.cycles.toFixed(0)} cycles.`));
  md = inject(md, 'reach', figure(fig2, `Figure 2. Our rough inspiral-only estimate: louder heavy binaries are heard ${reach.toFixed(1)} times farther, in about ${vol.toFixed(0)} times the volume, so a peak at 10 M☉ in a detected sample means such binaries are far more common in nature.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
