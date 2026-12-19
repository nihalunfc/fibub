// #T2346 Face retouch (on-device AI: MediaPipe face points and hair/skin segmenter)
export const path = '/everyday/face-retouch/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/face-retouch/`); await page.waitForTimeout(300);
  check((await page.textContent('.fr .ai-gate-go')).includes('MB'), 'face-retouch: download button shows the size');
  await page.click('.fr .ai-gate-go');
  await page.waitForFunction(() => document.querySelector('.fr .ai-gate').classList.contains('is-ready') || !document.querySelector('.fr .ai-gate-err').hidden, null, { timeout: 120000 });
  check(await page.$eval('.fr .ai-gate', (e) => e.classList.contains('is-ready')), 'face-retouch: models downloaded from fibub and ready');
  await page.setInputFiles('.fr-file', new URL('../fixtures/person.jpg', import.meta.url).pathname);
  await page.waitForFunction(() => /Found \d|No face/.test(document.querySelector('.fr-status').textContent), null, { timeout: 60000 });
  check((await page.textContent('.fr-status')).startsWith('Found 1 face'), 'face-retouch: finds the face (' + (await page.textContent('.fr-status')) + ')');
  const grab = () => page.$eval('.fr-cv', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return Array.from(d); });
  const setK = (k, v) => page.$eval(`.fr [data-k=${k}]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await setK('skin', '0'); await setK('teeth', '0'); await setK('eyes', '0'); await page.waitForTimeout(1500);
  const base = await grab();
  await setK('skin', '100'); await setK('tex', '0'); await page.waitForTimeout(2500);
  const smooth = await grab();
  let diff = 0, n = 0; for (let i = 0; i < base.length; i += 4) { const d = Math.abs(base[i] - smooth[i]) + Math.abs(base[i + 1] - smooth[i + 1]) + Math.abs(base[i + 2] - smooth[i + 2]); diff += d; if (d > 0) n++; }
  check(n > 500 && diff / n < 60, `face-retouch: skin smoothing changes the face but gently (${n} pixels changed, mean ${(diff / Math.max(1, n)).toFixed(1)})`);
  // the compare slider at 100 shows the original (no retouch) everywhere
  await page.$eval('.fr-split', (e) => { e.value = '100'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(300);
  const orig = await grab(); let same = 0; for (let i = 0; i < base.length - 8; i += 4) if (Math.abs(orig[i] - base[i]) < 3) same++;
  check(same / (base.length / 4) > 0.97, 'face-retouch: compare slider at 100 shows the original');
  await page.$eval('.fr-split', (e) => { e.value = '0'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  // heal a spot
  await page.click('.fr-healb');
  const bb = await page.$eval('.fr-cv', (c) => { c.scrollIntoView(); const r = c.getBoundingClientRect(); return { w: r.width, h: r.height }; });
  await page.locator('.fr-cv').click({ position: { x: bb.w * 0.45, y: bb.h * 0.28 } });
  await page.waitForTimeout(1500);
  check((await page.textContent('.fr-status')).startsWith('1 spot healed'), 'face-retouch: tapping heals a spot (' + (await page.textContent('.fr-status')) + ')');
  await page.click('.fr-undo'); await page.waitForTimeout(300);
  check((await page.textContent('.fr-status')).startsWith('0 spots'), 'face-retouch: undo removes it');
  await setK('teeth', '100'); await setK('eyes', '100'); await page.waitForTimeout(2500);
  check((await grab()).length === base.length, 'face-retouch: teeth and eye sliders run without errors');
  const [dlw] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.$eval('.fr-dl', (b) => b.click())]);
  check(/-retouched\.jpg$/.test(dlw.suggestedFilename()), 'face-retouch: downloads the picture (' + dlw.suggestedFilename() + ')');
};
