// Figures for src/blog/discoveries/bedrock-groundwater-share-headwater-stream-mixing.md, made with the maths of the
// End-member mixing model calculator (src/lib/sci/mixing.ts: predict and the scaled least-squares unmix).
// Run: node scripts/blog-figures/bedrock-groundwater-share-headwater-stream-mixing.mjs
import fs from 'node:fs';
import { predict, unmix } from '../../src/lib/sci/mixing.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bedrock-groundwater-share-headwater-stream-mixing.md', import.meta.url);

// Inputs from the paper: von Trapp et al. (2025), Frontiers in Water 7: 1539177, doi:10.3389/frwa.2025.1539177 (CC BY 4.0).
// Table 3: end-member concentrations (mg/L). Table 1: limits of detection and field-duplicate precision (%).
const T = ['Ca', 'Cl', 'Mg', 'Na'];
const EM = [
  [7.94, 1.22, 3.93, 8.47], // bedrock groundwater
  [2.72, 1.30, 1.84, 2.39], // soil water
];
const LOD = { Ca: 0.102, Cl: 0.100, Mg: 0.102, Na: 0.51 };
const FIELD = { Ca: 3.20, Cl: 1.86, Mg: 3.90, Na: 3.30 }; // per cent
const FBED = 0.38; // the paper's average bedrock groundwater share at the outlet

const model = { tracers: T.map((n) => ({ name: n, delta: false })), names: ['Bedrock groundwater', 'Soil water'], em: EM };
const sep = T.map((_, j) => EM[0][j] - EM[1][j]);
const stream = predict(model, [FBED, 1 - FBED]);
const back = unmix(model, stream);

// Figure 1: signal in units of the tracer's own detection limit, along the mixing line.
const FF = Array.from({ length: 101 }, (_, i) => i / 100);
const fig1 = chart({
  title: 'How much signal each ion has along the mixing line',
  xLabel: 'Bedrock groundwater fraction of the stream',
  yLabel: 'Change from soil water (detection limits)',
  series: T.map((t, j) => ({
    name: t,
    kind: 'line',
    x: FF,
    y: FF.map((f) => +(Math.abs(predict(model, [f, 1 - f])[j] - EM[1][j]) / LOD[t]).toFixed(3)),
  })),
  xDomain: [0, 1], yDomain: [0, 55],
  hlines: [{ y: 1, text: 'one detection limit' }],
  vlines: [{ x: FBED, text: "the paper's 38 %" }],
  desc: 'Calcium climbs to 51 detection limits across the full mixing line, magnesium to 20 and sodium to 12, while chloride never reaches one detection limit.',
  height: 290,
});

// Figure 2: recovered bedrock fraction when ONE tracer is nudged by a relative error.
const PCT = Array.from({ length: 101 }, (_, i) => -5 + i / 10);
const perturbed = (j, pct) => { const y = stream.slice(); y[j] = stream[j] * (1 + pct / 100); return unmix(model, y); };
const fig2 = chart({
  title: 'One wrong ion: what it does to the answer',
  xLabel: 'Relative error put on that ion alone (%)',
  yLabel: 'Bedrock fraction the tool returns (%)',
  series: T.map((t, j) => ({ name: t, kind: 'line', x: PCT, y: PCT.map((p) => +(100 * perturbed(j, p).f[0]).toFixed(2)) })),
  xDomain: [-5, 5], yDomain: [0, 80],
  hlines: [{ y: 100 * FBED, text: 'the true 38 %' }],
  desc: 'A five per cent error on calcium, magnesium or sodium moves the bedrock fraction by at most two points; the same error on chloride moves it by twenty.',
  height: 290,
});

// Numbers quoted in the article.
const single = T.map((t, j) => (stream[j] * FIELD[t] / 100) / Math.abs(sep[j]));
const infoSum = single.reduce((s, v) => s + 1 / v ** 2, 0);
const combined = 1 / Math.sqrt(infoSum);
const noCl = (() => {
  const m3 = { tracers: ['Ca', 'Mg', 'Na'].map((n) => ({ name: n, delta: false })), names: model.names, em: EM.map((e) => [e[0], e[2], e[3]]) };
  const s3 = ['Ca', 'Mg', 'Na'].map((t) => stream[T.indexOf(t)]);
  const sg = ['Ca', 'Mg', 'Na'].map((t) => (s3[['Ca', 'Mg', 'Na'].indexOf(t)] * FIELD[t] / 100) / Math.abs(EM[0][T.indexOf(t)] - EM[1][T.indexOf(t)]));
  return { f: unmix(m3, s3).f[0], sigma: 1 / Math.sqrt(sg.reduce((s, v) => s + 1 / v ** 2, 0)) };
})();
console.log(JSON.stringify({
  separations: sep.map((v) => +v.toFixed(3)),
  sepOverLod: T.map((t, j) => +(Math.abs(sep[j]) / LOD[t]).toFixed(1)),
  streamAt38: stream.map((v) => +v.toFixed(3)),
  roundTrip: { f: back.f.map((v) => +v.toFixed(6)), rms: back.rms },
  nudged: T.map((t, j) => { const r = perturbed(j, FIELD[t]); return { t, f: +(100 * r.f[0]).toFixed(1), shift: +(100 * (r.f[0] - FBED)).toFixed(1), rms: +r.rms.toFixed(4) }; }),
  singleTracerSigmaPoints: single.map((v) => +(100 * v).toFixed(1)),
  informationSharePc: single.map((v) => +(100 * (1 / v ** 2) / infoSum).toFixed(2)),
  combinedSigmaPoints: +(100 * combined).toFixed(2),
  withoutChloride: { f: +(100 * noCl.f).toFixed(1), sigmaPoints: +(100 * noCl.sigma).toFixed(2) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'signal', figure(fig1, 'Figure 1. The change in each ion between pure soil water and pure bedrock groundwater, divided by that ion\'s own detection limit from the paper\'s Table 1. Calcium ends at 51, magnesium at 20 and sodium at 12; chloride never reaches 1, so it cannot tell 0 % from 100 %. Computed from the paper\'s Table 3 with the mixing calculator\'s predict function.'));
  md = inject(md, 'leverage', figure(fig2, 'Figure 2. The bedrock groundwater fraction the four-tracer inversion returns when one ion is given a relative error and the other three are left correct, starting from a synthetic stream sample at 38 %. Chloride\'s line is about ten times steeper than the others.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
