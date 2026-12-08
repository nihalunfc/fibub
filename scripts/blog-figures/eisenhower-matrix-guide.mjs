// Figure for src/blog/guides/eisenhower-matrix.md, made with the tool's own code (src/lib/eisenhower-matrix.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/eisenhower-matrix-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/eisenhower-matrix.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const { quadOf, counts, asText, QUADS } = await import('../../src/lib/eisenhower-matrix.ts');
const tf = [[true, true], [false, true], [true, false], [false, false]];
console.log('quads', tf.map(([u, i]) => quadOf(u, i)).join(','), JSON.stringify(counts(tf.map(([u, i]) => ({ text: 'x', q: quadOf(u, i) })))));
const mk = (n) => Array.from({ length: n }, (_, i) => ({ text: `Task number ${String(i + 1).padStart(2, '0')} xxxx`, q: QUADS[i % 4].id }));
const N = Array.from({ length: 41 }, (_, i) => i);
const len = N.map((n) => asText(mk(n)).length);
console.log('text length', len[0], len[40], ((len[40] - len[4]) / 36).toFixed(1));
const svg = chart({
  title: 'Length of the Copy as text output', xLabel: 'Tasks in the matrix (spread over the four boxes)', yLabel: 'Characters copied',
  series: [{ name: 'asText()', kind: 'line', x: N, y: len }],
  xDomain: [0, 40], yDomain: [0, 1400], height: 280,
  desc: `With no tasks the copied text is ${len[0]} characters of box headings; with 40 tasks it is ${len[40]} characters.`,
});
put('copy', svg, 'The text asText() builds for 0 to 40 tasks of about 20 characters each, shared evenly between the four boxes. The empty matrix already costs about ' + len[0] + ' characters of headings and "(none)" lines; each task then adds its own text plus a dash, a space and a line break.');
