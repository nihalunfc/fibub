// Figures for src/blog/discoveries/ekiti-pedon-texture-six-triples-sit-on-usda-class-boundaries.md, made with the
// maths of the Soil texture triangle (src/lib/sci/soiltexture.ts: usdaClass, POLYGONS, LABELS, triXY, readSamples).
// Run: node scripts/blog-figures/ekiti-pedon-texture-six-triples-sit-on-usda-class-boundaries.mjs
import fs from 'node:fs';
import { usdaClass, readSamples, CLASSES, POLYGONS, LABELS, triXY } from '../../src/lib/sci/soiltexture.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ekiti-pedon-texture-six-triples-sit-on-usda-class-boundaries.md', import.meta.url);

// The only sand/silt/clay compositions in Table 4 of Babatunde et al. (2026), Front. Soil Sci. 6: 1920550 (CC BY 4.0),
// with the number of horizons carrying each one (our tally) and the class abbreviation the paper prints.
const SETS = [
  { sand: 65, silt: 15, clay: 20, n: 23, paper: 'Sandy loam' },
  { sand: 55, silt: 10, clay: 35, n: 6, paper: 'Sandy clay loam' },
  { sand: 80, silt: 10, clay: 10, n: 10, paper: 'Loamy sand' },
  { sand: 90, silt: 5, clay: 5, n: 1, paper: 'Sand' },
  { sand: 40, silt: 40, clay: 20, n: 2, paper: 'Loam' },
  { sand: 25, silt: 55, clay: 20, n: 1, paper: 'Silt loam' },
];
const SHORT = { 'Sand': 'S', 'Loamy sand': 'LS', 'Sandy loam': 'SL', 'Loam': 'L', 'Silt loam': 'SiL', 'Silt': 'Si', 'Sandy clay loam': 'SCL', 'Clay loam': 'CL', 'Silty clay loam': 'SiCL', 'Sandy clay': 'SC', 'Silty clay': 'SiC', 'Clay': 'C' };

const rd = readSamples(SETS.map((s) => ({ name: `${s.sand}/${s.silt}/${s.clay}`, sand: s.sand, silt: s.silt, clay: s.clay })));
let agree = 0, differ = 0;
for (const [i, s] of SETS.entries()) {
  const tool = rd.samples[i].cls;
  if (tool === s.paper) agree += s.n; else differ += s.n;
  console.log(`${s.name ?? ''}${s.sand}/${s.silt}/${s.clay}  n=${s.n}  paper=${s.paper}  tool=${tool}  ${tool === s.paper ? 'agrees' : 'DIFFERS'}  silt+1.5clay=${s.silt + 1.5 * s.clay}  silt+2clay=${s.silt + 2 * s.clay}  sum=${s.sand + s.silt + s.clay}`);
}
console.log(`horizons agreeing ${agree}, differing ${differ}, problems ${rd.problems.length}`);
// The nudge check quoted in the article: take 0.1 % of clay away and the three boundary points fall to the coarser class.
for (const s of SETS.slice(0, 3)) console.log(`  nudge ${s.sand}/${s.silt}/${s.clay}: clay 0.1 lower -> ${usdaClass(s.sand + 0.1, s.silt, s.clay - 0.1)}`);

