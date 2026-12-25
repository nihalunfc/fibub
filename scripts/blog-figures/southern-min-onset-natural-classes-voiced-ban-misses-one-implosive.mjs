// Figures for src/blog/discoveries/southern-min-onset-natural-classes-voiced-ban-misses-one-implosive.md,
// made with the maths of the IPA feature matrix (src/lib/sci/ipafeatures.ts + src/lib/sci/ipa.ts).
// Run: node scripts/blog-figures/southern-min-onset-natural-classes-voiced-ban-misses-one-implosive.mjs
import fs from 'node:fs';
import { parseSegments, minimalSets, specText, FEATURES } from '../../src/lib/sci/ipafeatures.ts';
import { figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/southern-min-onset-natural-classes-voiced-ban-misses-one-implosive.md', import.meta.url);

// The fifteen syllable onsets the paper lists for Southern Min (Huang 2026, J. World Languages 12(2), CC BY 4.0).
// Affricates are written with the tie bar, which is what the tool needs.
const INV = 'p pʰ ɓ t tʰ ɗ k kʰ ɠ t͡s t͡sʰ s z ħ ʔ';
const { segs, unknown } = parseSegments(INV);
if (unknown.length || segs.length !== 15) throw new Error('inventory did not parse: ' + JSON.stringify({ unknown, n: segs.length }));
const bundles = segs.map((s) => s.f);
const label = (s) => s.text.normalize('NFC');
const idx = (t) => segs.findIndex((s) => s.text.normalize('NFD') === t.normalize('NFD'));

// Every set of onsets the paper names, plus the gap its own word list implies.
const CLASSES = [
  ['alveolars', 't tʰ ɗ s z t͡s t͡sʰ'],
  ['labials', 'p pʰ ɓ'],
  ['voiceless unaspirated stops', 'p t k'],
  ['voiceless aspirated stops', 'pʰ tʰ kʰ'],
  ['all aspirates', 'pʰ tʰ kʰ t͡sʰ'],
  ['implosives', 'ɓ ɗ ɠ'],
  ['all voiced onsets', 'ɓ ɗ ɠ z'],
  ['affricates', 't͡s t͡sʰ'],
  ['sibilants', 't͡s t͡sʰ s z'],
  ['fricatives', 's z ħ'],
  ['the gap before /ŋ̩/', 'ɓ ɠ z'],
];
const results = CLASSES.map(([name, set]) => {
  const chosen = set.split(' ').map(idx);
  if (chosen.some((i) => i < 0)) throw new Error('unparsed segment in ' + name);
  const r = minimalSets(bundles, chosen, 8);
  return {
    name, members: set.split(' ').map((t) => label(segs[idx(t)])),
    size: chosen.length, natural: r.natural,
    smallest: r.sets.length ? Math.min(...r.sets.map((s) => s.length)) : null,
    specs: r.sets.map(specText), extra: r.extra.map((i) => label(segs[i])),
  };
});

// ---- Figure 1: the feature matrix itself, over the features that carry the work for these fifteen onsets.
// (All 18 varying features are listed in the console output; the figure shows the ten the article argues from,
// so the SVG stays small enough for a blog page.)
const varying = FEATURES.filter((f) => new Set(bundles.map((b) => b[f])).size > 1);
const keep = ['consonantal', 'continuant', 'delayed release', 'voice', 'spread glottis', 'constricted glottis', 'labial', 'coronal', 'strident', 'dorsal'];
const cw = 30, rh = 17, left = 150, top = 46;
const W = left + cw * segs.length + 14, H = top + rh * keep.length + 32;
const g = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The distinctive feature matrix the IPA feature matrix derives for the fifteen Southern Min syllable onsets, over ten features that tell them apart." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:12px system-ui,sans-serif">`];
g.push('<title>Southern Min onsets: the features that separate them</title>');
g.push(`<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Southern Min onsets: the features that separate them</text>`);
g.push(`<g text-anchor="middle" style="fill:var(--ink);font-weight:600">${segs.map((s, i) => `<text x="${left + cw * i + cw / 2}" y="${top - 8}">${label(s)}</text>`).join('')}</g>`);
g.push(keep.map((_, r) => (r % 2 === 0 ? `<rect x="8" y="${top + rh * r}" width="${W - 22}" height="${rh}" style="fill:var(--line);opacity:.35"/>` : '')).join(''));
g.push(`<g text-anchor="end" style="fill:var(--muted)">${keep.map((f, r) => `<text x="${left - 8}" y="${top + rh * r + 12}">${f}</text>`).join('')}</g>`);
const cell = (want) => keep.map((f, r) => segs.map((s, i) => (s.f[f] === want ? `<text x="${left + cw * i + cw / 2}" y="${top + rh * r + 12}">${want === '-' ? '−' : want}</text>` : '')).join('')).join('');
g.push(`<g text-anchor="middle" style="fill:var(--ink)">${cell('+')}${cell('-')}</g>`);
g.push(`<g text-anchor="middle" style="fill:var(--muted);opacity:.45">${cell('0')}</g>`);
g.push(watermark(W, H));
g.push('</svg>');
const fig1 = g.join('');

// ---- Figure 2: which onsets the paper's rule bans before a syllabic nasal, and which its word list bans.
const banned = new Set(['ɓ', 'ɠ', 'z']);                       // the three missing from its list of twelve
const voiced = new Set(segs.filter((s) => s.f.voice === '+').map(label));  // what [+voice] picks out
const cw2 = 32, W2 = 150 + cw2 * segs.length + 14, H2 = 150;
const h = [`<svg class="blog-fig" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="For each of the fifteen onsets, whether the feature [+voice] bans it before a syllabic nasal and whether the paper's own word list bans it. The two agree on fourteen onsets and disagree only on the implosive d." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:12px system-ui,sans-serif">`];
h.push('<title>Banned before a syllabic nasal: rule against word list</title>');
h.push(`<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Banned before a syllabic nasal: rule against word list</text>`);
segs.forEach((s, i) => h.push(`<text x="${150 + cw2 * i + cw2 / 2}" y="44" text-anchor="middle" style="fill:var(--ink);font-weight:600">${label(s)}</text>`));
[['the rule: [+voice]', (t) => voiced.has(t), 'var(--c-blog)'], ['the word list', (t) => banned.has(t), 'var(--c-tools)']].forEach(([name, test, colour], r) => {
  const y = 58 + r * 30;
  h.push(`<text x="142" y="${y + 16}" text-anchor="end" style="fill:var(--muted)">${name}</text>`);
  segs.forEach((s, i) => {
    const on = test(label(s)), cx = 150 + cw2 * i + cw2 / 2;
    h.push(on
      ? `<rect x="${cx - 10}" y="${y}" width="20" height="20" rx="4" style="fill:${colour}"/><text x="${cx}" y="${y + 15}" text-anchor="middle" style="fill:var(--bg);font-weight:600">✕</text>`
      : `<rect x="${cx - 10}" y="${y}" width="20" height="20" rx="4" style="fill:none;stroke:var(--line)"/>`);
  });
});
const dis = segs.filter((s) => voiced.has(label(s)) !== banned.has(label(s))).map(label);
h.push(`<text x="8" y="134" style="fill:var(--muted)">✕ = banned. They disagree on one onset only: ${dis.join(', ')}.</text>`);
h.push(watermark(W2, H2));
h.push('</svg>');
const fig2 = h.join('');

console.log(JSON.stringify({
  parsed: segs.map(label), varyingFeatures: varying, shownInFigure: keep,
  results, disagreement: dis,
  voiced: [...voiced], banned: [...banned],
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'matrix', figure(fig1, `Figure 1. The feature values the IPA feature matrix derives for the paper's fifteen onsets, over ten of the eighteen features that are not the same for all of them. A dim 0 means the feature does not apply. Every class the paper names is a block of this grid; one gap in its data is not.`));
  md = inject(md, 'ban', figure(fig2, 'Figure 2. Which onsets are banned before a syllabic nasal: the feature class [+voice], which is what the paper’s rule says, against the three onsets missing from its own list of the twelve that occur. They differ on the implosive /ɗ/ alone.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
