// Figure for src/blog/guides/letterhead-maker.md, made with the Letterhead maker's own code (src/lib/docs/letterhead-maker.ts:
// PAPER_MM, logoMm, headerText). The vertical steps of the header are copied line for line from letterheadPdf() in the same file
// (name 25 pt, tagline 14 pt, each address line 12 pt, contact line 12 pt, 3 mm before the rule), because the page is drawn inside that function.
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/letterhead-maker-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { register } from 'node:module';
import { chart, figure, inject } from './svg.mjs';
// letterhead-maker.ts imports '../resume/pdf' without an extension, which Node needs spelled out: add ".ts" when a relative import fails.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){try{return await n(s,c)}catch(e){if(s.startsWith('.'))return n(s+'.ts',c);throw e}}`));
const { PAPER_MM, logoMm, headerText } = await import('../../src/lib/docs/letterhead-maker.ts');

const ART = new URL('../../src/blog/guides/letterhead-maker.md', import.meta.url);
const PT = 25.4 / 72, mm = (pt) => pt * PT, M = 18; // page margin 18 mm in the PDF code
/** Height of the header block in mm, from the top margin down to the coloured rule, as letterheadPdf() stacks it. */
function headerMm(l, logo) {
  const { address, contact } = headerText(l);
  const lg = logo ? logoMm(logo) : null, lh = lg ? lg.h : 0;
  let pts = 0;
  if (l.name.trim()) pts += 25; if (l.tagline.trim()) pts += 14; pts += 12 * address.length; if (contact) pts += 12;
  let h;
  if (l.layout === 'center') h = (lg ? lh + 4 : 0) + mm(pts);
  else h = Math.max(mm(pts), lh);
  return h + 3;
}
const base = { name: 'Maple Street Dental', tagline: 'Family dentistry', address: '', phone: '555 0100', email: 'hello@example.com', web: 'example.com', layout: 'left', footer: '' };
const addr = (n) => Array.from({ length: n }, (_, i) => `Line ${i + 1}`).join('\n');
const logo = { w: 400, h: 400 }; // a square logo: shrunk to 18 x 18 mm
const [, HA4] = PAPER_MM.a4, [, HLT] = PAPER_MM.letter;
const free = (l, lg, H) => +(H - M - headerMm(l, lg) - M).toFixed(1); // space between the rule and the bottom margin
const ns = [0, 1, 2, 3, 4, 5, 6];
const series = [
  { name: 'A4, logo at left (with or without logo)', f: (n) => free({ ...base, address: addr(n) }, logo, HA4) },
  { name: 'A4, centred with 18 mm logo', f: (n) => free({ ...base, layout: 'center', address: addr(n) }, logo, HA4) },
  { name: 'US Letter, logo at left', f: (n) => free({ ...base, address: addr(n) }, logo, HLT) },
].map((s) => ({ name: s.name, kind: 'line', x: ns, y: ns.map(s.f) }));
console.log('left without logo equals with logo:', [0,1,2,3,4,5,6].every((n) => headerMm({ ...base, address: addr(n) }, null) === headerMm({ ...base, address: addr(n) }, logo)));
for (const s of series) console.log(s.name, s.y.join(', '));
// Worked example numbers
const ex = { ...base, address: addr(2) };
console.log('example header (left, no logo, 2 address lines):', headerMm(ex, null).toFixed(1), 'mm; with 400x400 logo:', headerMm(ex, logo).toFixed(1), 'mm; logoMm 300x120:', JSON.stringify(logoMm({ w: 300, h: 120 })), 'logoMm 400x400:', JSON.stringify(logoMm(logo)), 'contact:', headerText(ex).contact);
console.log('letter vs a4 height', HLT, HA4);
const fig = chart({
  title: 'Room left for your letter, by address lines', xLabel: 'Address lines in the header', yLabel: 'Space under the rule (mm)',
  series, xDomain: [0, 6], xTicks: ns, yDomain: [180, 260], height: 290,
  desc: `With no address lines the left layout leaves ${series[0].y[0]} mm below the rule on A4; six address lines with a centred logo leave ${series[1].y[6]} mm.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'space', figure(fig, 'Space between the coloured rule and the bottom margin (18 mm margins; A4 is 297 mm tall, US Letter 279.4 mm) as the header grows. With the logo at left, an 18 mm logo is no taller than the name, tagline and contact lines beside it, so it adds nothing. The footer is not subtracted. Each address line costs about 4.2 mm; a square logo is shrunk to 18 x 18 mm and the centred layout stacks it above the text, so it costs the most.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
