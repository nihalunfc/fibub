// Figures for src/blog/guides/party-food-calculator.md, made with the Party food calculator's own code
// (src/lib/everyday/party-food-calculator.ts: plan).
// Run: node scripts/blog-figures/party-food-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { plan } from '../../src/lib/everyday/party-food-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/party-food-calculator.md', import.meta.url);
// Worked example (our own): 30 adults, 8 children, 4 hours, snacks only, 10 % extra, hot day.
const ex = { adults: 30, children: 8, hours: 4, type: 'snacks', extraPct: 10, hot: true };
const p = plan(ex), pb = plan({ ...ex, type: 'buffet' });
console.log(JSON.stringify({ portions: p.portions, drinkP: p.drinkP, snacks: p.lines.map((l) => l.amount), bottles: p.bottles2L, buffet: pb.lines.map((l) => l.amount) }));

// Per one adult guest, no extra: how the amounts grow with the length of the party.
const hrs = Array.from({ length: 23 }, (_, i) => 1 + i * 0.5); // 1 to 12 hours
const one = (type, h) => plan({ adults: 1, children: 0, hours: h, type, extraPct: 0, hot: false });
const pieces = hrs.map((h) => +one('snacks', h).lines[0].amount.split(' ')[0]);
const drinks = hrs.map((h) => 1 + h);
const fig1 = chart({
  title: 'Per adult: finger-food pieces and drinks by party length', xLabel: 'Party length (hours)', yLabel: 'Pieces or 250 ml servings',
  series: [{ name: 'Finger-food pieces (snacks party)', kind: 'line', x: hrs, y: pieces }, { name: 'Drinks (250 ml servings)', kind: 'line', x: hrs, y: drinks }],
  xDomain: [1, 12], yDomain: [0, 55], height: 260,
  desc: 'One adult needs 6 finger-food pieces for a 1 hour party, 18 for 4 hours and 50 for 12 hours, and 2 drinks for 1 hour rising by one each hour to 13.',
});
// Buffet mains per adult: the length factor is held between 0.8 and 1.4.
const mains = hrs.map((h) => Math.round(150 * Math.min(1.4, Math.max(0.8, 1 + 0.1 * (h - 3)))));
const check = hrs.map((h) => parseInt(one('buffet', h).lines[0].amount));
if (mains.some((m, i) => Math.abs(m - check[i]) > 1)) throw new Error('buffet mains do not match plan()');
const fig2 = chart({
  title: 'Buffet: cooked main per adult by party length', xLabel: 'Party length (hours)', yLabel: 'Cooked main (g)',
  series: [{ name: 'Main', kind: 'line', x: hrs, y: mains }], xDomain: [1, 12], yDomain: [0, 250], height: 240,
  desc: 'A buffet main is 150 grams per adult for 3 hours, never less than 120 grams for short events and never more than 210 grams for long ones.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'hours', figure(fig1, 'One adult guest run through the calculator\'s plan() for a snacks party of 1 to 12 hours, with no extra for seconds. Children count as 0.5 for food and 0.7 for drinks.'));
  md = inject(md, 'buffet', figure(fig2, 'Buffet mains per adult from plan(): 150 g at 3 hours, 10 % more or less for each hour longer or shorter, held between 120 g and 210 g.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
