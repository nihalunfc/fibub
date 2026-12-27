// Pump prices (#T2386): the sums, the squares and the Worker's /api/fuel/ route. Run: node tests/pump-prices.mjs
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fillCost, mpgToL100, outcode, regionAt, squares, LAT_STEP, LON_STEP, UK } from '../src/lib/pump/prices.ts';

let fail = 0; const check = (ok, m) => { console.log(`${ok ? 'ok  ' : 'FAIL'} pump: ${m}`); if (!ok) fail++; };
const here = fileURLToPath(new URL('.', import.meta.url));
// The guide's worked example.
const a = fillCost(150, 40, 1, 8), b = fillCost(147, 40, 10, 8);
check(a.total.toFixed(2) === '60.31' && b.total.toFixed(2) === '61.86' && b.drive.toFixed(2) === '3.06', `worked example (${a.total}, ${b.total})`);
check(Math.abs(mpgToL100(40) - 7.062) < 0.001, '40 mpg (UK) is 7.06 L/100 km');
check(['SW1A 1AA', 'sw1a1aa', 'M1 1AA', 'M11AA', 'M11', 'h2x 1y4', 'H2X', 'Leeds'].map(outcode).join() === 'SW1A,SW1A,M1,M1,M11,H2X,H2X,', 'postcodes');
check(regionAt(51.5, -0.1) === 'uk' && regionAt(45.5, -73.6) === 'qc' && regionAt(43.65, -79.38) === null && regionAt(19, 72.8) === null, 'regions');
// Every square's 10-mile circle covers the square, so no station can fall between two of them.
let worst = 0;
for (let k = UK.a0; k <= UK.a1; k++) worst = Math.max(worst, Math.hypot((LAT_STEP / 2) * 111.32, (LON_STEP / 2) * 111.32 * Math.cos((k * LAT_STEP * Math.PI) / 180)));
check(worst < 16.09, `10 miles covers a square (corner at ${worst.toFixed(1)} km)`);
check(squares(51.5, -0.1, 16.1).length <= 12 && squares(51.5, -0.1, 16.1).includes('257_-1'), `at most 12 squares (${squares(51.5, -0.1, 16.1)})`);

const dir = mkdtempSync(join(tmpdir(), 'fibub-pump-')), out = join(dir, 'w.mjs');
await build({ entryPoints: [join(here, '../worker/index.ts')], bundle: true, format: 'esm', platform: 'neutral', alias: { 'cloudflare:workers': join(here, 'counter/stub.mjs') }, outfile: out, logLevel: 'error', tsconfigRaw: {} });
const worker = (await import(out)).default;
rmSync(dir, { recursive: true, force: true });
const calls = [], cache = new Map(), wait = [];
globalThis.caches = { default: { match: async (k) => cache.get(k.url)?.clone(), put: async (k, v) => { cache.set(k.url, v); } } };
let ok = true;
globalThis.fetch = async (u, o) => { calls.push([u, o]); return ok ? new Response('{"stations":[]}') : new Response('no', { status: 500 }); };
const get = async (p) => { const r = await worker.fetch(new Request('https://fibub.com' + p, { headers: { 'CF-Connecting-IP': '203.0.113.9', Cookie: 'x=1' } }), {}, { waitUntil: (x) => wait.push(x) }); await Promise.all(wait); return r; };
check((await get('/api/fuel/uk/257_-1')).status === 200 && calls[0][0] === 'https://fuelcosts.co.uk/api/stations?lat=51.50&lon=-0.15&radius=10&perPage=500&sort=distance', `square centre (${calls[0]?.[0]})`);
check(/fibub/.test(calls[0][1].headers['User-Agent']) && !/203\.0|x=1/.test(JSON.stringify(calls[0][1].headers)), 'names itself and passes nothing of the visitor on');
await get('/api/fuel/uk/257_-1?x=2'); check(calls.length === 1, 'a second visitor is answered from the cache');
check((await get('/api/fuel/qc')).status === 200 && calls.length === 2, 'Quebec');
for (const p of ['/api/fuel/uk/100_1', '/api/fuel/uk/257_-1/..%2f', '/api/fuel/us', '/api/fuel/uk/257_99']) check((await get(p)).status === 400, `${p} refused`);
check(calls.length === 2, 'bad addresses never reach a source');
ok = false; check((await get('/api/fuel/uk/260_-1')).status === 503 && !cache.has('https://fibub.com/api/fuel/uk/260_-1'), 'a failure is a 503 and is not kept');
const f = join(here, '../public/pump/places.json');
if (existsSync(f)) { const p = JSON.parse(readFileSync(f)); check(p.codes.SW1A && p.codes.H2X && p.codes.BT1 && p.towns.some((t) => t[0] === 'Leeds') && p.towns.some((t) => t[0] === 'Laval') && p.towns.every((t) => regionAt(t[1], t[2])), `place list (${Object.keys(p.codes).length} codes, ${p.towns.length} towns)`); } else check(false, 'public/pump/places.json is missing');
if (fail) { console.error(`${fail} pump check(s) failed`); process.exit(1); }
