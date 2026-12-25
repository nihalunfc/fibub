// Figures for src/blog/guides/clothing-size-converter.md, made with the tool's own code (src/lib/gaps/clothing-size-converter.ts: GROUPS, byMeasure).
// Run: node --experimental-transform-types scripts/blog-figures/clothing-size-converter-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { GROUPS, byMeasure, group } from '../../src/lib/gaps/clothing-size-converter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/clothing-size-converter.md', import.meta.url);
const g = group('w-tops');
const cm = Array.from({ length: 61 }, (_, i) => 70 + i); // 70 to 130 cm
const uk = (k) => cm.map((v) => { const f = byMeasure(g, { [k]: v }); return 'rows' in f ? +f.rows[0].uk : NaN; });
const fig = chart({
  title: "Women's UK size for one measurement at a time", xLabel: 'Measurement (cm)', yLabel: 'UK size',
  series: [{ name: 'Bust', kind: 'line', x: cm, y: uk('bust') }, { name: 'Waist', kind: 'line', x: cm, y: uk('waist') }, { name: 'Hip', kind: 'line', x: cm, y: uk('hip') }],
  xDomain: [70, 130], yDomain: [4, 20], yTicks: [4, 8, 12, 16, 20], desc: 'The same UK size needs a bust about 20 cm larger than the waist and a hip about 6 cm larger than the bust, so one body can land on different sizes at bust, waist and hip.', height: 300,
});
const full = (m) => { const f = byMeasure(g, m); return 'rows' in f ? { uk: f.rows[0].uk, us: f.rows[0].us, eu: f.rows[0].eu, au: f.rows[0].au, jp: f.rows[0].jp, letter: f.rows[0].letter, driver: f.driver } : f; };
const mt = group('m-tops'), mr = group('m-trousers');
console.log(JSON.stringify({ a: full({ bust: 96, waist: 78, hip: 104 }), b: full({ bust: 89, waist: 66, hip: 98 }),
  menChest102: byMeasure(mt, { bust: 102 }).rows[0], menWaist86: byMeasure(mr, { waist: 86 }).rows[0] }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bytape', figure(fig, "Figure 1. byMeasure() from the clothing size converter, asked for each whole centimetre from 70 to 130 in the women's tops and dresses chart, one measurement at a time. The chart is fibub's rounded summary, so a brand's own chart may differ by a size."));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
