// Figures for src/blog/discoveries/bolt-tightening-coefficient-k-m14-109-din-931-torque-preload-table-recheck.md, made with the maths of the
// Bolt torque calculator (src/lib/sci/eng-bolt.ts: stressArea, torqueK, propertyClass). Run: node scripts/blog-figures/bolt-tightening-coefficient-k-m14-109-din-931-torque-preload-table-recheck.mjs
import fs from 'node:fs';
import { stressArea, torqueK, propertyClass } from '../../src/lib/sci/eng-bolt.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bolt-tightening-coefficient-k-m14-109-din-931-torque-preload-table-recheck.md', import.meta.url);
// Inputs from the paper: Vasilkin, Akhmetzyanov, Zubkov and Vasilkin (2023), E3S Web Conf. 389: 01080, doi:10.1051/e3sconf/202338901080 (CC BY 4.0).
// M14 bolts, class 10.9, DIN 931; standard tension force 80.5 kN (700 N/mm2); Table 2 rows: bolt, torque (N m), stress (kN/cm2), force (kN), K as printed.
// Reported: mean K 0.163, SD 0.01777, CV 0.10905, allowed range 0.11-0.20 (introduction says 0.14-0.20), CV limit 0.10. Thread pitch not stated: 2 mm (coarse) is OUR assumption.
const d = 14, P = 2;
const ROWS = [
  { bolt: 2, T: 160, s: 66.894, F: 76.929, K: 0.149 }, { bolt: 2, T: 180, s: 74.911, F: 86.149, K: 0.149 },
  { bolt: 3, T: 210, s: 71.284, F: 81.977, K: 0.183 }, { bolt: 4, T: 180, s: 71.259, F: 81.948, K: 0.157 },
  { bolt: 5, T: 270, s: 69.990, F: 80.489, K: 0.240 },
];
const As = stressArea(d, P);
const rows = ROWS.map((r) => ({ ...r, Kc: +(r.T / (r.F * d)).toFixed(4), area: +(r.F / r.s * 100).toFixed(1), Fpred: +(r.T / (r.K * d)).toFixed(2) }));
const stats = (a) => { const n = a.length, m = a.reduce((x, y) => x + y, 0) / n, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (n - 1)); return { n, mean: +m.toFixed(4), sd: +sd.toFixed(5), cv: +(sd / m).toFixed(4) }; };
const perBolt = [0.149, 0.183, 0.157], perBolt5 = [0.149, 0.183, 0.157, 0.240], rows4 = [0.149, 0.149, 0.183, 0.157], rows5 = ROWS.map((r) => r.K);
const sPer = stats(perBolt), sPer5 = stats(perBolt5), sRows4 = stats(rows4), sRows5 = stats(rows5);
const Ts = [0.11, 0.14, 0.149, 0.157, 0.163, 0.183, 0.20, 0.24].map((k) => ({ K: k, T: +torqueK(k, 80.5, d).toFixed(1) }));
const hi = propertyClass('10.9');
const out = { As: +As.toFixed(2), paperAs: 115.0, pct: +(100 * (As / 115 - 1)).toFixed(2), F700: 700 * 115 / 1000, proofPct: hi ? +(100 * 700 / hi.Re).toFixed(1) : null, hi, rows, sPer, sPer5, sRows4, sRows5, Ts, T163: +torqueK(0.163, 80.5, d).toFixed(1) };
console.log(JSON.stringify(out));

const fig1 = chart({
  title: 'Torque needed for the 80.5 kN standard force, by K', xLabel: 'Tightening coefficient K', yLabel: 'Torque (N·m)',
  series: [
    { name: 'T = K F d for M14, F = 80.5 kN', kind: 'line', x: [0.1, 0.25], y: [torqueK(0.1, 80.5, d), torqueK(0.25, 80.5, d)] },
    { name: 'Paper\'s per-bolt K (0.149, 0.157, 0.183)', kind: 'dots', x: [0.149, 0.157, 0.183], y: [0.149, 0.157, 0.183].map((k) => +torqueK(k, 80.5, d).toFixed(1)), size: 4, colour: 'var(--c-tools)' },
    { name: 'Excluded bolt 5 (0.240)', kind: 'dots', x: [0.24], y: [+torqueK(0.24, 80.5, d).toFixed(1)], size: 4, colour: 'var(--muted)' },
  ],
  xDomain: [0.1, 0.25], yDomain: [100, 300], bands: [{ x0: 0.11, x1: 0.2, text: 'allowed 0.11 to 0.20' }],
  desc: `The torque that gives 80.5 kN in an M14 bolt rises in a straight line with K: ${Ts[0].T} N·m at 0.11, ${Ts[6].T} N·m at 0.20. The three accepted bolts need ${Ts[2].T} to ${Ts[5].T} N·m; the excluded bolt would need ${Ts[7].T}.`, height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'torque', figure(fig1, 'Figure 1. The torque that gives the standard 80.5 kN preload in an M14 bolt at each tightening coefficient K, from the Bolt torque calculator\'s T = K F d. Dots are the paper\'s per-bolt K values; the shaded band is the allowed range of 0.11 to 0.20.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', (fig1.length / 1024).toFixed(1) + ' KB');
}
