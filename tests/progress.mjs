// Course progress: the code format (src/lib/progress/code.ts), then every way to save it and bring it back in a
// real browser (/learn/progress/), and the "Studied on fibub before?" question. Run `npm run build` first.
// Usage: node tests/progress.mjs   (DEV=http://localhost:4321 checks a running `astro dev` instead of the build)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as P from '../src/lib/progress/code.ts';

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  progress: ${msg}`); if (!ok) failures++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (o) => Object.fromEntries(Object.entries(o).sort());

// ---------- the code ----------
const DEV = process.env.DEV;
const index = DEV ? await (await fetch(`${DEV}/learn/progress/lessons.json`)).json() : JSON.parse(readFileSync('dist/learn/progress/lessons.json', 'utf8'));
const make = (id, n) => {
  const p = P.emptyProgress(id), ls = index[id][1];
  ls.slice(0, n).forEach((l, i) => { p.done[l[1]] = `2026-12-${String(1 + (i % 24)).padStart(2, '0')}`; if (i % 2) p.quiz[l[1]] = [i % 4, 3]; });
  const l = ls[Math.min(n, ls.length - 1)]; p.last = [l[1], `${l[0]} ${l[2]}`, '2026-12-24']; return p;
};
const equal = (a, b) => same(sorted(a.done), sorted(b.done)) && same(sorted(a.quiz), sorted(b.quiz)) && same(a.last, b.last);
const two = { statistics: make('statistics', 12), sql: make('sql', 5) };
const code = P.encodeProgress(two, '2026-12-24'), back = P.decodeProgress(code, index);
check(back && back.saved === '2026-12-24' && equal(back.courses.statistics, two.statistics) && equal(back.courses.sql, two.sql), `17 lessons in 2 courses come back exactly (${code.length} characters)`);
const every = Object.fromEntries(Object.keys(index).map((id) => [id, make(id, 9999)])), big = P.decodeProgress(P.encodeProgress(every, '2026-12-24'), index);
check(Object.keys(every).every((id) => equal(big.courses[id], every[id])), `all ${Object.keys(every).length} courses finished come back exactly (${P.encodeProgress(every, '2026-12-24').length} characters)`);
const odd = { sql: { ...P.emptyProgress('sql'), quiz: { [index.sql[1][0][1]]: [18, 20], [index.sql[1][1][1]]: [0, 3] } } };
check(same(P.decodeProgress(P.encodeProgress(odd, '2026-12-24'), index).courses.sql.quiz, odd.sql.quiz), 'long quizzes and quizzes without a tick are kept');
check([1, 2, 5, 40].every((n) => !P.decodeProgress(code.slice(0, -n), index) && !P.decodeProgress(code.slice(0, -n - 1) + 'Z', index)), 'a code that was cut short is refused');
check([...Array(40)].every((_, i) => { const c = code.slice(0, i * 5) + (code[i * 5] === 'A' ? 'B' : 'A') + code.slice(i * 5 + 1); return !P.decodeProgress(c, index); }), 'a code with one wrong letter is refused');
const less = { ...index, sql: [index.sql[0], index.sql[1].slice(1).reverse()] }, moved = P.decodeProgress(code, less);
check(moved.skipped === 1 && Object.keys(moved.courses.sql.done).length === 4, 'an old code still works after lessons are moved or removed');
const parts = P.splitProgress(every), codes = parts.map((p, i) => P.linkFor(P.encodeProgress(p, '2026-12-24', i + 1, parts.length), 'https://fibub.com'));
const joined = {}; codes.forEach((c) => { for (const [id, p] of Object.entries(P.decodeProgress(P.findCodes(c)[0], index).courses)) joined[id] = joined[id] ? P.mergeProgress(joined[id], p) : p; });
check(Object.keys(every).every((id) => equal(joined[id], every[id])) && Math.max(...codes.map((c) => c.length)) < 900, `split over ${parts.length} QR codes, each under 900 characters (${Math.max(...codes.map((c) => c.length))}), and joined again`);
const link = P.linkFor(code, 'https://fibub.com');
check([code, P.textCode(code), link, `My progress:\n${link}\nsent from my phone`, link.replace(/(.{70})/g, '$1\n'), `  ${P.textCode(code)} `].every((t) => P.findCodes(t).some((c) => P.decodeProgress(c, index))), 'code found in a code, a link, a whole message and a link broken over lines');
check(!P.findCodes('hello there').length && !P.cleanProgress({ v: 1, course: '../x', done: {}, quiz: {} }), 'other text and bad course names are refused');
const merged = P.mergeProgress({ ...P.emptyProgress('sql'), done: { a: '2026-12-02' }, quiz: { a: [3, 3] } }, { ...P.emptyProgress('sql'), done: { a: '2026-12-01', b: '2026-12-03' }, quiz: { a: [1, 3] } });
check(merged.done.a === '2026-12-01' && merged.done.b && merged.quiz.a[0] === 3, 'merging loses nothing and keeps the better score');

// ---------- in the browser ----------
const require = createRequire(import.meta.url), { chromium, devices } = require('playwright');
const PORT = Number(process.env.PORT || 4347), BASE = DEV ?? `http://localhost:${PORT}`, PAGE = `${BASE}/learn/progress/`, SHOTS = process.env.SHOTS;
if (!DEV && await fetch(BASE).then(() => true, () => false)) { console.log(`Port ${PORT} is busy; set PORT`); process.exit(1); }
const server = DEV ? null : spawn('npx', ['astro', 'preview', '--port', String(PORT)], { stdio: 'ignore', detached: true });
const stop = () => { if (server) try { process.kill(-server.pid); } catch { server.kill(); } };
let browser;
try {
  for (let i = 0; i < 100; i++) { try { await fetch(BASE); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  const CSP = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1].replace('; upgrade-insecure-requests', '');
  browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const errors = [], outside = [];
  const phone = async (o = {}) => {
    const ctx = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined, viewport: { width: 375, height: 667 }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'], ...o });
    await ctx.route('**/*', async (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== BASE) { outside.push(u.href); return r.abort(); }
      if (u.pathname.startsWith('/api/')) return r.fulfill({ json: {} });
      if (DEV || r.request().resourceType() !== 'document') return r.continue();
      const res = await r.fetch(); return r.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
    });
    const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && /Content Security/.test(m.text())) errors.push(m.text()); });
    return page;
  };
  const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${n}.png` }); };
  const stored = (p, id = 'statistics') => p.evaluate((k) => ({ kept: JSON.parse(localStorage.getItem(k) || 'null'), tab: JSON.parse(sessionStorage.getItem(k) || 'null') }), `fibub-course-${id}-v1`);
  const done = (p) => Object.keys(p?.done ?? {}).length;

  // Device A: a learner with 12 + 5 lessons done and practice questions tried.
  const a = await phone();
  await a.addInitScript(() => { navigator.share = async (d) => { window.shared = d; }; });
  await a.goto(PAGE);
  check(/No course progress/.test(await a.textContent('[data-now]')) && await a.isHidden('[data-save-ways]') && await a.isVisible('[data-scan]'), 'empty browser: says so and offers the ways back');
  check(await a.evaluate(() => document.documentElement.scrollWidth) <= 375, 'fits a 375 px phone');
  await a.evaluate((t) => { for (const [id, p] of Object.entries(t)) sessionStorage.setItem(`fibub-course-${id}-v1`, JSON.stringify(p)); localStorage.setItem('fibub-qbank-sat-v1', JSON.stringify({ v: 1, done: { q1: 1, q2: 0 } })); }, two);
  await a.reload(); await a.waitForSelector('[data-now-list] a:has-text("Statistics")');
  check(/17 lessons done in 2 courses/.test(await a.textContent('[data-now]')), 'shows what is on this device');
  await shot(a, 'page');
  await a.click('[data-keep]'); await a.waitForSelector('[data-now-keep]', { state: 'hidden' });
  { const s = await stored(a); check(done(s.kept) === 12 && !s.tab, 'Keep it on this device moves it to permanent storage'); }
  await a.click('[data-copy-code]'); await a.waitForFunction(() => /copied/.test(document.querySelector('[data-save-say]').textContent));
  const aCode = await a.evaluate(() => navigator.clipboard.readText());
  await a.click('[data-copy-link]'); await a.waitForFunction(() => /link copied/.test(document.querySelector('[data-save-say]').textContent));
  const aLink = await a.evaluate(() => navigator.clipboard.readText());
  check(aCode.startsWith('fibub:') && aLink.startsWith(`${PAGE}#r=`), 'copies a code and a restore link');
  await a.click('[data-qr]'); await a.waitForSelector('[data-qr-img][src^="data:"]'); await a.locator('[data-qr-box]').scrollIntoViewIfNeeded(); await shot(a, 'qr');
  const dir = mkdtempSync(join(tmpdir(), 'fibub-')), png = join(dir, 'qr.png'), file = join(dir, 'p.json');
  await a.locator('[data-qr-img]').screenshot({ path: png });
  const [dl] = await Promise.all([a.waitForEvent('download'), a.click('[data-download]')]); await dl.saveAs(file);
  await a.click('[data-bookmark]'); check((await a.evaluate(() => location.hash)).startsWith('#r='), 'Bookmark puts the restore link in the address');
  await a.click('[data-share]'); await a.waitForFunction(() => window.shared);
  check((await a.evaluate(() => window.shared.url)).startsWith(`${PAGE}#r=`), 'Share sends the restore link');
  await a.goto(`${BASE}/learn/courses/sql/`); await a.click('[data-prog-share]'); await a.waitForFunction(() => window.shared);
  check(Object.keys(P.decodeProgress(P.findCodes(await a.evaluate(() => window.shared.url))[0], index).courses).length === 2, 'Share on a course home sends every course');

  // Each way back, on a fresh device every time.
  const ways = {
    'paste the code': async (p) => { await p.goto(PAGE); await p.fill('[data-paste]', aCode); await p.click('[data-paste-go]'); },
    'open the restore link': async (p) => { await p.goto(aLink); },
    'QR screenshot': async (p) => { await p.goto(PAGE); await p.setInputFiles('[data-scan-file]', png); },
    'load the file': async (p) => { await p.goto(PAGE); await p.setInputFiles('[data-file]', file); },
  };
  for (const [name, go] of Object.entries(ways)) {
    const b = await phone(); await go(b);
    await b.waitForSelector('[data-found] h2:has-text("Progress found")', { timeout: 15000 });
    const before = await stored(b); if (name === 'open the restore link') await shot(b, 'found');
    await b.click('[data-found] button:has-text("keep it")'); await b.waitForSelector('[data-found] h2:has-text("Your progress is back")');
    const s = await stored(b), sql = await stored(b, 'sql');
    check(!before.kept && !before.tab && equal(s.kept, two.statistics) && equal(sql.kept, two.sql) && !(await b.evaluate(() => location.hash.startsWith('#r='))), `${name}: asks first, then brings back all 17 lessons and keeps them`);
    if (name === 'load the file') check(await b.evaluate(() => JSON.parse(localStorage.getItem('fibub-qbank-sat-v1')).done.q1) === 1, 'the file also brings back practice questions');
    if (name === 'open the restore link') {
      await shot(b, 'back');
      await b.goto(`${BASE}/learn/courses/statistics/`);
      check(/12/.test(await b.textContent('[data-prog-count]')) && /Continue/.test(await b.textContent('.cs-go')), 'the course home carries on where the learner stopped');
      await b.click('.cs-go'); await b.waitForURL(/statistics\/[a-z-]+\/$/); check(await b.locator('.cs-bring, .cs-ask').count() === 0, 'no question once progress is here');
      await b.goto(aLink); await b.waitForSelector('[data-found] h2:has-text("already have")'); check(true, 'opening the same link again adds nothing');
    }
    await b.context().close();
  }
  // Only for this tab; an old one-course file; wrong input; the camera button.
  const c = await phone(); await c.goto(PAGE);
  await c.fill('[data-paste]', aCode.slice(0, -9)); await c.click('[data-paste-go]'); await c.waitForFunction(() => /cut short/.test(document.querySelector('[data-bring-say]').textContent)); check(true, 'a cut code gets a clear message');
  writeFileSync(join(dir, 'old.json'), JSON.stringify(two.sql)); await c.setInputFiles('[data-file]', join(dir, 'old.json'));
  await c.click('[data-found] button:has-text("Only until")'); { const s = await stored(c, 'sql'); check(done(s.tab) === 5 && !s.kept, 'an older one-course file still loads, and "only until I close this tab" keeps nothing on the device'); }
  await c.click('[data-scan]'); await c.waitForSelector('[data-video]:visible'); await c.click('[data-scan-stop]'); check(await c.isHidden('[data-video]'), 'the camera starts and stops');
  check(/\/learn\/progress\/\*\n\s+! Permissions-Policy\n\s+Permissions-Policy: camera=\(self\)/.test(readFileSync('public/_headers', 'utf8')), '_headers allow the camera on this page');
  await c.context().close();

  // The question before a first lesson.
  const n = await phone(); await n.goto(`${BASE}/learn/courses/statistics/`);
  check(await n.locator('dialog[open]').count() === 0, 'course home: nothing pops up on its own');
  await n.click('.cs-go'); await n.waitForSelector('.cs-ask[open]'); await shot(n, 'ask');
  await n.click('.cs-ask button'); await n.waitForURL(/statistics\/[a-z-]+\/$/); await n.waitForTimeout(300);
  check(await n.locator('.cs-bring').count() === 0, 'course home: Start asks once, "I\'m new" starts the lesson and is not asked again');
  await n.context().close();
  const l = await phone(); await l.goto(`${BASE}/learn/courses/statistics/centre/`); await l.waitForSelector('.cs-bring'); await l.waitForTimeout(500); await shot(l, 'lesson');
  check(await l.evaluate(() => { const r = document.querySelector('.cs-bring').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }), 'the bar sits inside the screen');
  check(await l.locator('dialog[open]').count() === 0 && (await l.evaluate(() => document.documentElement.scrollWidth)) <= 375, 'lesson from a search: a small bar, no pop-up');
  await l.click('[data-mark-done]'); await l.waitForSelector('.cs-bring', { state: 'detached' });
  await l.click('[data-keep]'); check(await l.isVisible('.cs-keep a[data-install]') && done((await stored(l)).kept) === 1, 'keeping progress suggests the app');
  await l.goto(`${BASE}/learn/`); check(await l.isVisible('a[href="/learn/progress/#bring"]'), 'Learn: link to bring progress back');
  check(!errors.length, `no page or CSP errors ${errors.slice(0, 3).join(' | ')}`); check(!outside.length, `nothing asked from other sites ${outside.slice(0, 3)}`);
} finally { await browser?.close(); stop(); }
if (failures) { console.error(`${failures} progress check(s) failed`); process.exit(1); }
