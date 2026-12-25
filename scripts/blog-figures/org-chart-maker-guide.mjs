// Figure for src/blog/guides/org-chart-maker.md, made with the Org chart maker's own parser and layout
// (src/lib/everyday/org-chart-maker.ts: build, which places every box and returns the drawing's width and height).
// Run: node scripts/blog-figures/org-chart-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { build } from '../../src/lib/everyday/org-chart-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/org-chart-maker.md', import.meta.url);
// The worked example: our own made-up charity of 10 people.
const EX = `Name, Title, Manager
Rosa Patel, Director,
Tom Okafor, Programmes Manager, Rosa Patel
Lena Novak, Fundraising Manager, Rosa Patel
Sam Reid, Operations Manager, Rosa Patel
Ivy Chu, Project Officer, Tom Okafor
Max Berg, Project Officer, Tom Okafor
Nia Shah, Volunteer Coordinator, Tom Okafor
Owen Hart, Grants Officer, Lena Novak
Pia Lund, Finance Officer, Sam Reid
Raj Iyer, Office Assistant, Sam Reid`;
const ex = build(EX), typo = build(EX.replace('Office Assistant, Sam Reid', 'Office Assistant, Sam Reed'));
console.log(JSON.stringify({ people: ex.nodes.length, levels: Math.max(...ex.nodes.map((n) => n.depth)) + 1, teams: ex.teams, w: ex.width, h: ex.height, typo: typo.warnings, typoTops: typo.nodes.filter((n) => n.parent === -1).length }));

// Three shapes of organisation with n people, written as Name, Title, Manager lines and laid out by build().
const flat = (n) => ['P0, Boss,', ...Array.from({ length: n - 1 }, (_, i) => `P${i + 1}, Staff, P0`)].join('\n');
const teams = (n) => { const out = ['P0, Boss,']; let mgr = ''; for (let i = 1; i < n; i++) { if ((i - 1) % 5 === 0) { mgr = `P${i}`; out.push(`P${i}, Manager, P0`); } else out.push(`P${i}, Staff, ${mgr}`); } return out.join('\n'); };
const chain = (n) => ['P0, Boss,', ...Array.from({ length: n - 1 }, (_, i) => `P${i + 1}, Staff, P${i}`)].join('\n');
const ns = Array.from({ length: 29 }, (_, i) => i + 2);
const shapes = [['Everyone reports to one', flat], ['Managers with 4 each', teams], ['One long chain', chain]];
const fig = chart({
  title: 'How wide the chart gets as people are added', xLabel: 'People in the chart', yLabel: 'Width (px)',
  series: shapes.map(([name, f]) => ({ name, kind: 'line', x: ns, y: ns.map((n) => build(f(n)).width) })),
  xDomain: [2, 30], yDomain: [0, 6000], height: 280,
  desc: `For 30 people a flat chart is ${build(flat(30)).width} px wide, teams of five ${build(teams(30)).width} px, and a single chain ${build(chain(30)).width} px.`,
});
console.log(JSON.stringify(shapes.map(([n, f]) => [n, build(f(30)).width, build(f(30)).height])));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'width', figure(fig, 'Width of the drawing from the tool\'s own layout: every person with nobody under them gets a 176 px box and a 20 px gap, and managers sit centred above. A flat team spreads sideways fastest.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
