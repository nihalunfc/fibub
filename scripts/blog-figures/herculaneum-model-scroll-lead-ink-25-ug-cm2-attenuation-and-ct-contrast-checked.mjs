// Figures and numbers for src/blog/discoveries/herculaneum-model-scroll-lead-ink-25-ug-cm2-attenuation-and-ct-contrast-checked.md,
// made with the maths of the CT reconstruction tool (src/lib/sci/tomography.ts: forward, fbp, addNoise, makeAngles),
// the Gamma shielding calculator (src/lib/sci/phgamma.ts: massAtten, parts, fromFormula) and the Molar mass
// calculator (src/lib/sci/chem.ts: parseFormula, composition). Run:
//   node scripts/blog-figures/herculaneum-model-scroll-lead-ink-25-ug-cm2-attenuation-and-ct-contrast-checked.mjs
import fs from 'node:fs';
import { forward, fbp, addNoise, makeAngles, detectorSize } from '../../src/lib/sci/tomography.ts';
import { massAtten, parts, fromFormula } from '../../src/lib/sci/phgamma.ts';
import { parseFormula, composition } from '../../src/lib/sci/chem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/herculaneum-model-scroll-lead-ink-25-ug-cm2-attenuation-and-ct-contrast-checked.md', import.meta.url);

// From the paper: Seiler, LaManna, McOsker, Kreimer, Daugherty, Dopke (2026), PLOS ONE 21(9) e0353485,
// doi:10.1371/journal.pone.0353485 (CC0). Lead nitrate, 1 g holds 0.625 g Pb; stock 360 mg salt per mL ink;
// target 100 ug Pb per 2 uL ink (50 g/L); ink laid at about 2 uL/cm2 (0.4-0.5 mL over 225 cm2); test fragments
// 200, 100, 50, 20 ug/cm2 (XRF) and 200 down to 25 ug/cm2 (CT); Herculaneum fragments 84 +- 5 and 16 +- 5 ug/cm2
// (Brun et al., cited); CT tube 30 kV, 18 um pixels, 1001 projections over 360 degrees; model scroll ~110 mm long, 40 mm across.
// Reference data: NIST X-ray mass attenuation coefficients (Hubbell and Seltzer, NIST SRD 126), lead and graphite.
// Our assumptions, not the paper's: one carbonised papyrus sheet = 5 mg/cm2 of carbon (0.1 mm at 0.5 g/cm3);
// lead-free carbon ink = 50 ug/cm2 of carbon; an effective beam energy of 20 keV for a 30 kV tube.
const NIST = { Pb: { 10: 130.6, 15: 111.6, 20: 86.36, 30: 30.32, 40: 14.36 }, C: { 10: 2.373, 15: 0.8071, 20: 0.442, 30: 0.2562, 40: 0.2076 } };
const SHEET = 5e-3, CINK = 50e-6; // g/cm2
const R = {};
// Lead share of lead nitrate (Molar mass calculator).
const comp = composition(parseFormula('Pb(NO3)2'));
R.pbShare = comp.find((c) => c.symbol === 'Pb').percent / 100;
R.stockPbGL = 360 * R.pbShare; // mg Pb per mL = g/L
R.targetGL = 100e-6 / 2e-3 * 1000 / 1000; // 100 ug per 2 uL -> g/L
R.targetGL = (100e-6 / 2e-6) * 1e-3 * 1e3; // ug/uL = g/L
R.coverage = [0.4e3 / 225, 0.5e3 / 225]; // uL/cm2
R.areal = R.coverage.map((c) => c * 50); // ug/cm2 at 50 g/L (= 50 ug/uL)
// Tool's own lead and carbon mu/rho against NIST.
R.tool = [10, 15, 20, 30].map((E) => ({ E, pb: massAtten('lead', E / 1000), pbNist: NIST.Pb[E], c: parts(fromFormula([[6, 1]]), E / 1000).total, cNist: NIST.C[E] }));
// Attenuation of a lead layer and of one sheet, NIST values.
const att = (ug, E) => 1 - Math.exp(-ug * 1e-6 * NIST.Pb[E]);
R.pbAtt20 = [200, 100, 84, 50, 25, 16].map((u) => ({ u, pct: 100 * att(u, 20), ratio: (u * 1e-6 * NIST.Pb[20]) / (SHEET * NIST.C[20]) }));
R.sheetAtt20 = 100 * (1 - Math.exp(-SHEET * NIST.C[20]));
R.cinkRatio20 = (CINK * NIST.C[20]) / (SHEET * NIST.C[20]);
R.pbEqCarbon = (25e-6 * NIST.Pb[20]) / NIST.C[20] * 1e3; // mg/cm2 of carbon that 25 ug Pb equals
R.ratioPbC = Object.fromEntries([10, 15, 20, 30, 40].map((E) => [E, NIST.Pb[E] / NIST.C[E]]));

