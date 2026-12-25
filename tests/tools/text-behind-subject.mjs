// #T2342 Text behind subject (on-device AI)
import { gateReady, openPhoto, px } from '../creator-b6-helpers.mjs';
export const path = '/everyday/text-behind-subject/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/text-behind-subject/`); await page.waitForTimeout(300);
  const R = '.tbs', C = R + ' .tbs-canvas';
  check(await gateReady(page, R), 'text-behind-subject: models downloaded from fibub and ready');
  check(/Done/.test(await openPhoto(page, R)), 'text-behind-subject: person found');
  await page.waitForSelector(C, { state: 'visible' });
  await page.fill(R + ' .tbs-text', 'WWWW');
  await page.$eval(R + ' .tbs-col', (e) => { e.value = '#ff0000'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.$eval(R + ' .tbs-size', (e) => { e.value = '80'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click(R + ' .tbs-center'); await page.waitForTimeout(300);
  const red = () => page.$eval(C, (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n / (d.length / 4); });
  const r1 = await red();
  check(r1 > 0.03, `text-behind-subject: red text is drawn (${(r1 * 100).toFixed(1)}% of the picture)`);
  const body = await px(page, C, 0.5, 0.8), face = await px(page, C, 0.5, 0.25);
  check(!(body[0] > 200 && body[1] < 60) && !(face[0] > 200 && face[1] < 60), `text-behind-subject: the person stays in front (${body} ${face})`);
  await page.fill(R + ' .tbs-text', ''); await page.waitForTimeout(200);
  const base = await red();
  check(r1 - base > 0.03, `text-behind-subject: empty text draws nothing (${(base * 100).toFixed(1)}% red left, from the photo itself)`);
  await page.fill(R + ' .tbs-text', 'HI'); await page.waitForTimeout(200);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .tbs-png')]);
  check(dl.suggestedFilename() === 'text-behind.png', 'text-behind-subject: PNG downloads');
  // drag moves the text: red pixels in the top fifth of the picture grow when the text is dragged up
  const topRed = () => page.$eval(C, (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, Math.floor(c.height * 0.2)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n; });
  await page.click(R + ' .tbs-center'); await page.waitForTimeout(200);
  const before = await topRed();
  await page.$eval(C, (c) => c.scrollIntoView({ block: 'center' }));
  const b = await page.$eval(C, (c) => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  await page.mouse.move(b[0] + b[2] * 0.5, b[1] + b[3] * 0.5); await page.mouse.down(); await page.mouse.move(b[0] + b[2] * 0.5, b[1] + b[3] * 0.08, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(300);
  const after = await topRed();
  check(after > before + 200, `text-behind-subject: dragging moves the text (${before} -> ${after})`);
};
