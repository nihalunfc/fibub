// Figure for src/blog/guides/config-converter.md, made with the Config converter's own writers (src/lib/dev/config.ts: dumpAs, parseAs).
// Run: node scripts/blog-figures/config-converter-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// config.ts imports './json' without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { dumpAs, parseAs } = await import('../../src/lib/dev/config.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/config-converter.md', import.meta.url);
// Our own made-up settings file: a few top-level keys, one nested table and a list of n workers.
const cfg = (n) => ({ name: 'shop-api', version: 3, debug: false, db: { host: 'db.local', port: 5432, pool: 10 }, workers: Array.from({ length: n }, (_, i) => ({ name: `worker-${i + 1}`, count: 2 })) });
const FMT = [['json', 'JSON'], ['yaml', 'YAML'], ['toml', 'TOML'], ['xml', 'XML']];
const ns = Array.from({ length: 20 }, (_, i) => i + 1);
const size = (f, n) => dumpAs(f, cfg(n)).length;

const ex = { name: 'shop-api', version: 3, debug: false, db: { host: 'db.local', port: 5432, pool: 10 }, workers: [{ name: 'web', count: 4 }, { name: 'jobs', count: 2 }] };
const table = FMT.map(([f, nm]) => { const s = dumpAs(f, ex); return { nm, lines: s.split('\n').length, chars: s.length }; });
const round = ['yaml', 'toml'].map((f) => [f, JSON.stringify(parseAs(f, dumpAs(f, ex))) === JSON.stringify(ex)]);
console.log(JSON.stringify({ table, round, at20: FMT.map(([f]) => size(f, 20)) }));

const fig = chart({
  title: 'The same settings, written in four formats', xLabel: 'Workers in the list', yLabel: 'Characters in the file',
  series: FMT.map(([f, nm]) => ({ name: nm, kind: 'line', x: ns, y: ns.map((n) => size(f, n)) })),
  xDomain: [1, 20], yDomain: [0, 1800], height: 280,
  desc: `File size against list length: at 20 workers YAML is ${size('yaml', 20)} characters, TOML ${size('toml', 20)}, JSON ${size('json', 20)} and XML ${size('xml', 20)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sizes', figure(fig, 'The example settings with 1 to 20 workers, written by the converter\'s own code. Indentation-based YAML stays smallest; XML repeats every key in a closing tag.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
