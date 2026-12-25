// Figure for src/blog/guides/decision-matrix.md, made with the tool's own code (src/lib/decision-matrix.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/decision-matrix-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/decision-matrix.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const { emptyMatrix, evaluate, flipText } = await import('../../src/lib/decision-matrix.ts');
const ev = (qw) => { const m = emptyMatrix(); m.criteria[1].weight = String(qw); const r = evaluate(m); const g = (n) => r.ranked.find((x) => x.name === n).total; return { A: g('Option A'), B: g('Option B') }; };
const base = evaluate(emptyMatrix()); console.log('example', JSON.stringify(base.ranked.map((x) => [x.name, x.total, x.pct])), base.maxTotal, base.flips.map(flipText));
const W = Array.from({ length: 101 }, (_, i) => i / 10);
const A = W.map((w) => ev(w).A), B = W.map((w) => ev(w).B);
const svg = chart({
  title: 'Totals as the Quality weight changes', xLabel: 'Weight given to Quality (0 to 10)', yLabel: 'Total score',
  series: [{ name: 'Option A', kind: 'line', x: W, y: A }, { name: 'Option B', kind: 'line', x: W, y: B, dash: '5 4' }],
  xDomain: [0, 10], yDomain: [0, 160], vlines: [{ x: 3.25, text: 'tie at 3.25' }, { x: 4, text: 'now 4' }], height: 280,
  desc: `At Quality weight 4, A scores ${ev(4).A} and B ${ev(4).B}; they tie at 3.25; at weight 10 B leads ${ev(10).B} to ${ev(10).A}.`,
});
put('flip', svg, 'Option A and Option B totals from evaluate() with Cost 5 and Speed 2 held fixed and the Quality weight run from 0 to 10. They cross at 3.25, the same flip the tool reports. At the weight of 4 used in the example, B leads 75 to 72.');