// Figure 1: lead layer as a multiple of one carbonised sheet, against lead loading, at 15, 20 and 30 keV.
const us = []; for (let u = 0; u <= 220; u += 2) us.push(u);
const f1 = figure(chart({
  title: 'A lead-ink line compared with one carbonised sheet', xLabel: 'Lead in the ink (µg/cm²)', yLabel: 'Lead attenuation ÷ one sheet',
  series: [15, 20, 30].map((E, i) => ({ name: `${E} keV`, colour: ['var(--c-tools)', 'var(--c-blog)', 'var(--muted)'][i], dash: i === 1 ? undefined : '6 4', x: us, y: us.map((u) => (u * 1e-6 * NIST.Pb[E]) / (SHEET * NIST.C[E])) })),
  hlines: [{ y: 1, text: 'as dark as a whole sheet' }], vlines: [{ x: 25, text: 'lowest tested, 25' }, { x: 84, text: 'Herculaneum 84' }],
  xDomain: [0, 220], yDomain: [0, 9],
  desc: `At 20 keV, 25 µg/cm² of lead absorbs ${R.pbAtt20[4].ratio.toFixed(2)} times as much as one assumed 5 mg/cm² carbon sheet.`,
}), `Figure 1. How strongly a lead-bearing ink line absorbs X-rays compared with one carbonised papyrus sheet (our assumption: 5 mg/cm² of carbon), from NIST mass attenuation coefficients for lead and graphite. At 20 keV the paper's lowest CT level, 25 µg/cm², already matches a whole sheet (${R.pbAtt20[4].ratio.toFixed(2)} ×), and the 84 µg/cm² measured in one real Herculaneum fragment is ${R.pbAtt20[2].ratio.toFixed(1)} sheets' worth. A lead-free carbon ink of 50 µg/cm² would add only ${(100 * R.cinkRatio20).toFixed(0)} % of a sheet at any energy.`);

