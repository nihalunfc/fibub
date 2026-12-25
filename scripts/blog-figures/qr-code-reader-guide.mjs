// Figure for src/blog/guides/qr-code-reader.md, made with the reader's own code
// (src/lib/qr/classify.ts: classify, linkWarnings). All addresses are made up (.example and documentation IP ranges).
// Run: node --experimental-transform-types scripts/blog-figures/qr-code-reader-guide.mjs
import fs from 'node:fs';
import { classify, linkWarnings } from '../../src/lib/qr/classify.ts';
import { chart, figure, inject } from './svg.mjs';

const BS = String.fromCharCode(92); // a backslash
const ART = new URL('../../src/blog/guides/qr-code-reader.md', import.meta.url);
const tests = [
  ['1', 'https://mybank.example@login-check.example/verify'],
  ['2', 'http://203.0.113.7/pay'],
  ['3', 'https://bit.ly/3xYzAbc'],
  ['4', 'https://secure.account.bank.login.example.net/'],
  ['A', 'https://www.example.com/menu'],
  ['B', 'https://shop.example.co.uk/'],
  ['C', 'http://203.0.113.9@xn--bnk-ema.example.bit.ly/'],
];
const rows = tests.map(([k, u]) => { const p = classify(u); return { k, host: p.host, warn: linkWarnings(p.url) }; });
for (const r of rows) console.log(r.k, r.host, r.warn.length, r.warn.map((w) => w.slice(0, 40)));
const w = classify('WIFI:T:WPA;S:Cafe' + BS + ';Corner;P:latte2026;H:true;;'); console.log(w.fields);
console.log('not shorteners:', ['https://notbit.ly/x', 'https://react.co/'].map((u) => linkWarnings(u).length), 'www.bit.ly:', linkWarnings('https://www.bit.ly/x').length);
const svg = chart({
  title: 'Cautions the reader shows for each test link', xLabel: 'Test link (see the list below the chart)', yLabel: 'Cautions shown',
  series: [{ name: 'Cautions', kind: 'dots', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.warn.length), size: 6 }],
  xTicks: rows.map((_, i) => i + 1), xFmt: (t) => rows[t - 1]?.k ?? '', xDomain: [0.5, rows.length + 0.5], yDomain: [0, 6], yTicks: [0, 1, 2, 3, 4, 5, 6], height: 230,
  desc: `Cautions per link: ${rows.map((r) => `${r.k} ${r.warn.length}`).join(', ')}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'warnings', figure(svg, 'How many plain-language cautions linkWarnings() gives for links 1 to 4 of the worked example, two ordinary links (A and B) and one made-up link that packs in every trick (C). Run in Node on the reader\'s own code.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
