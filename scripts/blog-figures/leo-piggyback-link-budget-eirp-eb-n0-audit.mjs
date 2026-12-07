// Figures for src/blog/discoveries/leo-piggyback-link-budget-eirp-eb-n0-audit.md, made with the maths of the
// Link budget calculator (src/lib/sci/linkbudget.ts: free-space loss, dish gain, slant range, the C/N0 and Eb/N0
// chain and the margin).
// Run: node scripts/blog-figures/leo-piggyback-link-budget-eirp-eb-n0-audit.mjs
import fs from 'node:fs';
import { budget, slantRange, dishGain, beamwidth, fspl, K_DB } from '../../src/lib/sci/linkbudget.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/leo-piggyback-link-budget-eirp-eb-n0-audit.md', import.meta.url);

export const F = 27000e6;        // 27,000 MHz, from the paper
export const ALT = 600;          // km, from the paper
export const EL = 10;            // degrees, the ground station's minimum elevation, from the paper
// The paper prints G/T, not a gain and a temperature. Any pair with the same G/T gives the same C/N0, so we split
// it OUR way: a round 100 K system temperature, which puts the receive gain at G/T + 20 dB.
export const TSYS = 100;
export const LINKS = [
  { name: 'Satellite to ground station', km: 1932.4, ptW: 2, lt: 4, los: 4.6, gt: 36.5, rate: 2250e6, eirp: 33.3, ebn0: 16.0, req: 14.0, margin: 3.0 },
  { name: 'ISL scenario-1', km: 3600, ptW: 4, lt: 5.7, los: 1, gt: 23, rate: 500e6, eirp: 37.3, ebn0: 8.7, req: 10.8, margin: 1.4 },
  { name: 'ISL scenario-2', km: 1803.9, ptW: 4, lt: 5.7, los: 1, gt: 23, rate: 2250e6, eirp: 37.3, ebn0: 8.2, req: 10.8, margin: 0.9 },
];
export const CODING = 6, IMPL = 2.5;

// The transmit gain each printed EIRP implies, from EIRP = 10 log10(P) + Gt - Lt.
export const impliedGt = (L) => L.eirp - 10 * Math.log10(L.ptW) + L.lt;
// The whole chain rebuilt with the tool, using the printed EIRP (through its implied transmit gain).
export const rebuild = (L) => budget({
  f: F, d: L.km * 1000, ptW: L.ptW, gt: impliedGt(L), lt: L.lt, gr: L.gt + 10 * Math.log10(TSYS), lr: 0, tsys: TSYS,
  latm: L.los, lpol: 0, lpoint: 0, rate: L.rate, req: L.req - CODING, impl: IMPL,
});

if (process.env.DUMP) {
  console.log('slant range for 600 km at 10 deg:', (slantRange(ALT, EL) / 1000).toFixed(2), 'km (mean radius) /',
    (slantRange(ALT, EL, 6378.137) / 1000).toFixed(2), 'km (equatorial); the paper prints 1932.4');
  for (const L of LINKS) {
    const b = rebuild(L);
    console.log(L.name.padEnd(28), 'path', b.path.toFixed(2), '(printed', fspl(L.km * 1000, F).toFixed(2) + ')',
      '| implied Gt', impliedGt(L).toFixed(2), 'dBi | EIRP', b.eirp.toFixed(2), '(printed', L.eirp + ')',
      '| C/N0', b.cn0.toFixed(2), '| Eb/N0', b.ebn0.toFixed(2), '(printed', L.ebn0 + ')',
      '| margin', b.margin.toFixed(2), '(printed', L.margin + ')');
  }
  console.log('printed ground Eb/N0 minus rebuilt:', (LINKS[0].ebn0 - rebuild(LINKS[0]).ebn0).toFixed(2), 'dB; the printed implementation margin is', IMPL, 'dB');
  console.log('gain of the printed 0.035 m dish at 27 GHz:', dishGain(0.035, F, 0.55).toFixed(2), 'dBi; the most any 0.035 m aperture can give:', dishGain(0.035, F, 1).toFixed(2), 'dBi');
  console.log('a 0.30 m dish at 55 % efficiency:', dishGain(0.3, F, 0.55).toFixed(2), 'dBi, beam', beamwidth(0.3, F).toFixed(2), 'deg');
}

// ---- Figure 1: margin across a pass, for all three links -----------------------------------------------------
const els = [];
for (let e = 5; e <= 90; e += 0.5) els.push(e);
const ground = rebuild(LINKS[0]);
const fig1 = chart({
  title: 'What the ground link does across a pass',
  xLabel: 'Elevation above the horizon (°)', yLabel: 'Link margin (dB)',
  series: [
    { name: '2250 Mbit/s', kind: 'line', x: els, y: els.map((e) => +(ground.margin + ground.path - fspl(slantRange(ALT, e), F)).toFixed(2)) },
    { name: '1125 Mbit/s (half the rate)', kind: 'line', x: els, y: els.map((e) => +(ground.margin + 10 * Math.log10(2) + ground.path - fspl(slantRange(ALT, e), F)).toFixed(2)) },
  ],
  xDomain: [5, 90], yDomain: [0, 14],
  hlines: [{ y: 3, text: '3 dB, a usual minimum' }],
  vlines: [{ x: EL, text: 'the paper’s 10° minimum' }],
  desc: 'Link margin against elevation for the satellite-to-ground link, rebuilt from the paper’s printed EIRP, losses, G/T and data rate. At the 10 degree minimum elevation the margin is 2.98 dB; at the zenith it is 6.9 dB.',
  height: 285,
});

// ---- Figure 2: dish gain against diameter at 27 GHz ----------------------------------------------------------
const ds = [];
for (let k = 0; k <= 120; k++) ds.push(+(0.02 + (0.48 * k) / 120).toFixed(4));
const fig2 = chart({
  title: 'A 36 dBi antenna at 27 GHz cannot be 35 mm across',
  xLabel: 'Aperture diameter (m)', yLabel: 'Gain (dBi)',
  series: [
    { name: '55 % aperture efficiency', kind: 'line', x: ds, y: ds.map((d) => +dishGain(d, F, 0.55).toFixed(2)) },
    { name: 'The most any aperture can give', kind: 'line', x: ds, y: ds.map((d) => +dishGain(d, F, 1).toFixed(2)), dash: '5 4' },
    { name: 'The printed pair', kind: 'dots', x: [0.035], y: [36], size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [0.02, 0.5], yDomain: [10, 42],
  hlines: [{ y: 36, text: 'the printed 36 dBi' }],
  vlines: [{ x: 0.035, text: 'printed 0.035 m' }, { x: 0.3, text: '0.30 m gives 36.0 dBi', dy: 16 }],
  desc: 'Gain against aperture diameter at 27 GHz. The printed pair, 0.035 m and 36 dBi, sits far above even the perfectly efficient ceiling; 0.30 m at 55 per cent efficiency gives 36.0 dBi.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pass', figure(fig1, `The ground link rebuilt with the tool, across a whole pass. At the paper's 10° minimum elevation the margin is 2.98 dB, matching the printed 3 dB; by the zenith the same link has 6.9 dB, so halving the rate near the horizon would buy a comfortable pass.`));
md = inject(md, 'gain', figure(fig2, `Gain against aperture diameter at 27 GHz, with the paper's printed diameter and gain marked. Even a perfectly efficient 35 mm aperture tops out at 19.9 dBi; the printed 36 dBi needs about 0.30 m.`));
fs.writeFileSync(ART, md);
console.log('charts written');
