// Figures for src/blog/guides/wire-size-calculator.md, made with the Wire size calculator's own code
// (src/lib/everyday/wire.ts: rho, minArea, drop, pickMm2, pickAwg).
// Run: node scripts/blog-figures/wire-size-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { rho, minArea, drop, pickMm2, pickAwg } from '../../src/lib/everyday/wire.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/wire-size-calculator.md', import.meta.url);
const r = (v, d = 3) => +v.toFixed(d);
const a12 = minArea('dc', 'cu', 15, 12, 5, 3, 75);
const m12 = pickMm2('cu', false, a12, 15), w12 = pickAwg('cu', 75, a12, 15);
console.log(JSON.stringify({
  rho: r(rho('cu', 75), 5), a12: r(a12), m12, w12: [w12.n, w12.amp], d10: drop('dc', 'cu', 15, 12, 5, 10, 75), d6: drop('dc', 'cu', 15, 12, 5, 13.3, 75).pct,
  a24: r(minArea('dc', 'cu', 7.5, 24, 5, 3, 75)), p24: [pickMm2('cu', false, minArea('dc', 'cu', 7.5, 24, 5, 3, 75), 7.5), pickAwg('cu', 75, minArea('dc', 'cu', 7.5, 24, 5, 3, 75), 7.5)?.n],
  a20: r(minArea('dc', 'cu', 15, 12, 5, 3, 20)), w20: pickAwg('cu', 75, minArea('dc', 'cu', 15, 12, 5, 3, 20), 15)?.n,
  al: r(minArea('dc', 'al', 15, 12, 5, 3, 75), 2), alPick: [pickMm2('al', false, minArea('dc', 'al', 15, 12, 5, 3, 75), 15), pickAwg('al', 75, minArea('dc', 'al', 15, 12, 5, 3, 75), 15)?.n],
}));

// Figure: area needed for Sam's 180 W load as the run gets longer, at 12 V and 24 V, with the IEC size the tool picks at 12 V.
const len = Array.from({ length: 29 }, (_, i) => 1 + i * 0.5); // 1 to 15 m
const need = (v, a) => len.map((L) => r(minArea('dc', 'cu', a, v, L, 3, 75)));
const pick12 = len.map((L) => pickMm2('cu', false, minArea('dc', 'cu', 15, 12, L, 3, 75), 15)?.mm2 ?? NaN);
const fig = chart({
  title: '180 W over a longer run: copper needed for a 3 % drop', xLabel: 'One-way run length (m)', yLabel: 'Cross-section (mm²)',
  series: [{ name: 'Needed at 12 V', kind: 'line', x: len, y: need(12, 15) }, { name: 'Needed at 24 V', kind: 'line', x: len, y: need(24, 7.5) }, { name: 'Size picked at 12 V', kind: 'dots', x: len, y: pick12, colour: 'var(--ink)', size: 3 }],
  xDomain: [0, 15], yDomain: [0, 30], vlines: [{ x: 5, text: 'Sam: 5 m' }], height: 270,
  desc: `For 180 watts the copper needed grows in step with the run: at 5 metres ${r(need(12, 15)[8], 2)} square millimetres at 12 volts but ${r(need(24, 7.5)[8], 2)} at 24 volts; at 15 metres ${r(need(12, 15).at(-1), 1)} at 12 volts, so the tool picks ${pick12.at(-1)} square millimetres.`,
});
console.log(JSON.stringify({ n15: need(12, 15).at(-1), p15: pick12.at(-1) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'length', figure(fig, 'minArea() for a DC copper run at 75 °C, 3 % drop: 15 A at 12 V and 7.5 A at 24 V, every half metre from 1 to 15 m. Dots: the IEC size pickMm2() chooses at 12 V. Check the official source and your local wiring rules.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
