// Figures for src/blog/discoveries/monodontomerus-revised-key-couplets-renumbered-1-3-not-8-10.md, made with the
// maths of the Dichotomous key builder (src/lib/sci/dkey.ts: parseKey, checkKey).
// Run: node scripts/blog-figures/monodontomerus-revised-key-couplets-renumbered-1-3-not-8-10.mjs
import fs from 'node:fs';
import { parseKey, checkKey } from '../../src/lib/sci/dkey.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/monodontomerus-revised-key-couplets-renumbered-1-3-not-8-10.md', import.meta.url);

// The three replacement couplets of Chitty and Duran (2025), Biodivers. Data J. 13: e122993 (CC BY 4.0).
// Couplet numbers, lead order and destinations are the paper's; the character wordings are our own short
// paraphrases, because only the structure is being checked.
const PRINTED = `Title: Monodontomerus, the three replacement couplets as printed
1a. Propodeal depression narrowly triangular to the nucha ... 2
1b. Propodeal depression broadly rounded, V-shaped raised area present ... Monodontomerus tectus
2a. Body blue, mesepimeron corner without striation ... 3
2b. Body greenish-black, mesepimeron corner striated ... Monodontomerus verdigris
3a. Funicle segments wider than long, scutellum rim notched ... Monodontomerus dianthidii
3b. Funicle segments square, scutellum rim not notched ... Monodontomerus rhinokopia`;

// The same leads renumbered 8, 9, 10 as the paper's footnote instructs, destinations left exactly as printed.
const SPLICED = PRINTED.split('\n').slice(1).join('\n').replace(/^1/gm, '8').replace(/^2/gm, '9').replace(/^3/gm, '10');

const pP = parseKey(PRINTED), rP = checkKey(pP.key);
const pS = parseKey(SPLICED), rS = checkKey(pS.key);
const show = (label, p, r) => {
  console.log(`\n${label}: parse errors ${p.errors.length}, couplets ${p.key.couplets.size}, start ${p.key.start}, taxa ${r.taxa.length}, longest ${r.depth}, mean ${r.meanDepth}`);
  for (const i of r.issues) console.log(`  ${i.level}: ${i.text}`);
  for (const [t, ps] of r.paths) console.log(`  path ${t}: ${ps.map((q) => q.join(' ')).join(' | ')}`);
};
show('AS PRINTED', pP, rP);
show('SPLICED AS 8-10', pS, rS);

// ---- Figure 1: the structure the tool found, drawn from checkKey's own path list. ----
const W = 560, H = 250;
const paths = [...rP.paths.entries()].map(([taxon, ps]) => ({ taxon, path: ps[0] }));
paths.sort((a, b) => a.path.length - b.path.length);
// One row per couplet depth, one leaf per taxon, placed by the length of its path.
const rows = [1, 2, 3]; // couplet numbers in the order they are met
const yC = (i) => 54 + i * 54;
const xC = (i) => 120 + i * 96;
const out = [];
out.push(`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The three printed couplets as a tree: couplet 1 splits off Monodontomerus tectus, couplet 2 splits off M. verdigris, couplet 3 separates M. dianthidii from M. rhinokopia." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`);
out.push('<title>The printed couplets as a tree</title>');
out.push(`<text x="20" y="20" style="fill:var(--ink);font-weight:600;font-size:14px">The three printed couplets, as the key builder walks them</text>`);
for (const [i, n] of rows.entries()) {
  const x = xC(i), y = yC(i);
  // the b lead goes right to a taxon (except couplet 3, whose both leads are taxa)
  const leaf = paths.find((p) => p.path.length === i + 1 && p.path[i].endsWith('b'));
  out.push(`<line x1="${x}" x2="${x + 150}" y1="${y}" y2="${y}" style="stroke:var(--line);stroke-width:1.5"/>`);
  if (leaf) {
    out.push(`<text x="${x + 156}" y="${y + 4}" style="fill:var(--ink);font-style:italic">${leaf.taxon.replace('Monodontomerus', 'M.')}</text>`);
    out.push(`<text x="${x + 6}" y="${y - 7}" style="fill:var(--muted)">${n}b</text>`);
  }
  if (i < rows.length - 1) {
    out.push(`<line x1="${x}" x2="${x}" y1="${y}" y2="${yC(i + 1)}" style="stroke:var(--line);stroke-width:1.5"/>`);
    out.push(`<line x1="${x}" x2="${xC(i + 1)}" y1="${yC(i + 1)}" y2="${yC(i + 1)}" style="stroke:var(--line);stroke-width:1.5"/>`);
    out.push(`<text x="${x + 6}" y="${yC(i + 1) - 7}" style="fill:var(--muted)">${n}a</text>`);
  }
  out.push(`<circle cx="${x}" cy="${y}" r="13" style="fill:var(--bg);stroke:var(--c-blog);stroke-width:2"/>`);
  out.push(`<text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${n}</text>`);
}
// couplet 3's two taxa
{
  const x = xC(2), y = yC(2);
  const a = paths.find((p) => p.path.join(' ') === '1a 2a 3a'), b = paths.find((p) => p.path.join(' ') === '1a 2a 3b');
  out.push(`<line x1="${x}" x2="${x + 150}" y1="${y + 34}" y2="${y + 34}" style="stroke:var(--line);stroke-width:1.5"/>`);
  out.push(`<line x1="${x}" x2="${x}" y1="${y}" y2="${y + 34}" style="stroke:var(--line);stroke-width:1.5"/>`);
  out.push(`<text x="${x + 156}" y="${y + 38}" style="fill:var(--ink);font-style:italic">${(a ? a.taxon : '').replace('Monodontomerus', 'M.')}</text>`);
  out.push(`<text x="${x + 6}" y="${y + 27}" style="fill:var(--muted)">3a</text>`);
  void b; // 3b is drawn by the loop above as the "b" leaf of couplet 3
}
out.push(`<text x="20" y="${H - 14}" style="fill:var(--muted)">Longest path ${rP.depth} steps · mean ${rP.meanDepth} · ${rP.taxa.length} taxa · ${rP.issues.length} issues</text>`);
out.push(watermark(W, H));
out.push('</svg>');
const fig1 = figure(out.join(''), `Figure 1. The paper's three replacement couplets as the Dichotomous key builder walks them: ${rP.taxa.length} species key out, the longest path takes ${rP.depth} steps, and the tool finds no structural problem. Drawn from the tool's own path list; the character wordings are ours, the numbers and destinations are the paper's.`);

