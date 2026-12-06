// Figure for src/blog/guides/unit-safe-formula-sheet.md, made with the Unit-safe formula sheet's own code
// (src/lib/sci/unit-safe-formula-sheet.ts: solve, roots; src/lib/sci/expr.ts: parse, compile, as solve() uses them).
// For d = v*t + a*t^2/2 with d = 100 m, v = 5 m/s, a = 2 m/s^2 it draws left side minus right side against t, the
// function whose sign changes roots() looks for, and marks the two answers solve() returns.
// Run: node scripts/blog-figures/unit-safe-formula-sheet-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { solve, roots } from '../../src/lib/sci/unit-safe-formula-sheet.ts';
import { parse, compile } from '../../src/lib/sci/expr.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/unit-safe-formula-sheet.md', import.meta.url);
const vars = { d: { value: '100', unit: 'm' }, v: { value: '5', unit: 'm/s' }, a: { value: '2', unit: 'm/s^2' }, t: { value: '', unit: 's' } };
const r = solve('d = v*t + a*t^2/2', vars);
const names = ['d', 'v', 't', 'a'];
const L = compile(parse('d'), names), R = compile(parse('v*t + a*t^2/2'), names);
const f = (t) => L([100, 5, t, 2]) - R([100, 5, t, 2]);
const found = roots(f);
console.log(r.message, r.others, found);

const ts = Array.from({ length: 117 }, (_, i) => -17 + i * 0.25);
const fig = chart({
  title: 'Solving d = v·t + a·t²/2 for t', xLabel: 't (s)', yLabel: 'Left side − right side (m)',
  series: [
    { name: 'd − (v·t + a·t²/2)', kind: 'line', x: ts, y: ts.map((t) => +f(t).toFixed(3)) },
    { name: 'Answers found', kind: 'dots', x: found, y: found.map(() => 0), size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [-17, 12], yDomain: [-120, 110], hlines: [{ y: 0, text: '' }],
  vlines: found.map((x) => ({ x, text: `t = ${x.toFixed(2)} s`, left: x < 0 })),
  desc: `The difference crosses zero at t = ${found.map((x) => x.toFixed(2)).join(' s and t = ')} s; the sheet shows the positive one and lists the other.`, height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'roots', figure(fig, `Figure 1. With d = 100 m, v = 5 m/s and a = 2 m/s², the sheet's root search (roots()) scans left side minus right side for a change of sign and narrows it down. It finds t = ${found[1]?.toFixed(3) ?? ''} s and t = ${found[0]?.toFixed(3) ?? ''} s; solve() shows the positive answer first. Worked out with the tool's own code.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
