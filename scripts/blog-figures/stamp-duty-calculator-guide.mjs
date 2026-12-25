// Figure for src/blog/guides/stamp-duty-calculator.md, made with the calculator's own maths
// (src/lib/money/stamp-duty.ts: stampDuty()).
// Run: node --experimental-transform-types scripts/blog-figures/stamp-duty-calculator-guide.mjs
import fs from 'node:fs';
import { stampDuty } from '../../src/lib/money/stamp-duty.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/stamp-duty-calculator.md', import.meta.url);
const t = (country, o = {}) => stampDuty({ country, price: 450000, ftb: false, additional: false, nonResident: false, ...o }).tax;
console.log({ eng: t('eng'), ftb: t('eng', { ftb: true }), ftbNR: t('eng', { ftb: true, nonResident: true }), second: t('eng', { additional: true }), sco: t('sco'), scoFtb: t('sco', { ftb: true }), scoAds: t('sco', { additional: true }), wal: t('wal'), walHi: t('wal', { additional: true }) });
const prices = Array.from({ length: 61 }, (_, i) => i * 12500); // £0 to £750,000
const tax = (country, o = {}) => prices.map((p) => +(stampDuty({ country, price: p, ftb: false, additional: false, nonResident: false, ...o }).tax / 1000).toFixed(3));
const series = [
  { name: 'England', kind: 'line', x: prices.map((p) => p / 1000), y: tax('eng') },
  { name: 'England first-time', kind: 'line', x: prices.map((p) => p / 1000), y: tax('eng', { ftb: true }), dash: '6 4', colour: 'var(--c-blog)' },
  { name: 'Scotland', kind: 'line', x: prices.map((p) => p / 1000), y: tax('sco'), colour: 'var(--c-tools)' },
  { name: 'Wales', kind: 'line', x: prices.map((p) => p / 1000), y: tax('wal'), dash: '2 3', colour: 'var(--ink)' },
];
const at = (p) => series.map((s) => s.y[prices.indexOf(p)]);
console.log(at(450000), at(750000), at(500000), at(512500));
const svg = chart({
  title: 'Tax on one home, main rates', xLabel: 'Price (£ thousand)', yLabel: 'Tax (£ thousand)',
  series, xDomain: [0, 750], yDomain: [0, 55], height: 270, vlines: [{ x: 450, text: '£450,000', left: true }],
  desc: `At £450,000 the tax is £${at(450000)[0]}k in England (£${at(450000)[1]}k for a first-time buyer), £${at(450000)[2]}k in Scotland and £${at(450000)[3]}k in Wales. First-time relief in England stops above £500,000, so the dashed line jumps to the main line there.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'prices', figure(svg, 'Tax on buying one home from £0 to £750,000: SDLT in England (also Northern Ireland), with and without first-time buyer relief, LBTT in Scotland and LTT in Wales, at the rates checked on 5 December 2026, without surcharges. Worked out with the calculator\'s stampDuty(); check the official source.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
