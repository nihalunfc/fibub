// Figure for src/blog/guides/keyword-density.md, made with the Keyword density tool's own code (src/lib/documents/keyword-density.ts: segments, checkTarget).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/keyword-density-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// The libs import siblings without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { segments, checkTarget, countPhrases } = await import('../../src/lib/documents/keyword-density.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/keyword-density.md', import.meta.url);

// Our made-up text: n words in total, k of them the two-word phrase "slow cooker" repeated, the rest filler words in sentences of ten.
const text = (n, k) => {
  const fill = n - 2 * k, units = [];
  let placed = 0;
  for (let i = 0; i < fill + k; i++) { const want = Math.round(((i + 1) * k) / (fill + k)); if (placed < want) { units.push('slow cooker'); placed++; } else units.push('word'); }
  return units.map((u, i) => (i % 8 === 7 || i === units.length - 1 ? u + '.' : u)).join(' ');
};
const lens = Array.from({ length: 40 }, (_, i) => 50 + i * 25); // 50 to 1025 words
const dens = (k) => lens.map((n) => checkTarget(segments(text(n, k)), 'slow cooker').pct);
const sample = 'Free online tools save time. A free online tool should be simple, and good free online tools work in your browser. Simple tools that run in your browser keep your text private.';
const sg = segments(sample);
console.log(JSON.stringify({ k5at200: checkTarget(segments(text(200, 5)), 'slow cooker'), k1at200: checkTarget(segments(text(200, 1)), 'slow cooker'), sample: [sg.flat().length, checkTarget(sg, 'free online'), countPhrases(sg, 2, true)[0], countPhrases(sg, 3, true)[0]] }));
const svg = chart({
  title: 'Density of a two-word phrase as the text grows', xLabel: 'Words in the text', yLabel: 'Density (%)',
  series: [2, 5, 10].map((k) => ({ name: k + ' mentions', kind: 'line', x: lens, y: dens(k) })),
  xDomain: [50, 1025], yDomain: [0, 12], hlines: [{ y: 3, text: '3%' }, { y: 0.5, text: '0.5%' }],
  desc: 'For a fixed number of mentions, density falls as the text gets longer; 5 mentions are about 2.5% at 200 words and 0.5% at 1000.', height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'length', figure(svg, 'A made-up text with the phrase "slow cooker" placed 2, 5 or 10 times in texts of 50 to 1025 words, measured by checkTarget(). The dashed lines are the tool\'s 0.5% and 3% rule-of-thumb bands, not a search-engine rule.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
}
