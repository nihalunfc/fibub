// The share cards packed by scripts/card-packs.mjs and handed out by worker/index.ts (src/lib/cardpack.mjs).
// Runs the real Worker code with a stand-in for Cloudflare's file store and cache. No build needed.
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKS, packOf, readPack, staysFile, writePack } from '../src/lib/cardpack.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
let fail = 0; const check = (ok, m) => { console.log(`${ok ? 'ok  ' : 'FAIL'} card-packs: ${m}`); if (!ok) fail++; };

const all = readdirSync(join(root, 'public/og'), { recursive: true }).map((n) => `/og/${n.split('\\').join('/')}`).filter((p) => p.endsWith('.png') && !staysFile(p)).sort();
const size = new Map();
for (const p of all) size.set(packOf(p), (size.get(packOf(p)) ?? 0) + 1);
check(all.length > 3000 && size.size <= PACKS, `${all.length} cards go into ${size.size} packs`);
check(Math.max(...size.values()) < 4 * (all.length / PACKS), `cards are spread evenly (fullest pack holds ${Math.max(...size.values())})`);

// Every pack that holds one of these cards, made in memory as the build does.
const pic = (p) => new Uint8Array(readFileSync(join(root, 'public', p)));
const some = all.filter((_, i) => i % 400 === 0);
const store = new Map(some.map((p) => [packOf(p), writePack(all.filter((q) => packOf(q) === packOf(p)).map((q) => [q, pic(q)]))]));
check(readPack(store.get(packOf(some[0])).buffer, '/og/toString.png') === null, 'a card the pack does not have reads as null');

const dir = mkdtempSync(join(tmpdir(), 'fibub-cards-'));
await build({ entryPoints: [join(root, 'worker/index.ts')], bundle: true, format: 'esm', platform: 'neutral', alias: { 'cloudflare:workers': join(root, 'tests/counter/stub.mjs') }, outfile: join(dir, 'w.mjs'), logLevel: 'error' });
const kept = new Map(); let opened = 0;
globalThis.caches = { default: { match: async (r) => kept.get(r.url)?.clone(), put: async (r, res) => { kept.set(r.url, res); } } };
const worker = (await import(join(dir, 'w.mjs'))).default;
rmSync(dir, { recursive: true, force: true });
const env = { ASSETS: { fetch: async (r) => { const { pathname } = new URL(r.url ?? r); if (pathname.startsWith('/og/packs/')) opened++; const b = store.get(pathname); return b ? new Response(b) : new Response('not found', { status: 404 }); } } };
const wait = []; const ctx = { waitUntil: (p) => wait.push(p) };
const get = async (p, method = 'GET') => { const r = await worker.fetch(new Request(`https://fibub.com${p}`, { method }), env, ctx); await Promise.all(wait); return r; };

let same = 0;
for (const p of some) { const r = await get(p); if (r.status === 200 && r.headers.get('Content-Type') === 'image/png' && Buffer.from(await r.arrayBuffer()).equals(Buffer.from(pic(p)))) same++; }
check(same === some.length, `the Worker returns the exact picture (${same} of ${some.length})`);
const before = opened;
await get(`${some[0]}?v=2`);
check(opened === before, 'a second request comes from the cache, whatever is after the ?');
const head = await get(some[1], 'HEAD');
check(head.status === 200 && head.headers.get('Content-Type') === 'image/png' && !(await head.text()), 'HEAD answers 200 with no picture');
check((await get('/og/no-such-card.png')).status === 404 && ![...kept.keys()].some((k) => k.includes('no-such')), 'an unknown card is a 404 and is not cached');
if (fail) { console.log(`${fail} failed`); process.exit(1); }