// CT simulation: a scaled scroll cross-section, a 10-turn Archimedean spiral of sheets with five ink patches.
const n = 256, c0 = (n - 1) / 2, r0 = 18, pitch = 10, turns = 10, thick = 2;
const inks = [ // turn index, start angle (deg), lead ug/cm2 (0 = carbon-only control)
  { k: 2, a0: 20, u: 200 }, { k: 4, a0: 110, u: 100 }, { k: 6, a0: 200, u: 50 }, { k: 8, a0: 290, u: 25 }, { k: 5, a0: 330, u: 0 },
];
const sheetPix = 1 / thick; // one sheet's attenuation spread over `thick` pixels (sheet = 1 unit)
const inkPix = (u) => (u > 0 ? (u * 1e-6 * NIST.Pb[20]) / (SHEET * NIST.C[20]) : R.cinkRatio20); // one ink pixel thick
function where(x, y) {
  const r = Math.hypot(x, y); let th = Math.atan2(y, x); if (th < 0) th += 2 * Math.PI;
  const s = r - r0 - (pitch * th) / (2 * Math.PI); if (s < 0) return null;
  const k = Math.floor(s / pitch), t = s - k * pitch; if (k >= turns) return null;
  return { k, t, deg: (th * 180) / Math.PI };
}
function phantom(withInk) {
  const img = new Float32Array(n * n), S = 3;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let v = 0;
    for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
      const w = where(i - c0 + (a + 0.5) / S - 0.5, c0 - j + (b + 0.5) / S - 0.5); if (!w) continue;
      if (w.t < thick) v += sheetPix;
      else if (withInk && w.t < thick + 1) for (const e of inks) if (w.k === e.k && w.deg >= e.a0 && w.deg < e.a0 + 40) v += inkPix(e.u);
    }
    img[j * n + i] = v / (S * S);
  }
  return img;
}
const truth = phantom(true), nd = detectorSize(n);
// Contrast of each ink patch: mean reconstructed value on the ink layer minus the same layer outside the patch, over the noise.
function measure(rec) {
  const out = [];
  for (const e of inks) {
    const on = [], off = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const w = where(i - c0, c0 - j); if (!w || w.k !== e.k || w.t < thick + 0.2 || w.t > thick + 0.8) continue;
      if (w.deg >= e.a0 + 5 && w.deg < e.a0 + 35) on.push(rec[j * n + i]);
      else if ((w.deg >= e.a0 + 60 && w.deg < e.a0 + 100) || (w.deg <= e.a0 - 20 && w.deg > e.a0 - 60)) off.push(rec[j * n + i]);
    }
    const m = (a) => a.reduce((s, v) => s + v, 0) / a.length, sd = (a) => { const q = m(a); return Math.sqrt(a.reduce((s, v) => s + (v - q) ** 2, 0) / (a.length - 1)); };
    out.push({ u: e.u, cnr: (m(on) - m(off)) / sd(off), excess: m(on) - m(off) });
  }
  return out;
}
R.ct = {};
for (const [views, I0] of [[1001, 1e4], [1001, 300], [1001, 30], [60, 1e4]]) {
  const ang = makeAngles(views, 180); // parallel beam: 180 degrees holds the same rays as 360
  const sino = addNoise(forward(truth, n, ang, nd), I0, 7), rec = fbp(sino, n, ang, nd, 'shepp-logan');
  R.ct[`${views}/${I0}`] = measure(rec);
}
// Figure 2: contrast-to-noise of each patch.
const labels = inks.map((e) => (e.u ? `${e.u}` : 'C only'));
const order = [4, 3, 2, 1, 0];
const f2 = figure(chart({
  title: 'Simulated CT: can each ink patch be told from the bare sheet?', xLabel: 'Lead in the ink (µg/cm²; left: lead-free carbon ink)', yLabel: 'Contrast-to-noise ratio',
  series: [['1001/10000', '1001 views, 10 000 photons', 'var(--c-blog)', undefined], ['1001/30', '1001 views, 30 photons', 'var(--c-tools)', undefined], ['60/10000', '60 views, 10 000 photons', 'var(--muted)', '6 4']].map(([key, name, colour, dash]) => ({ name, colour, dash, kind: 'line', x: order.map((_, i) => i), y: order.map((k) => R.ct[key][k].cnr) })),
  hlines: [{ y: 3, text: 'CNR 3' }],
  xDomain: [-0.3, 4.3], yDomain: [-2, Math.ceil(Math.max(...order.map((k) => R.ct['1001/10000'][k].cnr)) / 5) * 5], xTicks: [0, 1, 2, 3, 4], xFmt: (v) => labels[order[Math.round(v)]],
  desc: `Lead patches of 25 to 200 µg/cm² reach contrast-to-noise ${R.ct['1001/10000'][3].cnr.toFixed(1)} to ${R.ct['1001/10000'][0].cnr.toFixed(1)} with 1001 views; carbon-only ink ${R.ct['1001/10000'][4].cnr.toFixed(1)}.`,
}), `Figure 2. A scaled cross-section of a rolled scroll (ten turns of sheet, two pixels thick) with four lead-ink patches and one lead-free carbon patch, projected and rebuilt with the CT reconstruction tool's maths (filtered back projection, Shepp-Logan filter) at an assumed 20 keV. With the paper's 1001 views and 10 000 photons per ray, the 25 µg/cm² patch stands ${R.ct['1001/10000'][3].cnr.toFixed(1)} noise widths above the bare sheet and the carbon-only patch ${R.ct['1001/10000'][4].cnr.toFixed(1)}: lead is seen, carbon ink is not, as in the paper. This is a simulation of the idea, not of the NIST scan.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'atten', f1); md = inject(md, 'ct', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
