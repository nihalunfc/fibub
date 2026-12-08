// Figure for src/blog/guides/equation-solver.md, made with the Equation solver's own code (src/lib/everyday/equation-solver.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/equation-solver-guide.mjs
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// equation-solver.ts imports '../everyday/fraction-calculator' without an extension (fine for the site's bundler); let Node find the .ts file.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { solveText } = await import('../../src/lib/everyday/equation-solver.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/equation-solver.md', import.meta.url);
for (const [t, m] of [['2(x + 4) = 5x - 7'], ['2x^2 - 4x - 1 = 0'], ['3x + 2y = 16\nx - y = 2', 'cramer'], ['3x + 2y = 16\nx - y = 2'], ['x^2 + 4 = 0']]) console.log(JSON.stringify(solveText(t, m).answer));

// The garden-bed quadratic: the solver's two roots, on the curve y = 2x² − 4x − 1 (plain arithmetic).
const roots = solveText('2x^2 - 4x - 1 = 0').answer.map((a) => +a.split('≈')[1].trim().replace('−', '-'));
// And x² + 4: the curve never reaches zero, which is why the solver answers ±2i.
const X = Array.from({ length: 41 }, (_, i) => -1.5 + i * 0.1);
const fig = chart({
  title: 'Where the curves cross zero: the real roots', xLabel: 'x', yLabel: 'y',
  series: [
    { name: 'y = 2x² − 4x − 1', kind: 'line', x: X, y: X.map((x) => 2 * x * x - 4 * x - 1) },
    { name: 'y = x² + 4', kind: 'line', x: X, y: X.map((x) => x * x + 4), dash: '5 4' },
    { name: 'Roots from the solver', kind: 'dots', x: roots, y: roots.map(() => 0), size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [-1.5, 2.5], yDomain: [-4, 12], hlines: [{ y: 0 }], height: 280,
  desc: `The solver's roots of 2x² − 4x − 1 = 0, ${roots.join(' and ')}, sit where that curve crosses y = 0. The curve y = x² + 4 stays above zero, so its roots ±2i are complex.`,
});
console.log(roots);
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'roots', figure(fig, `The garden-bed equation and the complex-roots example drawn as curves. The dots are the two roots solveText() gave (about ${roots[0]} and ${roots[1]}), and they land exactly where the solid curve crosses zero. The dashed curve never reaches zero, so its roots (±2i) are not on the x-axis at all.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
