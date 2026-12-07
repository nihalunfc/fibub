// #T1103 Read aloud (speechSynthesis is replaced with a recorder so the test is the same everywhere)
export const path = '/documents/read-aloud/';
export default async ({ page, check, BASE }) => {
  await page.addInitScript(() => {
    const voices = [
      { name: 'Cloud Voice', lang: 'en-US', localService: false, voiceURI: 'cloud', default: false },
      { name: 'Local Alice', lang: 'en-GB', localService: true, voiceURI: 'alice', default: false },
      { name: 'Local Hans', lang: 'de-DE', localService: true, voiceURI: 'hans', default: false },
    ];
    window.__spoken = [];
    class U { constructor(t) { this.text = t; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: U, configurable: true });
    let timer = 0;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => voices, addEventListener() {}, pause() {}, resume() {},
      cancel() { clearTimeout(timer); },
      speak(u) { window.__spoken.push({ t: u.text, v: u.voice && u.voice.name, r: u.rate, p: u.pitch }); timer = setTimeout(() => u.onend && u.onend(), 300); },
    } });
  });
  await page.goto(`${BASE}/documents/read-aloud/`); await page.waitForTimeout(500);
  const opts = await page.$$eval('.ra-voice optgroup', (gs) => gs.map((g) => [g.label, [...g.querySelectorAll('option')].map((o) => o.textContent)]));
  check(opts.length === 2 && opts[0][0] === 'On this device' && opts[0][1].length === 2 && opts[0][1][0].startsWith('Local Alice') && opts[1][1][0].includes('online'), 'read-aloud: on-device voices listed first (English one leading), online voice marked');
  await page.fill('.ra-text', 'First sentence here. Second one follows! Is this the third? Yes.');
  await page.fill('.ra-rate', '1.5').catch(() => {});
  await page.evaluate(() => { const r = document.querySelector('.ra-rate'); r.value = '1.5'; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('.ra-play');
  await page.waitForFunction(() => window.__spoken.length >= 4, null, { timeout: 5000 });
  const sp = await page.evaluate(() => window.__spoken);
  check(sp.map((s) => s.t).join('|') === 'First sentence here.|Second one follows!|Is this the third?|Yes.', 'read-aloud: speaks the four sentences in order');
  check(sp[0].v === 'Local Alice' && sp[0].r === 1.5, 'read-aloud: uses the first on-device voice at speed 1.5');
  await page.waitForFunction(() => document.querySelector('.ra-play').textContent === 'Read' && !document.querySelector('.ra-play').disabled, null, { timeout: 5000 });
  check((await page.locator('.ra-view span').count()) === 4 && (await page.textContent('.ra-play')) === 'Read', 'read-aloud: four sentences shown, back to Read when finished');
  // Pause and resume from the same sentence; tap a sentence
  await page.evaluate(() => { window.__spoken.length = 0; });
  await page.click('.ra-view span:nth-child(2)');
  await page.waitForTimeout(20);
  check((await page.locator('.ra-view span.now').count()) === 1 && (await page.textContent('.ra-view span.now')).startsWith('Second'), 'read-aloud: tapping a sentence starts there and highlights it');
  await page.click('.ra-pause');
  const n1 = await page.evaluate(() => window.__spoken.length);
  check((await page.textContent('.ra-play')) === 'Resume', 'read-aloud: Pause turns Read into Resume');
  await page.waitForTimeout(500);
  check((await page.evaluate(() => window.__spoken.length)) === n1, 'read-aloud: nothing more is spoken while paused');
  await page.click('.ra-play'); await page.waitForTimeout(30);
  const last = await page.evaluate(() => window.__spoken.map((s) => s.t)); check(last[last.length - 1].startsWith('Second'), 'read-aloud: Resume restarts the paused sentence ' + JSON.stringify(last));
  await page.click('.ra-stop');
  await page.fill('.ra-text', ''); await page.click('.ra-play');
  check((await page.textContent('.ra-status')).includes('Type or open some text'), 'read-aloud: empty text gives a message');
  // Plain text file
  await page.setInputFiles('.ra-open', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('Hello from a file. It has two sentences.') });
  await page.waitForTimeout(300);
  check((await page.inputValue('.ra-text')).startsWith('Hello from a file') && (await page.locator('.ra-view span').count()) === 2, 'read-aloud: opens a TXT file');
};
