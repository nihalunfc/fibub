// #T2304 Auto reframe (on-device AI: MediaPipe face finder, body points)
export const path = '/everyday/auto-reframe/';
import { fjOpen, fjRender } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/auto-reframe/`); await page.waitForTimeout(300);
  const R = '.ar-job';
  check((await page.textContent('.ar .ai-gate-go')).includes('MB'), 'auto-reframe: download button shows the size');
  await page.click('.ar .ai-gate-go');
  await page.waitForFunction(() => document.querySelector('.ar .ai-gate').classList.contains('is-ready') || !document.querySelector('.ar .ai-gate-err').hidden, null, { timeout: 90000 });
  check(await page.$eval('.ar .ai-gate', (e) => e.classList.contains('is-ready')), 'auto-reframe: models downloaded from fibub and ready');
  await fjOpen(page, R, 'v', 'person.webm');
  await page.selectOption(R + ' [data-k=shape]', '1:1');
  await page.waitForFunction(() => !document.querySelector('.ar-find').disabled, null, { timeout: 20000 });
  await page.click('.ar-find');
  await page.waitForFunction(() => /Found someone|Nobody|stopped/.test(document.querySelector('.ar-state').textContent), null, { timeout: 90000 });
  const st = await page.textContent('.ar-state');
  check(/Found someone in (\d+) of/.test(st) && +/in (\d+) of/.exec(st)[1] >= 5, 'auto-reframe: finds the person (' + st + ')');
  const sq = await page.$eval(R + ' .fj-canvas', (c) => [c.width, c.height]);
  check(sq[0] === sq[1], 'auto-reframe: preview is square (' + sq + ')');
  // keyframe: tap the timeline
  const bb = await page.$eval('.ar-tl', (c) => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await page.mouse.click(bb.x + bb.w * 0.5, bb.y + bb.h * 0.9);
  await page.waitForTimeout(500);
  check(/1 keyframe/.test(await page.textContent(R + ' .fj-plan')), 'auto-reframe: tapping the timeline pins a keyframe (' + (await page.textContent(R + ' .fj-plan')) + ')');
  await page.click('.ar-clear'); await page.waitForTimeout(400);
  check(!/keyframe/.test(await page.textContent(R + ' .fj-plan')), 'auto-reframe: keyframes can be removed');
  const r = await fjRender(page, R);
  check(r.size[0] === r.size[1] && r.size[0] >= 300 && Math.abs(r.duration - 2) < 0.2, `auto-reframe: square result video (${r.size}, ${r.duration}; ${r.text})`);
  await page.selectOption(R + ' [data-k=shape]', '9:16'); await page.waitForTimeout(600);
  const tall = await page.$eval(R + ' .fj-canvas', (c) => c.height / c.width);
  check(Math.abs(tall - 16 / 9) < 0.05, 'auto-reframe: 9:16 preview is tall (' + tall.toFixed(2) + ')');
};
