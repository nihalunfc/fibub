// fibub's only server code: public view and use counters, and the share cards that link previews show
// (/og/, kept many to a file: see src/lib/cardpack.mjs). Everything else on the site is plain static
// files, served by Cloudflare straight from dist/ without running this script.
//
// What it stores: counts and nothing else. Page views for the whole site, page views for each page
// of the site (by its address, such as /money/budget-calculator/), and uses for each tool. Each is
// kept as a total per day (UTC) and as an all-time total. Weeks, months and years are added up from
// the days. Each view also adds to a whole-site total per day for where the visit came from, as one
// word from a fixed list (google, bing, chatgpt, reddit, direct, ...: src/lib/sources.mjs); the page
// works the word out and sends only that. No IP address, cookie, visitor ID, time of day, browser or anything else about the
// visitor is kept, so a count can never be traced back to anyone, and nobody can be recognised when
// they come back. The one thing read is the browser's name (User-Agent), checked on the spot and then
// dropped, so crawlers, link previews and scripts are not counted (src/lib/bots.mjs); they get the
// current numbers back without adding to them.
//
// Routes (the only ones that reach this script, see run_worker_first in wrangler.jsonc):
//   POST /api/hit   {"p": "<page address>", "t": "<tool id>"?, "s": "<source word>"?}  one page view; returns the counts to show
//   POST /api/use   {"t": "<tool id>"}                          one use of a tool
//   GET  /api/top                                               the 10 most used tools with their views and uses
//   GET  /api/counts                                            all-time totals for every page and tool (the
//        whole list, so only the stats page and the daily export ask for it; never once per page view)
//   GET  /api/days?from=YYYY-MM-DD&to=YYYY-MM-DD                daily totals (up to 62 days per call);
//        a GitHub Action copies these into the public repo every day (data/views/)
//   GET  /og/<name>.png                                        one share card; nothing is counted or kept
//   GET  /api/prices                                            today's gold, silver, platinum and palladium spot
//        prices and currency rates for the Collecting tools. The Worker fetches a public, CC0-licensed daily
//        rate file (github.com/fawazahmed0/exchange-api); nothing about the visitor is sent or kept.
//   GET  /api/fuel/qc, /api/fuel/uk/<square>                    live pump prices for Pump prices (#T2386): Quebec's
//        official station file, or one square (about 22 by 21 km) of the UK's Fuel Finder prices through the public
//        API of fuelcosts.co.uk. Passed on as they are; the services see only fibub's Worker, never the visitor.
//
// The counts live in one Durable Object with its own small SQLite database. Cloudflare creates it on
// the first deploy from the migration in wrangler.jsonc, so there is nothing to set up by hand.
// New counts are held in memory for up to 10 seconds and then written in one go, which keeps the
// database writes low however busy the site gets.
//
// Reads are metered too (rows_read: 5 million a day on the free plan), and every row a query looks at
// counts. The all-time table has a row per page and per tool (thousands), so it is never scanned to
// answer a visitor. The all-time totals are also kept as one saved snapshot row (meta 'snapshot'),
// read once when the counter wakes up and then kept in memory; each write updates it in the same
// transaction. It is checked against a full scan of the table at most once a day (UTC), in case
// anything wrote to the table without it. /api/counts, /api/top and /api/days are also cached at
// Cloudflare's edge for a few minutes, so most of those requests never reach the counter at all.
import { DurableObject } from 'cloudflare:workers';
import { isBotUA } from '../src/lib/bots.mjs';
import { packOf, readPack } from '../src/lib/cardpack.mjs';
import { LAT_STEP, LON_STEP, UK } from '../src/lib/pump/prices';
import { SOURCES } from '../src/lib/sources.mjs';
const SOURCE_SET = new Set(SOURCES);

interface Env {
  ASSETS: Fetcher;
  COUNTER: DurableObjectNamespace<Counter>;
}

type Hit = { site: number; v?: number };
type Totals = { site: number; pages: Record<string, number>; uses: Record<string, number>; sources: Record<string, number> };
type DayRows = Record<string, Totals>;

