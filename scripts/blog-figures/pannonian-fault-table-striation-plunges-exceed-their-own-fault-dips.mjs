// Figures for src/blog/discoveries/pannonian-fault-table-striation-plunges-exceed-their-own-fault-dips.md,
// made with the maths of the Paleostress inversion tool (src/lib/sci/paleostress.ts: parseFaults, slipFromStriae,
// slipFromRake, michael, stressOf, misfits, ptAxes, bootstrap, regime).
// Run: node scripts/blog-figures/pannonian-fault-table-striation-plunges-exceed-their-own-fault-dips.mjs
import fs from 'node:fs';
import * as P from '../../src/lib/sci/paleostress.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pannonian-fault-table-striation-plunges-exceed-their-own-fault-dips.md', import.meta.url);
const R = Math.PI / 180;

// Inputs: Table 2 of Kosovic I, Matos B, Pavicic I, Pola M, Mileusnic M, Pavic M, Borovic S (2024),
// Frontiers in Earth Science 12: 1401935, doi:10.3389/feart.2024.1401935 (CC BY 4.0).
// Dip-slip subsets: [label, dip direction, dip, pitch, sense, striation trend, striation plunge, number of faults]
const DS = [
  ['RF1/a', 69, 35, 61, 'R', 142, 54, 4], ['RF1/b', 321, 74, 72, 'R', 302, 64, 5],
  ['RF2/a', 87, 67, 64, 'R', 63, 52, 6], ['RF2/b', 206, 44, 62, 'R', 205, 48, 2],
  ['NF1/a', 337, 46, 71, 'N', 250, 55, 9], ['NF1/b', 146, 43, 77, 'N', 159, 61, 6],
  ['NF2/a', 17, 64, 69, 'N', 229, 62, 6], ['NF2/b', 179, 28, 50, 'N', 208, 32, 2],
  ['NF3/a', 281, 47, 66, 'N', 338, 61, 5], ['NF3/b', 121, 44, 72, 'N', 108, 61, 3],
];
// Strike-slip subsets, whose planes are given by a strike pair with no dip: [label, strikes, pitch, trend, plunge, n]
const SS = [
  ['SSF 1/a1', [34, 214], 15, 217, 22, 7], ['SSF 1/a2', [124, 304], 6, 160, 5, 4],
  ['SSF 1/b1', [67, 246], 13, 65, 11, 2], ['SSF 1/b2', [157, 337], 34, 156, 33, 4],
  ['SSF 1/c1', [11, 291], 17, 80, 17, 3], ['SSF 1/c2', [21, 201], 18, 200, 15, 4],
  ['SSF 2/a1', [19, 199], 12, 174, 10, 4], ['SSF 2/a2', [101, 281], 35, 273, 34, 3],
  ['SSF 2/b1', [24, 204], 31, 242, 30, 3], ['SSF 2/b2', [124, 304], 42, 37, 45, 3],
  ['SSF 2/c1', [20, 200], 41, 285, 41, 4], ['SSF 2/c2', [116, 296], 3, 104, 3, 2],
];
// Printed P and T axes, for the five subsets that carry them: [index in DS, P trend, P plunge, T trend, T plunge]
const PT = [[0, 318, 11, 153, 7], [2, 65, 17, 317, 63], [4, 206, 86, 328, 1], [6, 204, 64, 11, 15], [8, 11, 86, 280, 1]];

const impliedPlunge = (dip, pitch) => Math.asin(Math.sin(dip * R) * Math.sin(pitch * R)) / R;
const axisAngle = (a, b) => {
  const v = (t) => [Math.cos(t.plunge * R) * Math.cos(t.trend * R), Math.cos(t.plunge * R) * Math.sin(t.trend * R), Math.sin(t.plunge * R)];
  const u = v(a), w = v(b);
  return Math.acos(Math.min(1, Math.abs(u[0] * w[0] + u[1] * w[1] + u[2] * w[2]))) / R;
};

// 1. The strike-slip control: a vertical plane makes the plunge equal the pitch.
const ssRows = SS.map(([lab, st, pitch, tr, pl]) => ({
  lab, pitch, pl, diff: pl - pitch,
  strikeOff: Math.min(...st.map((s) => Math.abs(((tr - s + 540) % 360) - 180))),
}));
const ssMean = ssRows.reduce((s, r) => s + Math.abs(r.diff), 0) / ssRows.length;

// 2. The dip-slip rows: implied plunge, and whether the plunge exceeds the plane's own dip.
const dsRows = DS.map(([lab, dd, dip, pitch, sense, tr, pl, n]) => ({
  lab, dd, dip, pitch, sense, tr, pl, n,
  imp: impliedPlunge(dip, pitch), over: pl > dip,
}));

