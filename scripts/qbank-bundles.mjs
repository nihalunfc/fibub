// After `astro build`: make the question banks in dist/qbank fewer files (1,280 on 2026-12-22), because Cloudflare
// takes at most 20,000 files per deploy (see also scripts/kit-bundles.mjs). The source files in public/qbank stay
// as they are (the dev server, the build and the tests use them). Here, in dist:
//   1. A topic's own part files (adc-dac.more.gen.js and the like, imported by that topic only) go inside the
//      topic's file, which keeps its address. The learner always loaded them together, so nothing more is loaded.
//   2. Small topics of a bank share a bundle of at most 64 KB, <bank>/b-<hash>.js, exporting `topics` = { id: data }.
//      The bank's index.js says which bundle holds which topic (its `bundles` export, read by src/scripts/qbank.ts).
//      A topic that another file imports (the SAT live problems, for one) keeps its own file.
//   3. Helpers used by several files (_util.js, _make.js ...) stay separate, so every topic shares one copy.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, rmSync, statSync, existsSync } from 'node:fs';
import { join, resolve, relative, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = resolve('dist');
const QB = join(DIST, 'qbank');
const MAX = 64 * 1024;
if (!existsSync(QB)) { console.log('qbank-bundles: no dist/qbank'); process.exit(0); }

const jsIn = (dir) => readdirSync(dir, { recursive: true }).filter((n) => /\.m?js$/.test(n)).map((n) => join(dir, n)).sort();
const all = jsIn(QB);

// Who imports each question bank file (the lesson kit imports some too).
const SPEC = /(?:from\s*|import\s*\(\s*|import\s+)['"]((?:\.{1,2}\/|\/)[^'"?]+)['"]/g;
const importers = new Map(all.map((f) => [f, new Set()]));
for (const f of [...all, ...(existsSync(join(DIST, 'learn-kit')) ? jsIn(join(DIST, 'learn-kit')) : [])])
  for (const m of readFileSync(f, 'utf8').matchAll(SPEC)) importers.get(m[1][0] === '/' ? join(DIST, m[1]) : resolve(dirname(f), m[1]))?.add(f);

const isIndex = (f) => basename(f) === 'index.js';
// The topics each bank's index lists: pages load these by name, so they are never a part of another file.
const topicFiles = new Set();
for (const f of all.filter(isIndex)) for (const u of (await import(pathToFileURL(f).href)).default.units) for (const t of u.topics) topicFiles.add(join(dirname(f), `${t.id}.js`));
const isPart = (f) => { const by = [...importers.get(f)]; return !topicFiles.has(f) && by.length === 1 && by[0].startsWith(QB); };
const roots = all.filter((f) => !isPart(f) && !isIndex(f));

const bundle = async (contents, dir) => (await build({
  stdin: { contents, resolveDir: dir, loader: 'js', sourcefile: '_entry.js' },
  bundle: true, format: 'esm', target: 'es2022', minify: true, charset: 'utf8', legalComments: 'none', write: false, logLevel: 'warning',
  plugins: [{
    name: 'keep-shared', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => {
        if (a.kind === 'entry-point') return;
        const entry = a.path.startsWith('entry:');
        const p = entry ? a.path.slice(6) : resolve(a.resolveDir, a.path.split('?')[0]);
        // Shared code stays a separate file, loaded from its usual address.
        return entry || isPart(p) ? { path: p } : { path: '/' + relative(DIST, p).split('\\').join('/'), external: true };
      });
    },
  }],
})).outputFiles[0].text;

// All bundles are made from the untouched files first, then written.
const writes = new Map(), gone = new Set(all.filter(isPart));
for (const dir of new Set(roots.map((f) => dirname(f)))) {
  const files = roots.filter((f) => dirname(f) === dir);
  const index = join(dir, 'index.js');
  const small = [];
  for (const f of files) {
    const hasParts = all.some((p) => isPart(p) && importers.get(p).has(f));
    const code = hasParts ? await bundle(`export * from ${JSON.stringify('entry:' + f)};${/export\s+default|as default/.test(readFileSync(f, 'utf8')) ? `export { default } from ${JSON.stringify('entry:' + f)};` : ''}`, dir) : null;
    if (code) writes.set(f, code);
    const size = code ? Buffer.byteLength(code) : statSync(f).size;
    if (topicFiles.has(f) && importers.get(f).size === 0) small.push({ f, size });
  }
  const groups = [];
  let cur = [], size = 0;
  const close = () => { if (cur.length > 1) groups.push(cur); cur = []; size = 0; };
  for (const t of small) {
    if (cur.length && size + t.size > MAX) close();
    cur.push(t.f); size += t.size;
  }
  close();
  if (!groups.length) continue;
  const map = {};
  for (const g of groups) {
    const code = await bundle(g.map((f, i) => `import t${i} from ${JSON.stringify('entry:' + f)};`).join('\n')
      + `\nexport const topics = {${g.map((f, i) => `${JSON.stringify(basename(f, '.js'))}: t${i}`).join(', ')}};\n`, dir);
    const name = `b-${createHash('sha1').update(code).digest('hex').slice(0, 10)}.js`;
    writes.set(join(dir, name), code);
    for (const f of g) { map[basename(f, '.js')] = name; gone.add(f); writes.delete(f); }
  }
  writes.set(index, `${readFileSync(index, 'utf8')}\nexport const bundles = ${JSON.stringify(map)};\n`);
}
for (const [f, code] of writes) writeFileSync(f, code);
for (const f of gone) rmSync(f);
console.log(`qbank-bundles: ${all.length} question bank files packed into ${jsIn(QB).length}`);