const FLUSH_MS = 10_000;
const today = () => new Date().toISOString().slice(0, 10);

export class Counter extends DurableObject<Env> {
  sql: SqlStorage;
  // Counts not yet written: "<day>\t<key>" -> n, and the same added up per key for the all-time total.
  pendingDays = new Map<string, number>();
  pendingAll = new Map<string, number>();
  flushSoon = false;
  // All-time totals as written to the database, and the UTC day they were last checked against it.
  snap: Map<string, number> | null = null;
  snapDay = '';

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    // Keys: "site", "p:<page address>", "u:<tool id>", "r:<source word>" (and "v:<tool id>" from before pages were counted).
    this.sql.exec('CREATE TABLE IF NOT EXISTS counts (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS days (d TEXT NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (d, k)) WITHOUT ROWID');
    this.sql.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)');
  }

  private add(k: string) {
    const dk = `${today()}\t${k}`;
    this.pendingDays.set(dk, (this.pendingDays.get(dk) ?? 0) + 1);
    this.pendingAll.set(k, (this.pendingAll.get(k) ?? 0) + 1);
    if (this.pendingDays.size > 2000) this.flush();
    else if (!this.flushSoon) { this.flushSoon = true; void this.ctx.storage.setAlarm(Date.now() + FLUSH_MS); }
  }
  // The all-time totals: one row read when the counter wakes up, one full scan a day at most.
  private stored(): Map<string, number> {
    if (this.snap && this.snapDay === today()) return this.snap;
    if (!this.snap) {
      const row = this.sql.exec<{ v: string }>('SELECT v FROM meta WHERE k = ?', 'snapshot').toArray()[0];
      if (row) {
        try {
          const o = JSON.parse(row.v) as { day: string; n: Record<string, number> };
          this.snap = new Map(Object.entries(o.n));
          this.snapDay = o.day;
        } catch { /* rebuilt below */ }
      }
    }
    if (!this.snap || this.snapDay !== today()) this.rebuild();
    return this.snap!;
  }
  private rebuild() {
    const m = new Map<string, number>();
    for (const { k, n } of this.sql.exec<{ k: string; n: number }>('SELECT k, n FROM counts')) m.set(k, n);
    this.snap = m;
    this.snapDay = today();
    this.saveSnap();
  }
  private saveSnap() {
    const v = JSON.stringify({ day: this.snapDay, n: Object.fromEntries(this.snap!) });
    this.sql.exec('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'snapshot', v);
  }
  private total(k: string): number {
    return (this.stored().get(k) ?? 0) + (this.pendingAll.get(k) ?? 0);
  }
  private flush() {
    if (!this.pendingDays.size) return;
    const snap = this.stored();
    const days = this.pendingDays, all = this.pendingAll;
    this.pendingDays = new Map(); this.pendingAll = new Map();
    this.ctx.storage.transactionSync(() => {
      for (const [dk, n] of days) {
        const [d, k] = dk.split('\t');
        this.sql.exec('INSERT INTO days (d, k, n) VALUES (?, ?, ?) ON CONFLICT(d, k) DO UPDATE SET n = n + excluded.n', d, k, n);
      }
      for (const [k, n] of all) {
        this.sql.exec('INSERT INTO counts (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n', k, n);
        snap.set(k, (snap.get(k) ?? 0) + n);
      }
      this.saveSnap();
    });
  }
  async alarm() {
    this.flushSoon = false;
    this.flush();
  }

  // Before pages were counted, tool pages were counted by tool id ("v:<id>"). Copy those all-time
  // totals onto the tool page's address, once. The old rows stay, so a preview build that shares
  // this storage cannot blank the counts shown by the live site before the change is merged.
  async migrate(toolPaths: Record<string, string>) {
    if (this.sql.exec('SELECT 1 FROM meta WHERE k = ?', 'pages-v2').toArray().length) return;
    this.ctx.storage.transactionSync(() => {
      for (const { k, n } of this.sql.exec<{ k: string; n: number }>("SELECT k, n FROM counts WHERE k LIKE 'v:%'").toArray()) {
        const path = toolPaths[k.slice(2)];
        if (!path) continue;
        this.sql.exec('INSERT INTO counts (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n', `p:${path}`, n);
      }
      this.sql.exec('INSERT INTO meta (k, v) VALUES (?, ?)', 'pages-v2', today());
    });
    this.snap = null;
    this.rebuild();
  }

  async hit(path: string | null, source: string | null = null): Promise<Hit> {
    this.add('site');
    if (path) this.add(`p:${path}`);
    if (source) this.add(`r:${source}`);
    return path ? { site: this.total('site'), v: this.total(`p:${path}`) } : { site: this.total('site') };
  }
  // A bot's view or use adds nothing; it only gets the current numbers back.
  async peek(path: string | null): Promise<Hit> {
    return path ? { site: this.total('site'), v: this.total(`p:${path}`) } : { site: this.total('site') };
  }
  async use(tool: string, count = true): Promise<number> {
    if (count) this.add(`u:${tool}`);
    return this.total(`u:${tool}`);
  }

  private static put(t: Totals, k: string, n: number) {
    if (k === 'site') t.site = n;
    else if (k.startsWith('p:')) t.pages[k.slice(2)] = n;
    else if (k.startsWith('u:')) t.uses[k.slice(2)] = n;
    else if (k.startsWith('r:')) t.sources[k.slice(2)] = n;
  }
  async totals(): Promise<Totals> {
    this.flush();
    const out: Totals = { site: 0, pages: {}, uses: {}, sources: {} };
    const m = this.stored();
    for (const k of [...m.keys()].sort()) Counter.put(out, k, m.get(k)!);
    return out;
  }
  // The most used tools: ranked by uses, then by page views. Counts only, from the running totals.
  async top(toolPaths: Map<string, string>, n: number): Promise<{ t: string; v: number; u: number }[]> {
    const { pages, uses } = await this.totals();
    const rows: { t: string; v: number; u: number }[] = [];
    for (const [t, path] of toolPaths) rows.push({ t, v: pages[path] ?? 0, u: uses[t] ?? 0 });
    return rows.filter((r) => r.u > 0 || r.v > 0).sort((a, b) => b.u - a.u || b.v - a.v || a.t.localeCompare(b.t)).slice(0, n);
  }
  async days(from: string, to: string): Promise<DayRows> {
    this.flush();
    const out: DayRows = {};
    for (const { d, k, n } of this.sql.exec<{ d: string; k: string; n: number }>('SELECT d, k, n FROM days WHERE d >= ? AND d <= ? ORDER BY d, k', from, to)) {
      Counter.put((out[d] ??= { site: 0, pages: {}, uses: {}, sources: {} }), k, n);
    }
    return out;
  }
}