// ---- Figure 1: the USDA triangle with the six compositions, drawn from the tool's own polygons. ----
const W = 560, H = 400, PAD = 44, SIDE = W - 2 * PAD - 70;
const px = (clay, silt, sand) => { const [u, v] = triXY(clay, silt, sand); return [PAD + u * SIDE, H - PAD - v * SIDE]; };
const r1 = (v) => Math.round(v * 10) / 10;
const g = [];
g.push(`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="USDA soil texture triangle with the six compositions of the paper's Table 4 marked. Three of them sit exactly on a class boundary line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:12px system-ui,sans-serif">`);
g.push('<title>The six compositions on the USDA texture triangle</title>');
g.push(`<text x="${PAD}" y="20" style="fill:var(--ink);font-weight:600;font-size:14px">The paper's six compositions on the USDA triangle</text>`);
for (const name of CLASSES) {
  const d = POLYGONS[name].map(([c, si, sa], i) => { const [x, y] = px(c, si, sa); return `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`; }).join('') + 'Z';
  g.push(`<path d="${d}" style="fill:none;stroke:var(--line);stroke-width:1"/>`);
  const [lx, ly] = px(LABELS[name][0], LABELS[name][1], LABELS[name][2]);
  g.push(`<text x="${r1(lx)}" y="${r1(ly)}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${SHORT[name]}</text>`);
}
// Axis corners.
{
  const [sx, sy] = px(0, 0, 100), [tx, ty] = px(0, 100, 0), [cx, cy] = px(100, 0, 0);
  g.push(`<text x="${r1(sx)}" y="${r1(sy) + 16}" text-anchor="middle" style="fill:var(--ink)">100 % sand</text>`);
  g.push(`<text x="${r1(tx)}" y="${r1(ty) + 16}" text-anchor="middle" style="fill:var(--ink)">100 % silt</text>`);
  g.push(`<text x="${r1(cx)}" y="${r1(cy) - 8}" text-anchor="middle" style="fill:var(--ink)">100 % clay</text>`);
}
SETS.forEach((s, i) => {
  const [x, y] = px(s.clay, s.silt, s.sand), tool = rd.samples[i].cls, onLine = tool !== s.paper;
  g.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${4 + Math.min(4, s.n / 6)}" style="fill:${onLine ? 'var(--c-blog)' : 'var(--c-tools)'}"/>`);
  g.push(`<text x="${r1(x) + 9}" y="${r1(y) + 4}" style="fill:var(--ink);font-size:11px">${s.sand}/${s.silt}/${s.clay} (${s.n})</text>`);
});
g.push(`<circle cx="${PAD}" cy="${H - 22}" r="5" style="fill:var(--c-blog)"/><text x="${PAD + 11}" y="${H - 18}" style="fill:var(--muted);font-size:11px">on a class line, named coarser by the paper</text>`);
g.push(`<circle cx="${PAD + 290}" cy="${H - 22}" r="5" style="fill:var(--c-tools)"/><text x="${PAD + 301}" y="${H - 18}" style="fill:var(--muted);font-size:11px">agrees with the tool</text>`);
g.push(watermark(W, H));
g.push('</svg>');
const fig1 = figure(g.join(''), `Figure 1. The six sand/silt/clay compositions in the paper's Table 4, plotted on the USDA triangle the Soil texture triangle draws, with the number of horizons carrying each one in brackets. Class outlines and the projection are the tool's own; S = sand, LS = loamy sand, SL = sandy loam, SCL = sandy clay loam, SC = sandy clay, L = loam, SiL = silt loam. The three blue points lie exactly on a boundary line.`);

// ---- Figure 2: class against clay content at fixed silt, as a step read from usdaClass. ----
const silt = 15, clays = [], idx = [];
const LEVELS = ['Sandy loam', 'Sandy clay loam', 'Sandy clay'];
for (let i = 0; i <= 280; i++) {
  const clay = 10 + i * 0.1, sand = 100 - silt - clay, cls = usdaClass(sand, silt, clay);
  clays.push(+clay.toFixed(2)); idx.push(LEVELS.indexOf(cls));
}
console.log('sweep classes met:', [...new Set(idx)].map((k) => LEVELS[k]).join(', '));
const fig2 = figure(chart({
  title: 'The class at 15 % silt, as clay rises',
  xLabel: 'Clay (%), with sand making up the rest',
  yLabel: 'USDA class',
  desc: 'USDA texture class against clay content at 15 per cent silt. The class steps from sandy loam to sandy clay loam exactly at 20 per cent clay and to sandy clay at 35 per cent. The paper’s commonest horizon sits on the first step.',
  series: [{ name: 'Class', x: clays, y: idx, noLegend: true }],
  yDomain: [-0.3, 2.3],
  yTicks: [0, 1, 2],
  yFmt: (t) => SHORT[LEVELS[t]] ?? '',
  vlines: [{ x: 20, text: '20 % clay', left: false }, { x: 35, text: '35 %', left: false }],
  xDomain: [10, 38],
}), 'Figure 2. The USDA class returned by the tool at 15 % silt as clay rises from 10 to 38 %. SL = sandy loam, SCL = sandy clay loam, SC = sandy clay. The step at 20 % clay is where 23 of the paper’s horizons sit, and the step at 35 % is where another 6 sit.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'triangle', fig1);
md = inject(md, 'sweep', fig2);
fs.writeFileSync(ART, md);
console.log('wrote figures, sizes', fig1.length, fig2.length);
