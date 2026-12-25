// Figure for src/blog/guides/baby-name-shortlist.md. The Baby name shortlist keeps its logic inside
// src/tools/baby-name-shortlist/Tool.astro, so the syllable estimate and ranking below are copied from it line for line
// (the page reads the surname and middle name from its boxes; here they are plain arguments).
// Run: node scripts/blog-figures/baby-name-shortlist-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/baby-name-shortlist.md', import.meta.url);
// --- copied from src/tools/baby-name-shortlist/Tool.astro ---
const V = 'aeiou';
const estimate = (name) => {
  const w = name.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 0;
  const isV = (i) => V.includes(w[i]) || (w[i] === 'y' && !(i + 1 < w.length && V.includes(w[i + 1])) );
  let c = 0, prev = false;
  for (let i = 0; i < w.length; i++) { const v = isV(i); if (v && !prev) c++; prev = v; }
  if (/[^aeiou]e$/.test(w) && c > 1 && !/[^aeiou]le$/.test(w)) c--;
  if (/(ia|io|eo|ua|uo)/.test(w) && !/tion|sion|cia|tia/.test(w)) c++;
  return Math.max(1, c);
};
const score = (n) => { const a = Number(n.a), b = Number(n.b); const r = [a, b].filter((x) => x >= 1 && x <= 5); return { sum: r.reduce((s, x) => s + x, 0), n: r.length, gap: r.length === 2 ? Math.abs(a - b) : 0 }; };
const rankList = (list) => list.map((n, i) => ({ n, i, s: score(n) })).filter((x) => x.n.name.trim() && x.s.n > 0).sort((x, y) => (y.s.sum / y.s.n - x.s.sum / x.s.n) || (x.s.gap - y.s.gap) || (x.i - y.i));
// --- end of copy ---
// A shortened form of flags() on the page (same three checks, shorter labels).
const flags = (name, sur, syl) => { const f = [], nm = name.toLowerCase(), s = sur.toLowerCase(); if (nm[nm.length - 1] === s[0]) f.push('runs into surname'); if (nm[0] === s[0]) f.push('same first letter'); if (syl === 1 && estimate(sur) === 1) f.push('one + one syllable'); return f; };

// Worked example: surname Patel, middle name James.
const list = [
  { name: 'Leo', a: '4', b: '4' }, { name: 'Elias', a: '5', b: '3' }, { name: 'Arjun', a: '3', b: '5' },
  { name: 'Theo', a: '5', b: '' }, { name: 'Owen', a: '4', b: '5' }, { name: 'Paul', a: '2', b: '3' },
];
for (const x of rankList(list)) console.log(`${x.n.name}: sum ${x.s.sum}, rated by ${x.s.n}, avg ${(x.s.sum / x.s.n).toFixed(2)}, gap ${x.s.gap}, syl ${estimate(x.n.name)}, initials ${x.n.name[0]}. J. P., flags ${flags(x.n.name, 'Patel', estimate(x.n.name)).join('; ')}`);

// Figure: the page's syllable estimate against a hand count, for 16 common names.
const names = [['Leo', 2], ['Noah', 2], ['Aria', 3], ['Olivia', 4], ['Isla', 2], ['Theo', 2], ['Zoe', 2], ['Chloe', 2], ['Grace', 1], ['Amelia', 4], ['Arjun', 2], ['Elias', 3], ['Owen', 2], ['Sophie', 2], ['Mateo', 3], ['Maya', 2]];
const est = names.map(([n]) => estimate(n));
const right = names.filter(([, h], i) => est[i] === h).length;
console.log(names.map(([n, h], i) => `${n} ${est[i]}/${h}`).join(' '), '| right', right, 'of', names.length);
const X = names.map((_, i) => i + 1);
const fig = chart({
  title: `Syllable estimate against a hand count (${right} of ${names.length} right)`, xLabel: 'Name', yLabel: 'Syllables',
  series: [{ name: 'Counted by hand', kind: 'dots', x: X, y: names.map(([, h]) => h), size: 6, colour: 'var(--c-tools)', opacity: 0.5 }, { name: 'Page estimate', kind: 'dots', x: X, y: est, size: 3, colour: 'var(--c-blog)' }],
  xTicks: X, xFmt: (t) => names[t - 1][0].slice(0, 3), xDomain: [0.5, 16.5], yDomain: [0, 5], yTicks: [0, 1, 2, 3, 4, 5], height: 250,
  desc: `The page's vowel-group rule against a hand count for 16 names: ${right} match. It misses ${names.filter(([, h], i) => est[i] !== h).map(([n, h], i) => n).join(', ')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'syllables', figure(fig, 'The syllable estimate copied from the Baby name shortlist page (count groups of vowels, drop a silent final e, add one for pairs like ia and eo) against a hand count. Where a small dot sits away from its big ring, type the right number in the Syllables box.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