// Only real pages and tools are counted, so nobody can fill the database with made-up names. The
// lists come from the site's own /pages.json (written by scripts/list-pages.mjs at build time) and
// are kept for a few minutes per Worker instance.
type Known = { pages: Set<string>; tools: Map<string, string>; at: number };
let known: Known | null = null;
let migrated = false;
async function site(env: Env, url: URL, counter: DurableObjectStub<Counter>): Promise<Known> {
  if (known && Date.now() - known.at < 5 * 60_000) return known;
  try {
    const res = await env.ASSETS.fetch(new URL('/pages.json', url));
    const data = (await res.json()) as { pages: string[]; tools: Record<string, string> };
    known = { pages: new Set(data.pages), tools: new Map(Object.entries(data.tools)), at: Date.now() };
    if (!migrated) { await counter.migrate(data.tools); migrated = true; }
  } catch {
    known = { pages: known?.pages ?? new Set(), tools: known?.tools ?? new Map(), at: Date.now() };
  }
  return known;
}

const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'Access-Control-Allow-Origin': '*' },
  });
const isDay = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

// Answers to GET requests that are the same for everyone are kept in Cloudflare's edge cache for as
// long as their Cache-Control says, so repeat requests are answered without waking the counter. Callers
// pass an address holding only the parts the answer depends on: made-up extras (?x=1, ?x=2, ...) would
// otherwise each miss the cache and read the database again.
async function edge(req: Request, ctx: ExecutionContext, make: () => Promise<Response>): Promise<Response> {
  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(req.url, { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;
  const res = await make();
  if (res.ok) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

async function readBody(req: Request): Promise<{ p?: unknown; t?: unknown; s?: unknown }> {
  try { return ((await req.json()) as { p?: unknown; t?: unknown; s?: unknown }) ?? {}; } catch { return {}; }
}

// Metal spot prices and currency rates for the Collecting shelf. Cloudflare's cache keeps the fetched file for
// 6 hours, so the outside feed is asked a few times a day at most, never once per visitor.
const PRICE_FEEDS = [
  'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json',
  'https://latest.currency-api.pages.dev/v1/currencies/usd.min.json',
];
const FX = ['inr', 'cad', 'gbp', 'eur', 'aed', 'sar', 'qar', 'kwd', 'omr', 'bhd', 'aud', 'nzd', 'sgd', 'jpy', 'chf', 'pkr', 'lkr', 'bdt', 'npr', 'myr', 'zar'];
async function prices(): Promise<Response> {
  for (const feed of PRICE_FEEDS) {
    try {
      const res = await fetch(feed, { cf: { cacheTtl: 21600, cacheEverything: true } } as RequestInit);
      if (!res.ok) continue;
      const d = (await res.json()) as { date?: string; usd?: Record<string, number> };
      const r = d.usd ?? {};
      const oz = (k: string) => (r[k] > 0 ? Math.round((1 / r[k]) * 100) / 100 : null);
      const metals = { gold: oz('xau'), silver: oz('xag'), platinum: oz('xpt'), palladium: oz('xpd') };
      if (!metals.gold || !metals.silver || !isDay(d.date ?? null)) continue;
      const fx: Record<string, number> = { usd: 1 };
      for (const c of FX) if (r[c] > 0) fx[c] = r[c];
      return json({ date: d.date, metals, fx, source: 'github.com/fawazahmed0/exchange-api (CC0)' }, 200, 'public, max-age=3600');
    } catch { /* try the next feed */ }
  }
  return json({ error: 'price feed unavailable' }, 503, 'public, max-age=300');
}

// Live pump prices. Cloudflare keeps each answer for 5 minutes, so the sources are asked at most once per square and
// 5 minutes from each Cloudflare location. The body is passed straight on, unread, which costs almost no CPU time.
// FuelCosts.co.uk welcomes automated use with a clear name (its terms, section 4, read 2026-12-27).
const FUEL_AGENT = 'fibub-pump-prices/1.0 (+https://fibub.com/vehicles/pump-prices/)';
function fuelSource(path: string): string | null {
  if (path === '/api/fuel/qc') return 'https://regieessencequebec.ca/stations.geojson.gz';
  const m = path.match(/^\/api\/fuel\/uk\/(\d{3})_(-?\d{1,2})$/);
  if (!m) return null;
  const a = +m[1], b = +m[2];
  if (a < UK.a0 || a > UK.a1 || b < UK.b0 || b > UK.b1) return null;
  // 10 miles from the middle of a square reaches past its corners everywhere in the UK.
  const lat = ((a + 0.5) * LAT_STEP).toFixed(2), lon = ((b + 0.5) * LON_STEP).toFixed(2);
  return `https://fuelcosts.co.uk/api/stations?lat=${lat}&lon=${lon}&radius=10&perPage=500&sort=distance`;
}
async function fuel(source: string): Promise<Response> {
  try {
    const res = await fetch(source, { headers: { 'User-Agent': FUEL_AGENT, Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
    if (res.ok && res.body) {
      return new Response(res.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
    }
    await res.body?.cancel();
  } catch { /* answered below */ }
  return json({ error: 'price source unavailable' }, 503);
}

// Share cards (/og/<tool>.png and /og/blog/<article>.png), taken out of the packs that scripts/card-packs.mjs
// writes. Cloudflare's cache keeps each card for a day, so most requests don't open a pack.
async function card(req: Request, env: Env, url: URL): Promise<Response> {
  const pack = await env.ASSETS.fetch(new URL(packOf(url.pathname), url.origin));
  const pic = pack.ok ? readPack(await pack.arrayBuffer(), url.pathname) : null;
  if (!pic) return env.ASSETS.fetch(req);
  return new Response(pic, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' } });
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/og/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return env.ASSETS.fetch(req);
      const res = await edge(new Request(url.origin + url.pathname), ctx, () => card(req, env, url));
      return req.method === 'HEAD' ? new Response(null, res) : res;
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    // Counts come only from fibub's own pages, never from other sites. A browser always sends Origin with
    // the JSON POST that src/scripts/counts.ts makes, so a POST without it (a bare script) is refused too,
    // as is one the browser marks as cross-site, a body that is not JSON, or one over 1 KB.
    if (req.method === 'POST') {
      const fetchSite = req.headers.get('Sec-Fetch-Site');
      const size = Number(req.headers.get('Content-Length') ?? '0');
      if (req.headers.get('Origin') !== url.origin || (fetchSite && fetchSite !== 'same-origin')
        || !(req.headers.get('Content-Type') ?? '').startsWith('application/json') || size > 1024) {
        return json({ error: 'forbidden' }, 403);
      }
    }
    if (url.pathname === '/api/prices' && req.method === 'GET') return prices();
    if (url.pathname.startsWith('/api/fuel/') && req.method === 'GET') {
      const source = fuelSource(url.pathname);
      return source ? edge(new Request(url.origin + url.pathname), ctx, () => fuel(source)) : json({ error: 'unknown area' }, 400);
    }
    const counter = env.COUNTER.get(env.COUNTER.idFromName('fibub'));
    const bot = isBotUA(req.headers.get('User-Agent'));

    if (url.pathname === '/api/hit' && req.method === 'POST') {
      const { p, t, s } = await readBody(req);
      const k = await site(env, url, counter);
      const source = typeof s === 'string' && SOURCE_SET.has(s) ? s : null;
      // Pages loaded before page counting send only the tool id; their address comes from the tool list.
      let path = typeof p === 'string' && p.length <= 200 && k.pages.has(p) ? p : null;
      if (!path && typeof t === 'string') path = k.tools.get(t) ?? null;
      return json(await (bot ? counter.peek(path) : counter.hit(path, source)));
    }
    if (url.pathname === '/api/use' && req.method === 'POST') {
      const { t } = await readBody(req);
      const k = await site(env, url, counter);
      return typeof t === 'string' && k.tools.has(t) ? json({ u: await counter.use(t, !bot) }) : json({ error: 'unknown tool' }, 400);
    }
    if (url.pathname === '/api/counts' && req.method === 'GET') {
      return edge(new Request(url.origin + url.pathname), ctx, async () => json(await counter.totals(), 200, 'public, max-age=120'));
    }
    if (url.pathname === '/api/top' && req.method === 'GET') {
      return edge(new Request(url.origin + url.pathname), ctx, async () => {
        const k = await site(env, url, counter);
        return json({ top: await counter.top(k.tools, 10) }, 200, 'public, max-age=300');
      });
    }
    if (url.pathname === '/api/days' && req.method === 'GET') {
      const from = url.searchParams.get('from'), to = url.searchParams.get('to');
      if (!isDay(from) || !isDay(to) || from > to || Date.parse(to) - Date.parse(from) > 61 * 86_400_000) {
        return json({ error: 'give from and to as YYYY-MM-DD, at most 62 days apart' }, 400);
      }
      // Finished days never change, so a range that ends before today can be kept for a day.
      return edge(new Request(`${url.origin}/api/days?from=${from}&to=${to}`), ctx, async () => json(await counter.days(from, to), 200, `public, max-age=${to < today() ? 86_400 : 300}`));
    }
    return json({ error: 'not found' }, 404);
  },
} satisfies ExportedHandler<Env>;
