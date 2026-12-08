// Checks for the blog chart helper scripts/blog-figures/svg.mjs: step series geometry, the y clip and the 1 px
// minimum error bar. Geometry only (point lists and numbers), no pixels. Run with `node tests/research2/plot.mjs`.
import { chart, stepPoints, inY, errBarEnds, MIN_BAR } from '../../scripts/blog-figures/svg.mjs';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const P = [[0, 1], [2, 3], [5, 2]];

// 1 step: holds forward, ends at the last x with no tail
ok(same(stepPoints(P, 'step'), [[0, 1], [2, 1], [2, 3], [5, 3], [5, 2]]), "'step' holds each value forward to the next x");
// 2 step-before: jumps at the earlier x, holds the new value back
ok(same(stepPoints(P, 'step-before'), [[0, 1], [0, 3], [2, 3], [2, 2], [5, 2]]), "'step-before' holds each value backward");
// 3 step-mid: jump halfway
ok(same(stepPoints(P, 'step-mid'), [[0, 1], [1, 1], [1, 3], [2, 3], [3.5, 3], [3.5, 2], [5, 2]]), "'step-mid' jumps halfway between x values");
// 4 other kinds and short series are returned unchanged
ok(same(stepPoints(P, 'line'), P) && same(stepPoints([[1, 1]], 'step'), [[1, 1]]) && same(stepPoints([], 'step'), []), 'line kind and short series are unchanged');
// 5 a step path has only horizontal and vertical segments
{ const q = stepPoints([[0, 0], [1, 5], [2, 1], [4, 9]], 'step'); ok(q.slice(1).every((p, i) => p[0] === q[i][0] || p[1] === q[i][1]), 'every step segment is horizontal or vertical'); }

// 6 the chart() path for a step series is the step point list, in pixels (read back from the SVG d attribute)
const pathD = (svg) => [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
const nodes = (d) => [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((m) => [+m[1], +m[2]]);
const base = { title: 't', xLabel: 'x', yLabel: 'y', xDomain: [0, 5], yDomain: [0, 4] };
{
  const stepN = nodes(pathD(chart({ ...base, series: [{ name: 'a', kind: 'step', x: [0, 2, 5], y: [1, 3, 2] }] }))[0]);
  const lineN = nodes(pathD(chart({ ...base, series: [{ name: 'a', kind: 'line', x: [0, 2, 5], y: [1, 3, 2] }] }))[0]);
  ok(lineN.length === 3 && stepN.length === 5, "a step series draws 5 corner points, a line series 3");
  ok(stepN[1][1] === stepN[0][1] && stepN[1][0] === stepN[2][0] && stepN[3][1] === stepN[2][1], 'step path: flat, then vertical, then flat');
}

// 7 y clip: a point outside yDomain is dropped (a dots series loses its circle), a point on the edge stays
{
  const dots = chart({ ...base, series: [{ name: 'a', kind: 'dots', x: [1, 2, 3, 4], y: [1, 9, 4, -0.5] }] });
  ok((dots.match(/<circle/g) || []).length === 2, 'dots above and below the y range are dropped, the one on the edge stays (2 of 4 kept)');
  ok(inY(4, 0, 4) && inY(0, 0, 4) && !inY(4.001, 0, 4) && !inY(-0.001, 0, 4) && inY(2, 4, 0) && !inY(NaN, 0, 4), 'inY: inclusive edges, either order, NaN is out');
  // a line is broken at the dropped point, not drawn across it
  const d = pathD(chart({ ...base, series: [{ name: 'a', kind: 'line', x: [0, 1, 2, 3, 4], y: [1, 2, 99, 2, 1] }] }))[0];
  ok((d.match(/M/g) || []).length === 2 && nodes(d).length === 4, 'a line with one point above the range becomes two pieces (2 M commands, 4 points)');
  // nothing is drawn beyond the frame
  const all = nodes(pathD(chart({ ...base, series: [{ name: 'a', kind: 'line', x: [0, 1, 2, 3], y: [1, 50, 2, 3] }] }))[0]);
  ok(all.every(([, py]) => py >= 0 && py <= 300), 'every drawn point lies inside the SVG');
}

// 8 minimum error bar
{
  const [a, b] = errBarEnds(100, 0, 20, 250); ok(Math.abs(b - a) >= MIN_BAR - 1e-12 && MIN_BAR === 1, 'a zero-width error bar is drawn 1 px long');
  const [c, d] = errBarEnds(100, 0.1, 20, 250); ok(Math.abs(d - c) === 1, 'a 0.2 px bar is widened to 1 px');
  const [e, f] = errBarEnds(100, 30, 20, 250); ok(e === 70 && f === 130, 'a 60 px bar is unchanged');
  const [g, h2] = errBarEnds(30, 30, 20, 250); ok(g === 20 && h2 === 60, 'a bar running past the frame is clamped to it');
  const svg = chart({ ...base, series: [{ name: 'a', kind: 'dots', x: [1, 2], y: [2, 2], errors: [0, 1e-6] }] });
  const ys = [...svg.matchAll(/<line x1="([\d.]+)" x2="\1" y1="([\d.]+)" y2="([\d.]+)" style="stroke:var\(--c-blog\)"/g)].map((m) => Math.abs(m[3] - m[2]));
  ok(ys.length === 2 && ys.every((v) => v >= 0.99), 'chart(): zero and tiny error bars come out at least 1 px (to rounding) in the SVG');
  const nan = chart({ ...base, series: [{ name: 'a', kind: 'dots', x: [1], y: [2], errors: [NaN] }] });
  ok(typeof nan === 'string' && !/<line x1="[\d.]+" x2="[\d.]+" y1="NaN/.test(nan), 'an undefined error draws no bar and does not throw');
  const dflt = nodes(pathD(chart({ ...base, series: [{ name: 'a', x: [0, 2, 5], y: [1, 3, 2] }] }))[0]);
  ok(dflt.length === 3, 'a series with no kind is still a plain polyline (3 points)');
}
console.log(fails ? `${fails} FAILED` : 'plot: all pass');
process.exit(fails ? 1 : 0);
