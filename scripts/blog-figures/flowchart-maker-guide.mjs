// Figure for src/blog/guides/flowchart-maker.md, made with the Flowchart maker's own parser and layout
// (src/lib/everyday/flowchart-maker.ts: parse, build). Run: node scripts/blog-figures/flowchart-maker-guide.mjs
import fs from 'node:fs';
import { build } from '../../src/lib/everyday/flowchart-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/flowchart-maker.md', import.meta.url);
// Our worked example: making tea, with a loop.
const EX = 'Start -> Kettle full? -> yes: Switch on; no: Fill kettle\nFill kettle -> Switch on\nSwitch on -> Boiled? -> yes: Pour water; no: Wait a minute\nWait a minute -> Boiled?\nPour water -> End';
const f = build(EX);
console.log('nodes', f.nodes.map((n) => `${n.text}[${n.kind},layer ${n.layer}]`).join(' | '));
console.log('edges', f.edges.length, 'labels', f.edges.map((e) => e.label || '-').join(','), 'warnings', f.warnings, 'size', Math.round(f.width), 'x', Math.round(f.height), 'svg bytes', f.svg.length);
// Figure: drawing height against the number of steps in a straight chain, and width against the number of branches from one question.
const ns = [2, 4, 6, 8, 10, 12, 14, 16];
const chainH = ns.map((n) => Math.round(build(['Start', ...Array.from({ length: n - 2 }, (_, i) => `Step ${i + 1}`), 'End'].join(' -> ')).height));
const ks = [2, 3, 4, 5, 6, 7, 8];
const fanW = ks.map((k) => Math.round(build('Start -> Which? -> ' + Array.from({ length: k }, (_, i) => `${i + 1}: Option ${i + 1}`).join('; ')).width));
console.log('chain heights', chainH.join(' '), '\nfan widths', fanW.join(' '));
const fig = chart({
  title: 'Each step adds 150 px of height', xLabel: 'Steps in a straight chain', yLabel: 'Drawing height (px)',
  series: [{ name: 'Height', kind: 'dots', x: ns, y: chainH, size: 4.5 }], xDomain: [1, 17], yDomain: [0, 2500], xTicks: ns,
  desc: `A chain of 2 steps is ${chainH[0]} px tall; 16 steps is ${chainH.at(-1)} px.`, height: 240,
});
const fig2 = chart({
  title: 'Each answer adds about 212 px of width', xLabel: 'Answers leaving one question', yLabel: 'Drawing width (px)',
  series: [{ name: 'Width', kind: 'dots', x: ks, y: fanW, size: 4.5 }], xDomain: [1.5, 8.5], yDomain: [0, 1800], xTicks: ks,
  desc: `Two answers make a drawing ${fanW[0]} px wide; eight make it ${fanW.at(-1)} px.`, height: 240,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'height', figure(fig, 'Height of the drawing for a straight chain of steps, from the Flowchart maker\'s own build(): one layer per step, 150 px apart.'));
  md = inject(md, 'width', figure(fig2, 'Width of the drawing when one question has 2 to 8 answers, each to its own step, from the same build(). Wide fans quickly outgrow a slide or a phone screen.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
