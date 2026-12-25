// Bundles the browser scripts of the tools with esbuild, before `astro build`, so Astro's own bundler
// (Rollup, inside Vite) never has to hold them. Rollup keeps every module's syntax tree in memory until
// it writes the bundle; with 2,000+ tools that took about 3.2 GB on top of the rest of the site and pushed
// the build to 6.7 GB of the 8 GB that Cloudflare's build machine has (2026-12-08). esbuild does the same
// job in a few hundred MB.
//
// How it fits together:
//   1. This script reads every src/tools/<id>/Tool.astro, takes out each plain <script> block and bundles
//      them all in one esbuild run (shared code split into chunks, heavy libraries still loaded by import()).
//      Output: .tooljs/_astro/t/*.js, plus .tooljs/map.json: "<id>:<hash of the script text>" -> file URL.
//   2. In the browser pass of `astro build`, the toolScripts() plugin in astro.config.mjs swaps each of those
//      script modules for a one-line `import "/_astro/t/<file>.js"` that Rollup leaves alone.
//   3. scripts/tool-js-finish.mjs copies .tooljs/_astro/t into dist and points each page straight at the
//      real file, dropping the one-line stubs.
// A script is left to Astro (and so works exactly as before) when it, or anything it reaches, uses a Vite-only
// feature: `?url`, `?worker`, `?raw` imports, import.meta.env/glob/url, CSS imports or astro: modules.
// The dev server is not affected: `astro dev` handles every script itself, as before.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const ROOT = resolve('.');
const TOOLS = join(ROOT, 'src/tools');
const OUT = join(ROOT, '.tooljs');
// Astro hands the build the script text with an inline source map comment added; leave that out.
export const scriptHash = (code) => createHash('sha1').update(code.replace(/\n\/\/# sourceMappingURL=\S*\s*$/, '').trim()).digest('hex').slice(0, 16);

/** Plain <script> blocks in an .astro file's template, in order (the ones Astro bundles). */
export function plainScripts(src) {
  const body = src.replace(/^---[\s\S]*?\n---/, '');
  const out = [];
  for (const m of body.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] ?? '';
    if (/is:inline|define:vars|\bsrc=|type=["'](?!module)/.test(attrs)) continue;
    if (/<!--/.test(body.slice(Math.max(0, m.index - 4), m.index))) continue;
    out.push(m[2]);
  }
  return out;
}

// Output files are named <entry>-<hash>.js (entries are <tool id>__<n>; chunks are c-<hash>.js).
const entryName = (out) => out.split('/').pop().replace(/-[A-Z0-9]+\.js$/i, '');

const VITE_ONLY = /(?:from|import)\s*\(?\s*['"](?:[^'"]+\?(?:url|worker|raw|inline|sharedworker)|astro:[^'"]*|[^'"]+\.css)['"]|import\.meta\.(?:env|glob|url|hot)/;

async function main() {
  const t0 = Date.now();
  rmSync(OUT, { recursive: true, force: true });
  const entries = new Map(); // entry name -> { id, hash, code, dir }
  for (const id of readdirSync(TOOLS)) {
    const file = join(TOOLS, id, 'Tool.astro');
    if (!existsSync(file)) continue;
    plainScripts(readFileSync(file, 'utf8')).forEach((code, i) => {
      if (!code.trim()) return;
      entries.set(`${id}__${i}`, { id, hash: scriptHash(code), code, dir: join(TOOLS, id) });
    });
  }
  const virt = {
    name: 'tool-scripts',
    setup(b) {
      b.onResolve({ filter: /^toolscript:/ }, (a) => ({ path: a.path.slice('toolscript:'.length), namespace: 'toolscript' }));
      b.onLoad({ filter: /.*/, namespace: 'toolscript' }, (a) => { const e = entries.get(a.path); return { contents: e.code, loader: 'ts', resolveDir: e.dir }; });
      // Vite-only imports: keep them out of the bundle so the first pass can see who uses them.
      b.onResolve({ filter: /\?|^astro:|\.css$/ }, (a) => ({ path: a.path, external: true }));
    },
  };
  const opts = (names) => ({
    entryPoints: names.map((n) => ({ in: `toolscript:${n}`, out: n })),
    bundle: true, splitting: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none',
    outdir: join(OUT, '_astro/t'), entryNames: '[name]-[hash]', chunkNames: 'c-[hash]', assetNames: 'a-[hash]',
    plugins: [virt], metafile: true, logLevel: 'silent',
    loader: { '.json': 'json', '.txt': 'text' },
    // As Vite does for the browser: packages that check the mode see production.
    define: { 'process.env.NODE_ENV': '"production"' },
  });

  // Pass 1 (nothing written): which input files does each entry reach, and are any of them Vite-only?
  const names = [...entries.keys()];
  const bad = new Set(names.filter((n) => VITE_ONLY.test(entries.get(n).code)));
  let first;
  try { first = await build({ ...opts(names.filter((n) => !bad.has(n))), write: false }); }
  catch (e) { console.error('tool-js: esbuild failed:', e.errors?.slice(0, 5).map((x) => `${x.location?.file ?? ''}: ${x.text}`).join('\n') ?? e); process.exit(1); }
  const outs = first.metafile.outputs;
  const flaggedInput = (p) => p.startsWith('toolscript:') || p.startsWith('(disabled):') ? false : !existsSync(p) ? true : VITE_ONLY.test(readFileSync(p, 'utf8'));
  const badInputs = new Set(Object.keys(first.metafile.inputs).filter((p) => flaggedInput(p)));
  const badOut = new Set(Object.entries(outs).filter(([, o]) => Object.keys(o.inputs).some((p) => badInputs.has(p)) || o.imports.some((i) => i.external)).map(([k]) => k));
  const reach = (k, seen = new Set()) => { if (seen.has(k)) return seen; seen.add(k); for (const i of outs[k]?.imports ?? []) if (!i.external) reach(i.path, seen); return seen; };
  for (const [k, o] of Object.entries(outs)) {
    if (!o.entryPoint?.startsWith('toolscript:')) continue;
    const name = entryName(k);
    if ([...reach(k)].some((x) => badOut.has(x))) bad.add(name);
  }
  if (process.env.TOOLJS_DEBUG) console.log('flagged inputs:', [...badInputs].join('\n'), '\nexternal-import outputs:', Object.entries(outs).filter(([, o]) => o.imports.some((i) => i.external)).length);
  const good = names.filter((n) => !bad.has(n));

  // Pass 2: bundle the good ones and write them.
  mkdirSync(OUT, { recursive: true });
  const res = await build({ ...opts(good), write: true });
  const map = {};
  for (const [k, o] of Object.entries(res.metafile.outputs)) {
    const e = o.entryPoint?.startsWith('toolscript:') ? entries.get(entryName(k)) : undefined;
    if (!e) continue; // a shared chunk, or a file loaded later by import()
    map[`${e.id}:${e.hash}`] = '/' + relative(OUT, join(ROOT, k)).split('\\').join('/');
  }
  writeFileSync(join(OUT, 'map.json'), JSON.stringify(map));
  const files = Object.keys(res.metafile.outputs).length;
  console.log(`tool-js: ${good.length} tool scripts bundled by esbuild into ${files} files, ${bad.size} left to Astro (Vite-only features), ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
