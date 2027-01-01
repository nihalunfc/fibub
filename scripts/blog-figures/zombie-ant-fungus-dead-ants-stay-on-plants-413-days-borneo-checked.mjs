// Figures for src/blog/discoveries/zombie-ant-fungus-dead-ants-stay-on-plants-413-days-borneo-checked.md,
// made with the maths of the Censoring simulator and Survival analysis tools (src/lib/sci/survtools.ts, survival.ts) and the
// Hot spot map's Clark-Evans index (src/lib/sci/kde2d.ts). Simulations only; not the paper's data.
// Run: node scripts/blog-figures/zombie-ant-fungus-dead-ants-stay-on-plants-413-days-borneo-checked.mjs
import fs from 'node:fs';
import { simulate } from '../../src/lib/sci/survtools.ts';
import { kaplanMeier, survivalAt } from '../../src/lib/sci/survival.ts';
import { clarkEvans } from '../../src/lib/sci/kde2d.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/zombie-ant-fungus-dead-ants-stay-on-plants-413-days-borneo-checked.md', import.meta.url);
// Koid et al. (2026): medians 413 and 240 days; 298 days; 7 counts; 417 bodies, 1,760 records, 61.3 % ants; 238 ants and 150 others analysed.
const ANT = 413, OTHER = 240, END = 298;
const left = (t, m) => Math.exp((-Math.LN2 * t) / m); // constant rate of loss (our assumption)
const km = (n, median, seed) => { const p = simulate({ n, median, accrual: 0, followUp: END, dropout: 0, seed }); return kaplanMeier(p.map((x) => x.t), p.map((x) => x.e)); };
console.log('left at 298 d', left(END, ANT).toFixed(3), left(END, OTHER).toFixed(3));
for (const [n, m] of [[238, ANT], [150, OTHER]]) { let no = 0; for (let s = 1; s <= 1000; s++) if (!Number.isFinite(km(n, m, s).median)) no++; console.log(n, m, 'median not reached in', no, 'of 1000'); }
{ const k = km(238, ANT, 7); console.log('page, study 7: gone', k.events, 'left', survivalAt(k, END).toFixed(3), 'median', k.median); const o = km(150, OTHER, 7); console.log('others, study 7: gone', o.events, 'left', survivalAt(o, END).toFixed(3), 'median', o.median.toFixed(1)); }
for (const k of [0.7, 1, 1.5]) console.log('Weibull shape', k, 'median if 62 % last 298 d', (END * (Math.LN2 / -Math.log(0.62)) ** (1 / k)).toFixed(0));
// Mean stay and a steady forest: bodies seen = standing at the start + new ones during the study.
const a = ANT / Math.LN2, b = OTHER / Math.LN2, seenA = a + END, seenB = b + END;
console.log('mean stay', a.toFixed(0), b.toFixed(0), 'seen per daily death', seenA.toFixed(0), seenB.toFixed(0), 'ant share if equal deaths', (seenA / (seenA + seenB)).toFixed(3), 'deaths ratio for 61.3 %', ((0.613 / 0.387) * (seenB / seenA)).toFixed(2), 'standing share', (a / (a + b)).toFixed(3));
const vis = Array.from({ length: 7 }, (_, i) => (i * END) / 6); // evenly spaced counts: our assumption
const rec = (m, late) => { const early = vis.reduce((s, v) => s + left(v, m), 0); let l = 0; for (let j = 1; j < 7; j++) for (let i = j; i < 7; i++) l += left(vis[i] - vis[j], m) / 6; return (1 - late) * early + late * l; };
console.log('records per body: paper', (1760 / 417).toFixed(2), 'steady forest', (0.613 * rec(ANT, END / seenA) + 0.387 * rec(OTHER, END / seenB)).toFixed(2), 'all there from day 1', (0.613 * rec(ANT, 0) + 0.387 * rec(OTHER, 0)).toFixed(2));
// Nearest neighbours: 238 ants thrown at random on three 5 m x 5 m plots.
let seed = 1; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const ms = Array.from({ length: 2000 }, () => { let t = 0; for (const n of [80, 79, 79]) t += n * clarkEvans(Array.from({ length: n }, () => ({ x: 5 * R(), y: 5 * R() })), 25).ro; return (100 * t) / 238; }).sort((x, y) => x - y);
console.log('random nearest neighbour cm: median', ms[1000].toFixed(1), '95 %', ms[50].toFixed(1), ms[1949].toFixed(1), 'smallest', ms[0].toFixed(1), 'formula', (50 / Math.sqrt(238 / 75)).toFixed(1));

const t1 = Array.from({ length: 31 }, (_, i) => (i * END) / 30), t2 = Array.from({ length: 31 }, (_, i) => END + (i * (600 - END)) / 30);
const pc = (t, m) => t.map((v) => +(100 * left(v, m)).toFixed(2));
const c1 = chart({ title: 'Bodies still on their plants', xLabel: 'Days since first seen', yLabel: 'Still attached (%)', xDomain: [0, 600], yDomain: [0, 100], bands: [{ x0: 0, x1: END, text: 'watched for 298 days' }], hlines: [{ y: 50, text: 'half left' }], series: [
  { name: 'ants', x: t1, y: pc(t1, ANT) }, { name: 'others', x: t1, y: pc(t1, OTHER), colour: 'var(--c-tools)' },
  { name: 'beyond the study', x: t2, y: pc(t2, ANT), dash: '5 4' , colour: 'var(--c-blog)' }, { name: 'o2', noLegend: true, x: t2, y: pc(t2, OTHER), dash: '5 4', colour: 'var(--c-tools)' },
], desc: 'Share of bodies still attached over 600 days. Ants reach half at 413 days, after the 298 day study ended; other victims reach half at 240 days, inside it.' });
const bins = Array.from({ length: 21 }, (_, i) => 24.25 + i * 0.5), count = bins.map((m) => ms.filter((v) => v >= m - 0.25 && v < m + 0.25).length / 20);
const c2 = chart({ title: 'Ants sit closer than chance', xLabel: 'Average distance to the nearest body (cm)', yLabel: 'Random layouts (%)', xDomain: [24, 34.5], yDomain: [0, 22], vlines: [{ x: 25, text: 'seen: about 25 cm' }], series: [{ name: 'random', x: bins, y: count, kind: 'step-mid', colour: 'var(--c-tools)' }], desc: 'Distances in 2,000 random layouts centre on 29.4 cm and none is as small as the observed 25 cm.' });
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'stay', figure(c1, 'Figure 1. Curves with the paper’s medians and a constant rate of loss (our assumption). Solid: inside the study. Dashed: an estimate beyond it. The ants only reach the halfway line in the dashed part.'));
md = inject(md, 'near', figure(c2, 'Figure 2. 2,000 random layouts of 238 ants on three plots, with distances from the Hot spot map’s maths. None had an average as small as the 25 cm seen in the forest.'));
fs.writeFileSync(ART, md);
