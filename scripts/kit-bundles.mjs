// After `astro build`: pack the lesson-kit figure files in dist/learn-kit (each course's figs/ folder and the
// shared viz/ folder) into a few bundles per folder, so a deploy has far fewer files. Cloudflare takes at most
// 20,000 files per deploy and fibub reached about 18,200 on 2026-12-08, 2,600 of them single figures.
//
// The source files in public/learn-kit stay as they are (the dev server and the tests use them). Here, in dist:
//   - a figure is a .js file in a figs/ or viz/ folder that no other kit file imports;
//   - figures are packed in name order (so a chapter's figures share a bundle) into bundles of about 64 KB,
//     <folder>/b-<hash>.js, each exporting `figs` = { name: module };
//   - anything a figure imports (kit.js, the course's libraries, helpers like _math.js) stays a separate file
//     at its own address, so every figure still shares one copy of it;
//   - <folder>/_bundles.js says which bundle holds which figure, and the single figure files are removed.
// public/learn-kit/lesson-kit.js reads _bundles.js and falls back to the single file when there is none.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, rmSync, statSync, existsSync } from 'node:fs';
import { join, resolve, relative, dirname, basename } from 'node:path';

const DIST = resolve('dist');
const KIT = join(DIST, 'learn-kit');
const MAX = 64 * 1024;
if (!existsSync(KIT)) { console.log('kit-bundles: no dist/learn-kit'); process.exit(0); }

const allJs = [];
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) allJs.push(p); } };
walk(KIT);

// Every kit file that another kit file imports (by a relative path) must stay where it is.
const imported = new Set();
const SPEC = /(?:from\s*|import\s*\(\s*|import\s+)['"](\.{1,2}\/[^'"?]+)['"]/g;
for (const f of allJs) for (const m of readFileSync(f, 'utf8').matchAll(SPEC)) imported.add(resolve(dirname(f), m[1]));

const folders = [...new Set(allJs.map((f) => dirname(f)))].filter((d) => basename(d) === 'figs' || d === join(KIT, 'viz'));
let before = 0, after = 0;
for (const dir of folders) {
  const leaves = readdirSync(dir).filter((n) => n.endsWith('.js') && !n.startsWith('_bundles') && !n.startsWith('b-'))
    .map((n) => join(dir, n)).filter((p) => !imported.has(p)).sort();
  if (leaves.length < 2) continue;
  const groups = [];
  let cur = [], size = 0;
  for (const p of leaves) {
    const s = statSync(p).size;
    if (cur.length && size + s > MAX) { groups.push(cur); cur = []; size = 0; }
    cur.push(p); size += s;
  }
  if (cur.length) groups.push(cur);
  const map = {};
  await Promise.all(groups.map(async (g) => {
    const inGroup = new Set(g);
    const names = g.map((p) => basename(p, '.js'));
    const entry = g.map((p, i) => `import * as m${i} from ${JSON.stringify('./' + basename(p))};`).join('\n') +
      `\nexport const figs = {${names.map((n, i) => `${JSON.stringify(n)}: m${i}`).join(', ')}};\n`;
    const res = await build({
      stdin: { contents: entry, resolveDir: dir, loader: 'js', sourcefile: '_entry.js' },
      bundle: true, format: 'esm', target: 'es2022', minify: true, keepNames: true, legalComments: 'none', write: false,
      logLevel: 'silent',
      plugins: [{
        name: 'keep-shared', setup(b) {
          b.onResolve({ filter: /.*/ }, (a) => {
            if (a.kind === 'entry-point') return;
            const p = resolve(a.resolveDir, a.path.split('?')[0]);
            if (inGroup.has(p)) return { path: p };
            // Shared code stays a separate file, loaded from its usual address.
            return { path: '/' + relative(DIST, p).split('\\').join('/'), external: true };
          });
        },
      }],
    });
    const code = res.outputFiles[0].text;
    const file = `b-${createHash('sha1').update(code).digest('hex').slice(0, 10)}.js`;
    writeFileSync(join(dir, file), code);
    for (const n of names) map[n] = file;
  }));
  writeFileSync(join(dir, '_bundles.js'), `export default ${JSON.stringify(map)};\n`);
  for (const p of leaves) rmSync(p);
  before += leaves.length; after += groups.length + 1;
}
console.log(`kit-bundles: ${before} figure files packed into ${after} files (bundles plus one _bundles.js per folder)`);
