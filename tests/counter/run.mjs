// Checks the counter's database reads (worker/index.ts). Cloudflare's free plan allows 5 million rows
// read a day, and every row a query looks at counts, so the counter must never scan the all-time table
// to answer a visitor: one scan to build the snapshot, then one row when it wakes up (2026-12-10).
// Runs the real Counter class on Node's built-in SQLite.
import { build } from 'esbuild';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'fibub-counter-'));
const out = join(dir, 'w.mjs');
await build({ entryPoints: [join(here, '../../worker/index.ts')], bundle: true, format: 'esm', platform: 'neutral', alias: { 'cloudflare:workers': join(here, 'stub.mjs') }, outfile: out, logLevel: 'error', tsconfigRaw: {} });
const { Counter } = await import(out);
rmSync(dir, { recursive: true, force: true });
const db = new DatabaseSync(':memory:');
const log = [];
const sql = { exec(q, ...a) { log.push(q); const st = db.prepare(q); if (/^\s*(SELECT)/i.test(q)) { const rows = st.all(...a); return { toArray: () => rows, [Symbol.iterator]: () => rows[Symbol.iterator]() }; } st.run(...a); return { toArray: () => [], [Symbol.iterator]: () => [][Symbol.iterator]() }; } };
const ctx = { storage: { sql, setAlarm() {}, transactionSync(f) { db.exec('BEGIN'); try { f(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } } };
let fail = 0; const check = (ok, m) => { console.log(`${ok ? 'ok  ' : 'FAIL'} counter: ${m}`); if (!ok) fail++; };
// Data from before the snapshot existed from before the change: 3000 pages already counted, no snapshot.
db.exec('CREATE TABLE IF NOT EXISTS counts (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)');
db.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)");
db.exec("INSERT INTO meta VALUES ('pages-v2','2026-11-20')");
const ins = db.prepare('INSERT INTO counts VALUES (?,?)'); ins.run('site', 1000); for (let i = 0; i < 3000; i++) ins.run(`p:/x${i}/`, i);
ins.run('u:tool-a', 5);
let c = new Counter(ctx, {});
const scans = () => log.filter((q) => /FROM counts/.test(q) && !/WHERE k = \?/.test(q)).length;
const r1 = await c.hit('/x5/');
check(r1.site === 1001 && r1.v === 6, `first hit sees stored + pending (${JSON.stringify(r1)})`);
check(scans() === 1, `one full scan to build the snapshot (${scans()})`);
for (let i = 0; i < 50; i++) await c.hit('/x7/');
await c.alarm();
const t = await c.totals();
check(t.site === 1051 && t.pages['/x7/'] === 57 && t.uses['tool-a'] === 5, 'totals include flushed hits');
await c.use('tool-a'); await c.top(new Map([['tool-a', '/x1/']]), 10);
check(scans() === 1, `no more scans after many hits, totals and top (${scans()})`);
check(db.prepare("SELECT n FROM counts WHERE k='site'").get().n === 1051, 'counts table written');
// Counter wakes up again (evicted): snapshot read as one row, no scan.
log.length = 0; c = new Counter(ctx, {});
const r2 = await c.hit('/x7/');
check(r2.site === 1052 && r2.v === 58 && scans() === 0, `wake-up uses the snapshot row, no scan (${JSON.stringify(r2)}, scans ${scans()})`);
const tt = await c.totals(); check(tt.uses['tool-a'] === 6, 'pending use flushed by totals');
// Snapshot from an earlier day is checked against the table once.
db.exec("UPDATE counts SET n = n + 100 WHERE k = 'site'"); // something wrote without the snapshot
const snap = JSON.parse(db.prepare("SELECT v FROM meta WHERE k='snapshot'").get().v); snap.day = '2000-01-01';
db.prepare("UPDATE meta SET v=? WHERE k='snapshot'").run(JSON.stringify(snap));
log.length = 0; c = new Counter(ctx, {});
const r3 = await c.peek(null);
check(r3.site === 1152 && scans() === 1, `old snapshot is rebuilt once (${r3.site}, scans ${scans()})`);
await c.peek(null); await c.hit(null); check(scans() === 1, 'and only once');
await c.hit('/x7/', 'google'); await c.hit(null, 'google'); await c.hit('/x7/', 'bing');
const d = await c.days('2000-01-01', '2100-01-01'); const dd = Object.values(d)[0];
check(dd.site > 0, 'days still work');
check(dd.sources.google === 2 && dd.sources.bing === 1 && !Object.keys(dd.pages).some((p) => /google|bing/.test(p)), `sources counted per day for the whole site only (${JSON.stringify(dd.sources)})`);
if (fail) { console.error(`${fail} counter check(s) failed`); process.exit(1); }
