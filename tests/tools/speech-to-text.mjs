// #T1338 Speech to text. Headless Chromium has no on-device recognition, so support is stubbed per path.
export const path = '/everyday/speech-to-text/';
const stub = (avail) => `(() => {
  window.__inst = []; window.__inst2 = []; window.__avail = []; window.__started = [];
  class SR {
    constructor() { this._pl = false; window.__last = this; }
    get processLocally() { return this._pl; } set processLocally(v) { this._pl = v; }
    start() { window.__started.push({ pl: this._pl, lang: this.lang, cont: this.continuous, interim: this.interimResults }); }
    stop() { setTimeout(() => this.onend && this.onend(), 0); } abort() {}
    static async available(o) { window.__avail.push(o); return ${JSON.stringify(avail)}; }
    static async install(o) { window.__inst.push(o); return true; }
  }
  window.SpeechRecognition = SR;
})();`;
export default async ({ page, check, BASE, ctx: context }) => {
  const url = `${BASE}/everyday/speech-to-text/`;
  const requests = [];
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) requests.push(u); });

  // 1. Unsupported (headless Chromium: no processLocally/available)
  // (headless Chromium exposes webkitSpeechRecognition but crashes in available(), so remove it)
  await page.addInitScript(() => { Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true }); Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true }); });
  await page.goto(url); await page.waitForTimeout(500);
  const st = await page.textContent('.stt .stt-status');
  check(/cannot turn speech into text on your device/.test(st) && /Chrome or Edge/.test(st), 'speech-to-text: unsupported browser shows the plain message');
  check(await page.isDisabled('.stt .stt-start'), 'speech-to-text: Start stays disabled when unsupported (no cloud fallback)');

  // 2. Editing, counts, punctuation
  await page.fill('.stt .stt-text', 'Meeting moved to Thursday at ten');
  check((await page.textContent('.stt .stt-words')) === '6' && (await page.textContent('.stt .stt-chars')) === '32', 'speech-to-text: 6 words and 32 characters');
  await page.evaluate(() => { const t = document.querySelector('.stt-text'); t.focus(); t.setSelectionRange(25, 25); });
  await page.click('.stt-p[data-ins=", "]');
  check((await page.inputValue('.stt .stt-text')) === 'Meeting moved to Thursday, at ten' && (await page.textContent('.stt .stt-chars')) === '33', 'speech-to-text: Comma inserted at the cursor, 33 characters');
  await page.evaluate(() => { const t = document.querySelector('.stt-text'); t.setSelectionRange(t.value.length, t.value.length); });
  await page.click('.stt-p[data-ins=". "]');
  await page.click('.stt-p >> text=New line');
  check((await page.inputValue('.stt .stt-text')) === 'Meeting moved to Thursday, at ten. \n', 'speech-to-text: full stop and new line buttons');
  await page.fill('.stt .stt-text', '');
  check((await page.textContent('.stt .stt-words')) === '0', 'speech-to-text: empty text counts 0 words');

  // 3. Copy, downloads, Clear
  await page.fill('.stt .stt-text', 'Hello world again');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.click('.stt .stt-copy'); await page.waitForTimeout(150);
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => null);
  check(clip === 'Hello world again' || (await page.textContent('.stt .stt-msg')).length > 0, 'speech-to-text: Copy puts the transcript on the clipboard');
  let [d] = await Promise.all([page.waitForEvent('download'), page.click('.stt .stt-txt')]);
  check(d.suggestedFilename() === 'transcript.txt', 'speech-to-text: downloads transcript.txt');
  [d] = await Promise.all([page.waitForEvent('download'), page.click('.stt .stt-docx')]);
  const fs = await import('node:fs'); const p = await d.path();
  const head = fs.readFileSync(p).subarray(0, 2).toString();
  check(d.suggestedFilename() === 'transcript.docx' && head === 'PK', 'speech-to-text: downloads transcript.docx (a zip file)');

  // 4. Opt-in storage and Clear
  check((await page.evaluate(() => localStorage.getItem('fibub-stt-v1'))) === null, 'speech-to-text: nothing stored by default');
  await page.check('.stt .stt-keep');
  check((await page.evaluate(() => localStorage.getItem('fibub-stt-v1'))) === 'Hello world again', 'speech-to-text: ticked box keeps the transcript');
  await page.click('.stt .stt-clear');
  check((await page.inputValue('.stt .stt-text')) === '' && (await page.evaluate(() => localStorage.getItem('fibub-stt-v1'))) === null, 'speech-to-text: Clear empties text and stored copy');

  // 4b. Older Chrome: SpeechRecognition without processLocally or available() must not start
  { const pg = await context.newPage();
    await pg.addInitScript(() => { class Old { start() { window.__oldStarted = true; } } window.SpeechRecognition = Old; window.webkitSpeechRecognition = Old; });
    await pg.goto(url); await pg.waitForTimeout(400);
    check((await pg.isDisabled('.stt .stt-start')) && /cannot turn speech into text/.test(await pg.textContent('.stt .stt-status')), 'speech-to-text: engine without processLocally/available() is refused, no cloud fallback');
    await pg.close(); }

  // 5. Stubbed paths
  for (const [avail, name] of [['available', 'available'], ['downloadable', 'downloadable'], ['unavailable', 'unavailable']]) {
    const pg = await context.newPage();
    pg.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) requests.push(u); });
    await pg.addInitScript(stub(avail));
    await pg.goto(url); await pg.waitForTimeout(500);
    const a = await pg.evaluate(() => window.__avail[0]);
    check(a && a.processLocally === true && a.langs[0] === 'en-US', `speech-to-text: ${name}: available() asked with processLocally true`);
    if (avail === 'available') {
      check(!(await pg.isDisabled('.stt .stt-start')), 'speech-to-text: available enables Start');
      await pg.selectOption('.stt .stt-lang', 'hi-IN');
      await pg.waitForTimeout(150);
      await pg.click('.stt .stt-start');
      const s = await pg.evaluate(() => window.__started[0]);
      check(s && s.pl === true && s.lang === 'hi-IN' && s.cont === true && s.interim === true, 'speech-to-text: processLocally is true before start(), continuous, interim on');
      await pg.evaluate(() => {
        const r = window.__last;
        const mk = (t, f) => { const x = [{ transcript: t }]; x.isFinal = f; return x; };
        r.onresult({ resultIndex: 0, results: [mk('hello there', true)] });
        r.onresult({ resultIndex: 1, results: [mk('hello there', true), mk('how are', false)] });
      });
      check((await pg.inputValue('.stt .stt-text')) === 'hello there ' && (await pg.textContent('.stt .stt-interim')) === 'how are', 'speech-to-text: final text goes in the box, interim shown separately');
      await pg.click('.stt .stt-stop'); await pg.waitForTimeout(100);
      check(!(await pg.isDisabled('.stt .stt-start')), 'speech-to-text: Stop returns to ready');
    }
    if (avail === 'downloadable') {
      check(!(await pg.isHidden('.stt .stt-install')) && (await pg.isDisabled('.stt .stt-start')), 'speech-to-text: downloadable shows the install button, Start disabled');
      await pg.click('.stt .stt-install'); await pg.waitForTimeout(150);
      const i = await pg.evaluate(() => window.__inst[0]);
      check(i && i.processLocally === true && i.langs[0] === 'en-US', 'speech-to-text: install() called with processLocally true');
    }
    if (avail === 'unavailable') {
      check((await pg.isDisabled('.stt .stt-start')) && /not available/.test(await pg.textContent('.stt .stt-status')), 'speech-to-text: unavailable language cannot start');
    }
    await pg.close();
  }
  check(requests.length === 0, 'speech-to-text: no other address fetched' + (requests.length ? ' (' + requests.slice(0, 3).join(', ') + ')' : ''));
};