// 3. The tool reads the paper's own columns: dip direction, dip, striation trend, striation plunge, sense.
const text = DS.map((r) => `${r[1]} ${r[2]} ${r[5]} ${r[6]} ${r[4]}`).join('\n');
const strict = P.parseFaults(text, 'striae', true);              // default 20° limit: rows off the plane are refused
const loose = P.parseFaults(text, 'striae', true, 90);           // accept everything, projecting onto the plane
const offPlane = loose.faults.map((f) => f.offPlane);

// 4. Inversions. Route A: the tool projects each printed striation onto its own plane.
const inv = (faults) => {
  const t = P.michael(faults);
  if (!t) return null;
  const s = P.stressOf(t), m = P.misfits(t, faults), bs = P.bootstrap(faults, s, 1000, 1);
  const f3 = (a) => `${Math.round(a.trend)}/${Math.round(a.plunge)}`;
  return { s, m, bs, axes: s.axes.map(f3), phi: s.phi, mean: m.reduce((a, b) => a + b, 0) / m.length, max: Math.max(...m), regime: P.regime(s) };
};
const A = { rev: inv(loose.faults.slice(0, 4)), nor: inv(loose.faults.slice(4)), all: inv(loose.faults) };

// Route B: rebuild each fault from the dip direction, dip, pitch and sense alone, ignoring the striation columns.
const build = (dd, dip, pitch, sense, prefTrend) => {
  const plane = { strike: ((dd - 90) % 360 + 360) % 360, dip };
  let best = null;
  for (const rake of sense === 'R' ? [pitch, 180 - pitch] : [-pitch, pitch - 180]) {
    const s = P.slipFromRake(plane, rake);
    let tr = (Math.atan2(s[1], s[0]) / R + 360) % 360;
    if (s[2] < 0) tr = (tr + 180) % 360;
    const d = Math.abs(((tr - prefTrend + 540) % 360) - 180);
    if (!best || d < best.d) best = { rake, s, tr, pl: Math.asin(Math.abs(s[2])) / R, d, plane };
  }
  return best;
};
const built = DS.map((r) => build(r[1], r[2], r[3], r[4], r[5]));
const bFaults = built.map((b) => ({ n: P.normalUp(b.plane), s: b.s }));
const B = { rev: inv(bFaults.slice(0, 4)), nor: inv(bFaults.slice(4)), all: inv(bFaults) };

// 5. The tool's P and T axes against the printed ones, and whether the printed pair is a right angle.
const ptRows = PT.map(([i, Pt, Pp, Tt, Tp]) => {
  const q = P.ptAxes(loose.faults[i]);
  return {
    lab: DS[i][0], printedAngle: axisAngle({ trend: Pt, plunge: Pp }, { trend: Tt, plunge: Tp }),
    offP: axisAngle(q.P, { trend: Pt, plunge: Pp }), offT: axisAngle(q.T, { trend: Tt, plunge: Tp }),
    toolP: `${Math.round(q.P.trend)}/${Math.round(q.P.plunge)}`, toolT: `${Math.round(q.T.trend)}/${Math.round(q.T.plunge)}`,
  };
});

// ---- Charts ------------------------------------------------------------------------------------
const diag = [0, 90];
const fig1 = chart({
  title: 'Printed striation plunge against the plunge the plane allows',
  xLabel: 'Plunge implied by the plane and the pitch (°)', yLabel: 'Printed striation plunge (°)',
  series: [
    { name: 'Strike-slip subsets', kind: 'dots', x: ssRows.map((r) => r.pitch), y: ssRows.map((r) => r.pl), size: 3.4, colour: 'var(--c-tools)' },
    { name: 'Dip-slip subsets', kind: 'dots', x: dsRows.map((r) => +r.imp.toFixed(2)), y: dsRows.map((r) => r.pl), size: 3.4, colour: 'var(--c-blog)' },
    { name: '', noLegend: true, kind: 'line', x: diag, y: diag, colour: 'var(--muted)', dash: '5 4' },
  ],
  xDomain: [0, 75], yDomain: [0, 75],
  desc: 'Printed striation plunges plotted against the plunge each subset\'s own plane and pitch allow. The twelve strike-slip subsets sit on the one-to-one line; the ten dip-slip subsets sit above it, seven of them above their own dip.',
  height: 290,
});

const idx = dsRows.map((_, i) => i + 1);
const fig2 = chart({
  title: 'How far each striation lies off its own fault plane',
  xLabel: 'Dip-slip subset, in the order the table prints them', yLabel: 'Angle off the plane (°)',
  series: [
    { name: '', noLegend: true, kind: 'dots', x: idx, y: offPlane.map((v) => +v.toFixed(2)), size: 4, colour: 'var(--c-blog)' },
  ],
  xDomain: [0.5, 10.5], yDomain: [0, 55], xTicks: idx, xFmt: (t) => dsRows[t - 1]?.lab ?? '',
  hlines: [{ y: 20, text: 'tool refuses the row above 20°' }, { y: 5, text: 'tool warns above 5°' }],
  desc: 'The angle between each printed striation and its own printed fault plane, as the Paleostress inversion tool reports it. Four subsets are over the 20 degree limit at which the tool refuses a row.',
  height: 300,
});

