// #T2319 Blur faces video (on-device AI: MediaPipe face finder)
export const path = '/everyday/blur-faces-video/';
import { fjOpen, fjRender, fjPixel } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/blur-faces-video/`); await page.waitForTimeout(300);
  const R = '.bfv-job';
  check((await page.textContent('.bfv .ai-gate-go')).includes('MB'), 'blur-faces-video: download button shows the size');
  await page.click('.bfv .ai-gate-go');
  await page.waitForFunction(() => document.querySelector('.bfv .ai-gate').classList.contains('is-ready') || !document.querySelector('.bfv .ai-gate-err').hidden, null, { timeout: 90000 });
  check(await page.$eval('.bfv .ai-gate', (e) => e.classList.contains('is-ready')), 'blur-faces-video: model downloaded from fibub and ready');
  await fjOpen(page, R, 'v', 'person.webm');
  await page.waitForFunction(() => !document.querySelector('.bfv-find').disabled, null, { timeout: 20000 });
  await page.selectOption(R + ' [data-k=effect]', 'solid');
  await page.$eval(R + ' [data-k=col]', (e) => { e.value = '#00ff00'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const before = await fjPixel(page, R, 0.5, 0.25);
  check(!(before[1] > 200 && before[0] < 60), `blur-faces-video: face visible before the scan (${before})`);
  await page.click('.bfv-find');
  await page.waitForFunction(() => /Found|No faces/.test(document.querySelector('.bfv-scanstate').textContent), null, { timeout: 60000 });
  check((await page.textContent('.bfv-scanstate')).includes('Found 1 face'), 'blur-faces-video: finds the one face (' + (await page.textContent('.bfv-scanstate')) + ')');
  check((await page.$$('.bfv-face')).length === 1, 'blur-faces-video: the face is listed with a tick box');
  await page.waitForTimeout(1200);
  const face = await fjPixel(page, R, 0.5, 0.25), suit = await fjPixel(page, R, 0.5, 0.95);
  check(face[1] > 200 && face[0] < 60, `blur-faces-video: face covered with the colour (${face})`);
  check(!(suit[1] > 200 && suit[0] < 60), `blur-faces-video: body not covered (${suit})`);
  await page.uncheck('.bfv-face input'); await page.waitForTimeout(900);
  const un = await fjPixel(page, R, 0.5, 0.25);
  check(!(un[1] > 200 && un[0] < 60), `blur-faces-video: unticking keeps the face visible (${un})`);
  await page.check('.bfv-face input');
  // a hand-drawn box over the suit
  await page.click('.bfv-draw');
  const bb = await page.$eval(R + ' .fj-canvas', (c) => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await page.mouse.move(bb.x + bb.w * 0.2, bb.y + bb.h * 0.8); await page.mouse.down(); await page.mouse.move(bb.x + bb.w * 0.8, bb.y + bb.h * 0.95, { steps: 4 }); await page.mouse.up();
  await page.waitForTimeout(900);
  check((await page.$$('.bfv-box')).length === 1, 'blur-faces-video: a hand-drawn box is listed');
  const man = await fjPixel(page, R, 0.5, 0.88);
  check(man[1] > 200 && man[0] < 60, `blur-faces-video: the hand-drawn box is covered (${man})`);
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x400' && Math.abs(r.duration - 2) < 0.2, `blur-faces-video: result video (${r.size}, ${r.duration}; ${r.text})`);
};
