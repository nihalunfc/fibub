// Figures for src/blog/discoveries/kadiri-clinic-cpm-network-tables-give-117-days-not-71.md, made with the maths of the
// Project scheduler (src/lib/sci/cpm.ts: parseProject, schedule).
// Run: node scripts/blog-figures/kadiri-clinic-cpm-network-tables-give-117-days-not-71.mjs
import fs from 'node:fs';
import { parseProject, schedule } from '../../src/lib/sci/cpm.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/kadiri-clinic-cpm-network-tables-give-117-days-not-71.md', import.meta.url);

// Activity table of Azhari et al. (2021), E3S Web of Conferences 328: 10001, doi:10.1051/e3sconf/202132810001 (CC BY 4.0): code, name, predecessors, days.
const TABLE = `ID,Task,Duration,Predecessors
A,Preparatory work,2,
B,Land and quarry work,6,A
C,Foundation work,14,B
D,Concrete work,20,B C
E,Pairing and stucco work,25,D
F,Roof and ceiling work,20,E
G,Sanitary work,7,F
H,Electrical installation work,5,F
I,Floor covering and wall work,14,G H
J,Door and window work,12,E
K,Painting work,7,I
L,Finishing work,2,J K`;
const run = (txt) => { const p = parseProject(txt), s = schedule(p.tasks); return { p, s, T: s.T, path: s.path.map((i) => p.tasks[i].id).join(''), by: Object.fromEntries(s.rows.map((r) => [r.id, r])) }; };
const asPrinted = run(TABLE);
const noCD = run(TABLE.replace('D,Concrete work,20,B C', 'D,Concrete work,20,B'));
// The paper's own "results of calculation" rows (i, j, time, ES, EF): activities A, B, C, D, E, G, H, J, K, L as its network draws them.
// Read together they describe a network with no roof activity F, a 4-day step where floor covering (14 days) belongs, and the finishing work running beside painting.
const paperNet = run(`ID,Task,Duration,Predecessors
A,a,2,
B,b,6,A
C,c,14,B
D,d,20,B
E,e,25,D
G,g,7,E
H,h,5,E
I,i,4,G
J,j,12,E
K,k,7,I H
L,l,2,J`);
const sum = parseProject(TABLE).tasks.reduce((a, t) => a + t.d, 0);
const listed = ['A', 'B', 'D', 'E', 'G', 'I', 'K'].reduce((a, id) => a + asPrinted.by[id].d, 0);
const paperEF = { A: 2, B: 8, C: 22, D: 28, E: 53, G: 60, H: 58, J: 65, K: 71, L: 67 };
const ids = Object.keys(paperEF);
const out = {
  sumDurations: sum, asPrinted: { T: asPrinted.T, path: asPrinted.path }, noCD: { T: noCD.T, path: noCD.path }, paperNet: { T: paperNet.T, path: paperNet.path },
  listedPathSum: listed, ef: Object.fromEntries(ids.map((k) => [k, [paperEF[k], asPrinted.by[k].ef]])), float: Object.fromEntries(Object.entries(asPrinted.by).map(([k, r]) => [k, r.tf])),
  paperNetEF: Object.fromEntries(ids.map((k) => [k, paperNet.by[k].ef])), I_asNetwork: asPrinted.by.I.ef, saving: { paperClaim: 134 - 71, fromTable: sum - asPrinted.T },
};
console.log(JSON.stringify(out));

const fig1 = chart({
  title: 'Project length from the same activity list', xLabel: 'Reading (0 all in a row, 1 as printed, 2 no C before D, 3 paper\'s results)', yLabel: 'Days',
  series: [{ name: '', noLegend: true, kind: 'dots', x: [0, 1, 2, 3], y: [sum, asPrinted.T, noCD.T, paperNet.T], size: 5 }],
  xDomain: [-0.5, 3.5], yDomain: [0, 150], xTicks: [0, 1, 2, 3],
  desc: `Project length in days: ${sum} if every activity ran one after another, ${asPrinted.T} with the printed predecessors, ${noCD.T} if concrete work need not wait for foundation work, and ${paperNet.T} from the network its own results table describes.`,
});
const fig2 = chart({
  title: 'Earliest finish: paper table against the printed predecessors', xLabel: 'Activity (A, B, C, D, E, G, H, J, K, L in order)', yLabel: 'Earliest finish (days)',
  series: [
    { name: 'paper\'s results table', kind: 'dots', x: ids.map((_, i) => i), y: ids.map((k) => paperEF[k]), size: 4 },
    { name: 'printed predecessors', kind: 'dots', x: ids.map((_, i) => i), y: ids.map((k) => asPrinted.by[k].ef), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [-0.5, ids.length - 0.5], yDomain: [0, 130], xTicks: ids.map((_, i) => i),
  desc: 'Earliest finish day of ten activities, from the paper\'s own results table and from our schedule of its printed activity table. They agree for activities A, B and C and part company from D onward.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'lengths', figure(fig1, 'Figure 1. The length of the project under four readings of the paper, from the project scheduler.'));
  md = inject(md, 'finish', figure(fig2, 'Figure 2. Earliest finish of each activity: the paper\'s results table against a schedule built from its printed predecessors.'));
  fs.writeFileSync(ART, md);
}
