// Figure for src/blog/guides/bed-size-chart.md, made with the tool's own data and maths (src/lib/everyday/bed-size-chart.ts).
// Run: node --experimental-transform-types scripts/blog-figures/bed-size-chart-guide.mjs
import fs from 'node:fs';
import { REGIONS, bedCm, bed, nearest, sheets } from '../../src/lib/everyday/bed-size-chart.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/bed-size-chart.md', import.meta.url);
const k = bed('in', 'kinglong');
console.log(bedCm('in', k), ['us', 'uk', 'eu', 'au'].map((r) => { const n = nearest('in', k, r); return `${r} ${n.bed.name} ${n.dw.toFixed(1)} ${n.dl.toFixed(1)}`; }), sheets({ w: 72, l: 78, depth: 8, topper: 0, tuck: 4, hang: 15 }));
const SHORT = { us: 'US', uk: 'UK', eu: 'EU', in: 'India', au: 'Aus' };
const fig = chart({
  title: 'Mattress sizes by region (cm)', xLabel: 'Width (cm)', yLabel: 'Length (cm)',
  series: REGIONS.map((r) => { const c = r.beds.map((b) => bedCm(r.id, b)); return { name: SHORT[r.id], kind: 'dots', x: c.map((p) => +p.w.toFixed(1)), y: c.map((p) => +p.l.toFixed(1)) }; }),
  xDomain: [60, 220], yDomain: [180, 215], height: 320,
  desc: 'Each dot is one mattress size from the tool. Widths run from 75 to 204 cm. Lengths fall in a short group of 183 to 191 cm (India 72 in, UK, Australian single and double, US twin and full) and a long group of 198 to 213 cm.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sizes', figure(fig, 'Every mattress in REGIONS in src/lib/everyday/bed-size-chart.ts, converted to centimetres with bedCm(). Makers differ by a centimetre or two, so measure your own mattress.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