// ---- Figure 2: mean path length against number of taxa, for keys the tool itself reads. ----
// A ladder key splits one taxon off per couplet; a balanced key halves the remaining taxa each time.
function ladderKey(n) {
  // Couplet i sends lead a on to couplet i+1 and lead b to taxon Ti; the last couplet ends in two taxa.
  const L = [];
  for (let i = 1; i <= n - 1; i++) {
    L.push(`${i}a. x ... ${i === n - 1 ? `T${n - 1}` : String(i + 1)}`);
    L.push(`${i}b. y ... T${i === n - 1 ? n : i}`);
  }
  return L.join('\n');
}
function balancedKey(n) {
  // Breadth-first: each couplet splits its taxa in half, numbering new couplets in the order they are created.
  const lines = [];
  const queue = [[1, Array.from({ length: n }, (_, i) => `T${i + 1}`)]];
  let next = 2;
  while (queue.length) {
    const [num, taxa] = queue.shift();
    const half = Math.ceil(taxa.length / 2);
    for (const [tag, part] of [['a', taxa.slice(0, half)], ['b', taxa.slice(half)]]) {
      if (part.length === 1) lines.push(`${num}${tag}. z ... ${part[0]}`);
      else { const k = next++; lines.push(`${num}${tag}. z ... ${k}`); queue.push([k, part]); }
    }
  }
  return lines.join('\n');
}
const ns = [], ladder = [], balanced = [];
for (let n = 2; n <= 28; n++) {
  ns.push(n);
  ladder.push(checkKey(parseKey(ladderKey(n)).key).meanDepth);
  balanced.push(checkKey(parseKey(balancedKey(n)).key).meanDepth);
}
const at = (n) => ns.indexOf(n);
console.log('\nmean path, ladder vs balanced: n=4', ladder[at(4)], balanced[at(4)], ' n=27', ladder[at(27)].toFixed(2), balanced[at(27)].toFixed(2));
const fig2 = figure(chart({
  title: 'Mean steps to an answer, by key shape',
  xLabel: 'Species the key separates',
  yLabel: 'Mean steps to a name',
  desc: 'Mean path length against number of taxa for a ladder key and a balanced key, both read by the key builder. The printed Monodontomerus fragment sits at 4 taxa and 2.25 steps; a complete key to 27 species costs 13.96 steps as a ladder and 4.81 balanced.',
  series: [
    { name: 'Ladder (one species at a time)', x: ns, y: ladder },
    { name: 'Balanced (halve each time)', x: ns, y: balanced },
    { name: 'The printed fragment', x: [4], y: [ladder[at(4)]], kind: 'dots', size: 5, colour: 'var(--ink)' },
  ],
  vlines: [{ x: 27, text: '27 species', left: true }],
  xDomain: [2, 28],
}), `Figure 2. What a key's shape costs its reader. Both curves are mean path lengths the Dichotomous key builder measured on keys the script generated and the tool then read. The paper's fragment (black dot) separates 4 species in 2.25 steps on average; a full ladder to all 27 would average ${ladder[at(27)].toFixed(2)}, a balanced key ${balanced[at(27)].toFixed(2)}.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tree', fig1);
md = inject(md, 'steps', fig2);
fs.writeFileSync(ART, md);
console.log('\nwrote figures, sizes', fig1.length, fig2.length);
