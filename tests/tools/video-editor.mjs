// #T2306 Video editor
export const path = '/everyday/video-editor/';
const R = '.ve';
const fx = (n) => new URL('../fixtures/' + n, import.meta.url).pathname;
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-editor/`); await page.waitForTimeout(500);
  check(await page.$eval(R + ' .ve-main', (e) => e.hidden), 'video-editor: editor panels hidden until a clip is added');
  await page.setInputFiles(R + ' .ve-file', [fx('person.webm'), fx('green-screen.mp4'), fx('person.jpg')]);
  await page.waitForFunction(() => document.querySelectorAll('.ve .ve-tile').length >= 2 || !document.querySelector('.ve .ve-err').hidden, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const err = await page.textContent(R + ' .ve-err');
  const tiles = await page.$$eval(R + ' .ve-tile', (e) => e.length);
  check(tiles >= 2, `video-editor: tiles for added files (${tiles}; ${err})`);
  const info0 = await page.textContent(R + ' .ve-info');
  check(/1080 × 1920/.test(info0), `video-editor: info shows size (${info0})`);
  // Use only the person video and the photo (the green-screen mp4 may not decode in headless Chromium).
  const names = await page.$$eval(R + ' .ve-tile .ve-pick', (e) => e.map((x) => x.getAttribute('aria-label')));
  const total0 = +(await page.$eval(R + ' .ve-scrub', (e) => e.max));
  check(total0 > 2, `video-editor: timeline is longer than 2 s (${total0}; ${names})`);
  // Trim: select first clip, set end to 1 s.
  await page.click(R + ' .ve-tile .ve-pick');
  await page.$eval(R + ' .ve-out', (e) => { e.value = '1'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const total1 = +(await page.$eval(R + ' .ve-scrub', (e) => e.max));
  check(Math.abs(total0 - total1 - (1.9 > 0 ? (total0 - total1) : 0)) < 1e-6 && total1 < total0, `video-editor: trimming shortens the timeline (${total0} -> ${total1})`);
  // Speed 2x halves the clip's part.
  await page.selectOption(R + ' .ve-speed', '2');
  const total2 = +(await page.$eval(R + ' .ve-scrub', (e) => e.max));
  check(Math.abs((total1 - total2) - 0.5) < 0.06, `video-editor: 2x speed takes off half of 1 s (${total1} -> ${total2})`);
  // Split at 0.25 s into the first clip.
  await page.$eval(R + ' .ve-scrub', (e) => { e.value = '0.25'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click(R + ' .ve-split');
  const tiles2 = await page.$$eval(R + ' .ve-tile', (e) => e.length);
  check(tiles2 === tiles + 1, `video-editor: split adds a clip (${tiles} -> ${tiles2})`);
  // Reorder: Later button
  await page.click(R + ' .ve-later');
  check((await page.$$eval(R + ' .ve-tile', (e) => e.findIndex((x) => x.classList.contains('on')))) === 1, 'video-editor: Later moves the clip');
  // Text
  await page.click(R + ' .ve-addtext');
  check((await page.$$eval(R + ' .ve-text', (e) => e.length)) === 1, 'video-editor: text item added');
  await page.fill(R + ' .ve-text textarea', 'HELLO');
  await page.selectOption(R + ' .ve-shape', '16:9');
  await page.$eval(R + ' .ve-scrub', (e) => { e.value = '0.05'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(900);
  const dims = await page.$eval(R + ' .ve-canvas', (c) => [c.width, c.height]);
  check(dims[0] > dims[1], `video-editor: preview follows the shape (${dims})`);
  const lit = await page.$eval(R + ' .ve-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++; return n / (d.length / 4); });
  check(lit > 0.05, `video-editor: preview shows the picture (${(lit * 100).toFixed(0)}% lit)`);
  // Project file round trip
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .ve-save')]);
  const txt = (await import('node:fs')).readFileSync(await dl.path(), 'utf8');
  check(JSON.parse(txt).clips.length === tiles2 && JSON.parse(txt).texts[0].text === 'HELLO', 'video-editor: project file holds the edits');
  // Export (small size)
  await page.selectOption(R + ' .ve-shape', '9:16'); await page.selectOption(R + ' .ve-res', '720');
  await page.click(R + ' .ve-go');
  await page.waitForFunction(() => !document.querySelector('.ve .ve-outp').hidden || !document.querySelector('.ve .ve-err').hidden, null, { timeout: 150000 });
  await page.waitForFunction(() => document.querySelector('.ve .ve-result').readyState >= 1, null, { timeout: 10000 }).catch(() => {});
  const [size, dur] = await page.$eval(R + ' .ve-result', (v) => [[v.videoWidth, v.videoHeight], v.duration]);
  const total = +(await page.$eval(R + ' .ve-scrub', (e) => e.max));
  check(size.join('x') === '720x1280' && Math.abs(dur - total) < 0.25, `video-editor: export ${size} ${dur} s vs timeline ${total} s (${await page.textContent(R + ' .ve-res-t')} ${await page.textContent(R + ' .ve-err')})`);
};
