// Figures for src/blog/discoveries/critical-path-without-network-diagram-recomputed.md, made with the maths of the
// Gantt chart tool (src/lib/sci/gantt.ts: parseTasks, schedule -- the forward and backward pass -- layout and toSvg).
// Run: node scripts/blog-figures/critical-path-without-network-diagram-recomputed.mjs
import fs from 'node:fs';
import { parseTasks, schedule, layout, toSvg } from '../../src/lib/sci/gantt.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/critical-path-without-network-diagram-recomputed.md', import.meta.url);

// The paper's worked example (Soe and Htike 2018, MATEC Web of Conf. 192: 01027, CC BY 4.0): ten activities with
// durations in days and the predecessor list its own follower column implies. Typed in the tool's own CSV shape.
const TASKS = `ID, Task, Work package, Start, Duration, Depends on
A, Activity A, , , 23,
B, Activity B, , , 8,
C, Activity C, , , 20,
D, Activity D, , , 16, A
E, Activity E, , , 24, A
F, Activity F, , , 18, B D
G, Activity G, , , 19, C
H, Activity H, , , 4, B G
I, Activity I, , , 10, F G
J, Activity J, , , 15,`;

const parsed = parseTasks(TASKS, 'day');
if (parsed.errors.length) throw new Error(parsed.errors.join('; '));
const S = schedule(parsed.tasks);
if ('cycle' in S) throw new Error('cycle: ' + S.cycle.join(','));
const byId = new Map(S.rows.map((r) => [r.id, r]));

// Reading two: drop the B -> F link the paper's own precedence sentence leaves out.
const S2 = schedule(parseTasks(TASKS.replace('18, B D', '18, D'), 'day').tasks);

// Every path from a start activity to a terminal one, with its length.
const succ = new Map(parsed.tasks.map((t) => [t.id, []]));
for (const t of parsed.tasks) for (const d of t.deps) succ.get(d.id).push(t.id);
const paths = [];
const walk = (id, acc, len) => {
  const ss = succ.get(id);
  if (!ss.length) { paths.push({ name: acc.join('-'), len, ids: [...acc] }); return; }
  for (const n of ss) walk(n, [...acc, n], len + byId.get(n).dur);
};
for (const t of parsed.tasks) if (!t.deps.length) walk(t.id, [t.id], t.dur);
paths.sort((a, b) => b.len - a.len);

// ---- Figure 1: the tool's own Gantt drawing, critical path highlighted, float as dashed tails ----
const COLORS = { bg: 'transparent', ink: 'var(--ink)', muted: 'var(--muted)', grid: 'var(--line)', bar: 'var(--c-tools)', crit: 'var(--c-blog)', wp: 'var(--muted)', arrow: 'var(--muted)' };
const l = layout(S, { unit: 'day', width: 560, showDeps: true, showFloat: true, colors: COLORS });
const desc1 = 'A Gantt chart of the ten activities. A, D, F and I form the critical path and finish on day 67; the other six carry dashed float tails of 18 to 52 days.';
let svg1 = toSvg(l)
  .replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg class="blog-fig" role="img" aria-label="${desc1}" xmlns="http://www.w3.org/2000/svg"`)
  .replace(`width="${l.w}" height="${l.h}"`, `style="width:100%;height:auto"`)
  .replace('</svg>', `<title>The paper's ten activities, scheduled</title>${watermark(l.w, l.h + 10)}</svg>`)
  .replace(/\n/g, '');
// Leave room under the chart for the mark, so it never sits over a bar.
svg1 = svg1.replace(`viewBox="0 0 ${l.w} ${l.h}"`, `viewBox="0 0 ${l.w} ${l.h + 14}"`);

// ---- Figure 2: total and free float per activity ----
const ids = S.rows.map((r) => r.id);
const fig2 = chart({
  title: 'How much each activity can slip',
  xLabel: 'Activity', yLabel: 'Float (days)',
  desc: 'Total float and free float for the ten activities. A, D, F and I have none. C and G have 18 days of total float but no free float, because the slack is shared along the chain.',
  xDomain: [0.5, ids.length + 0.5], yDomain: [-2, 56],
  xTicks: ids.map((_, i) => i + 1), xFmt: (t) => ids[t - 1] ?? '',
  series: [
    { name: 'Total float', x: ids.map((_, i) => i + 1), y: S.rows.map((r) => r.float), kind: 'dots', size: 5 },
    { name: 'Free float', x: ids.map((_, i) => i + 1), y: S.rows.map((r) => r.free), kind: 'dots', size: 3 },
  ],
  hlines: [{ y: 0, text: 'critical: no float' }],
});

// ---- Figure 3: every path, its length and its slack ----
const fig3 = chart({
  title: 'The seven paths through the network',
  xLabel: 'Path', yLabel: 'Days',
  desc: 'The length of each of the seven paths from a starting activity to a terminal one, against the 67-day project duration. The longest, A-D-F-I, is the critical path; the slack of a path is 67 minus its length.',
  xDomain: [0.5, paths.length + 0.5], yDomain: [0, 72],
  xTicks: paths.map((_, i) => i + 1), xFmt: (t) => paths[t - 1]?.name ?? '',
  series: [
    { name: 'Path length', x: paths.map((_, i) => i + 1), y: paths.map((p) => p.len), kind: 'dots', size: 5 },
    { name: 'Slack of the path', x: paths.map((_, i) => i + 1), y: paths.map((p) => 67 - p.len), kind: 'dots', size: 3 },
  ],
  hlines: [{ y: S.end, text: `project duration ${S.end} days` }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gantt', figure(svg1, 'Figure 1. The paper’s ten activities drawn by the Gantt chart tool’s own layout code from the durations and predecessors alone. The four bars in the Blog colour are the critical path A-D-F-I, finishing on day 67; the dashed tails are total float.'));
md = inject(md, 'float', figure(fig2, 'Figure 2. Total float (large dots) and free float (small dots) for every activity, from the tool’s backward pass. The paper defines both but prints neither.'));
md = inject(md, 'paths', figure(fig3, 'Figure 3. All seven paths through the network with their lengths, found by walking the dependency graph, and the slack each one has against the 67-day duration.'));
fs.writeFileSync(ART, md);

console.log('end', S.end, 'path', S.path.join('-'));
console.log('rows:', S.rows.map((r) => `${r.id} es${r.es} ef${r.ef} ls${r.ls} lf${r.lf} tf${r.float} ff${r.free}${r.critical ? ' CRIT' : ''}`).join(' | '));
console.log('paths:', paths.map((p) => `${p.name}=${p.len}`).join(' '));
console.log('sum of durations', parsed.tasks.reduce((a, t) => a + t.dur, 0));
console.log('no B->F: end', S2.end, 'path', S2.path.join('-'), 'float B', S2.rows.find((r) => r.id === 'B').float);
console.log('LF(A) = end - (D+F+I) =', S.end - (16 + 18 + 10), '  EF(F) =', byId.get('F').ef);
console.log('min activity float along B-H:', Math.min(byId.get('B').float, byId.get('H').float), 'path slack', 67 - 12);
