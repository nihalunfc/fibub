// #T2341 AI background remover (on-device AI)
import { gateReady, openPhoto, px } from '../creator-b6-helpers.mjs';
export const path = '/everyday/ai-background-remover/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ai-background-remover/`); await page.waitForTimeout(300);
  const R = '.abr';
  check((await page.textContent(R + ' .ai-gate-go')).includes('MB'), 'ai-background-remover: download button shows the size');
  check(await gateReady(page, R), 'ai-background-remover: models downloaded from fibub and ready');
  const say = await openPhoto(page, R);
  check(/Done/.test(say), 'ai-background-remover: person found (' + say + ')');
  await page.selectOption(R + ' .abr-bg', 'colour');
  await page.$eval(R + ' .abr-col', (e) => { e.value = '#00ff00'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(300);
  const corner = await px(page, R + ' .abr-canvas', 0.03, 0.3), face = await px(page, R + ' .abr-canvas', 0.5, 0.25), body = await px(page, R + ' .abr-canvas', 0.5, 0.8);
  check(corner[1] > 200 && corner[0] < 60, `ai-background-remover: background replaced by green (${corner})`);
  check(!(face[1] > 200 && face[0] < 60) && !(body[1] > 200 && body[0] < 60), `ai-background-remover: face and body kept (${face} ${body})`);
  await page.selectOption(R + ' .abr-bg', 'none');
  await page.waitForTimeout(200);
  const clear = await px(page, R + ' .abr-canvas', 0.03, 0.3);
  check(clear[3] === 0, `ai-background-remover: see-through background has alpha 0 (${clear[3]})`);
  // brush: erase a stroke over the face makes it see-through
  await page.click(R + ' [data-brush=erase]');
  const box = await page.$eval(R + ' [data-sp-view]', (c) => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  await page.mouse.move(box[0] + box[2] * 0.5, box[1] + box[3] * 0.8); await page.mouse.down(); await page.mouse.move(box[0] + box[2] * 0.52, box[1] + box[3] * 0.8, { steps: 4 }); await page.mouse.up();
  await page.waitForTimeout(300);
  const erased = await px(page, R + ' .abr-canvas', 0.5, 0.8);
  check(erased[3] < 40, `ai-background-remover: erase brush removes a spot (alpha ${erased[3]})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .abr-png')]);
  check(dl.suggestedFilename() === 'cutout.png', 'ai-background-remover: PNG downloads');
  // Tap mode needs the 30 MB interactive-segmentation bundle (see the report); run it with TAP_TEST=1 where that model is installed.
  if (process.env.TAP_TEST) {
    await page.click(R + ' [data-mode=tap]'); await page.waitForTimeout(300);
    await page.mouse.click(box[0] + box[2] * 0.5, box[1] + box[3] * 0.5);
    await page.waitForFunction((r) => /Tap more/.test(document.querySelector(r + ' [data-sp-say]').textContent), R, { timeout: 90000 });
    check(true, 'ai-background-remover: tapping an object makes a cut-out');
  }
};