const mis = (o) => o.m.map((v) => +v.toFixed(2));
const fig3 = chart({
  title: 'Misfit per fault: grouped by sense, and all ten together',
  xLabel: 'Fault subset within the set', yLabel: 'Angle between slip and shear traction (°)',
  series: [
    { name: 'Reverse set (4)', kind: 'dots', x: [1, 2, 3, 4], y: mis(A.rev), size: 4, colour: 'var(--c-blog)' },
    { name: 'Normal set (6)', kind: 'dots', x: [1, 2, 3, 4, 5, 6], y: mis(A.nor), size: 4, colour: 'var(--c-tools)' },
    { name: 'All ten at once', kind: 'dots', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], y: mis(A.all), size: 2.6, colour: 'var(--ink)' },
  ],
  xDomain: [0.5, 10.5], yDomain: [0, 180], xTicks: idx,
  desc: 'Misfit angles from Michael inversion. Inverted as two sets the misfits are a few degrees; inverted together they scatter to beyond 170 degrees.',
  height: 300,
});

// ---- Numbers for the article -------------------------------------------------------------------
const out = {
  ssMean: +ssMean.toFixed(2), ssMax: Math.max(...ssRows.map((r) => Math.abs(r.diff))),
  ssRows: ssRows.map((r) => ({ lab: r.lab, pitch: r.pitch, pl: r.pl, diff: r.diff, strikeOff: Math.round(r.strikeOff) })),
  dsRows: dsRows.map((r) => ({ lab: r.lab, dip: r.dip, pitch: r.pitch, pl: r.pl, imp: +r.imp.toFixed(1), excess: +(r.pl - r.imp).toFixed(1), over: r.over })),
  overCount: dsRows.filter((r) => r.over).length,
  strictAccepted: strict.faults.length, strictRefused: strict.bad.map((b) => ({ lab: DS[b.row - 1][0], why: b.why })),
  warned: strict.warn.length, offPlane: offPlane.map((v) => +v.toFixed(1)),
  A: { rev: { axes: A.rev.axes, phi: +A.rev.phi.toFixed(3), mean: +A.rev.mean.toFixed(1), max: +A.rev.max.toFixed(1), regime: A.rev.regime, cone: A.rev.bs.cone.map((c) => Math.round(c)), phi95: [+A.rev.bs.phiLo.toFixed(2), +A.rev.bs.phiHi.toFixed(2)] },
    nor: { axes: A.nor.axes, phi: +A.nor.phi.toFixed(3), mean: +A.nor.mean.toFixed(1), max: +A.nor.max.toFixed(1), regime: A.nor.regime, cone: A.nor.bs.cone.map((c) => Math.round(c)), phi95: [+A.nor.bs.phiLo.toFixed(2), +A.nor.bs.phiHi.toFixed(2)] },
    all: { axes: A.all.axes, phi: +A.all.phi.toFixed(3), mean: +A.all.mean.toFixed(1), max: +A.all.max.toFixed(1), regime: A.all.regime } },
  B: { rev: { axes: B.rev.axes, phi: +B.rev.phi.toFixed(3), mean: +B.rev.mean.toFixed(1), max: +B.rev.max.toFixed(1) },
    nor: { axes: B.nor.axes, phi: +B.nor.phi.toFixed(3), mean: +B.nor.mean.toFixed(1), max: +B.nor.max.toFixed(1) },
    all: { mean: +B.all.mean.toFixed(1) } },
  builtRakes: built.map((b, i) => ({ lab: DS[i][0], rake: Math.round(b.rake), trend: Math.round(b.tr), pl: +b.pl.toFixed(1), trendOff: Math.round(b.d) })),
  ptRows: ptRows.map((r) => ({ lab: r.lab, printedAngle: +r.printedAngle.toFixed(1), toolP: r.toolP, toolT: r.toolT, offP: Math.round(r.offP), offT: Math.round(r.offT) })),
  faultsTotal: DS.reduce((s, r) => s + r[7], 0) + SS.reduce((s, r) => s + r[5], 0),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'plunge', figure(fig1, 'Figure 1. Each subset\'s printed striation plunge against the plunge its own plane and pitch allow (sin p = sin δ · sin ρ). The twelve strike-slip subsets, whose planes have no dip printed, land on the dashed one-to-one line, which is what settles the pitch convention. The ten dip-slip subsets all land above it.'));
  md = inject(md, 'offplane', figure(fig2, 'Figure 2. The angle between each printed striation and its own printed fault plane, worked out by the Paleostress inversion tool\'s own reader. Four rows exceed the 20° limit at which the tool refuses the line; five more draw its warning.'));
  md = inject(md, 'misfit', figure(fig3, 'Figure 3. Misfit angles from Michael inversion after the tool projects each striation onto its plane. Split into the reverse and normal sets the fits are good; thrown together they are not a stress state at all.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
