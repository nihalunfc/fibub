// #T2338 Thumbnail maker (on-device AI cut-out for the person layer)
import { readFileSync } from 'node:fs';
import { gateReady, openPhoto, px } from '../creator-b6-helpers.mjs';
export const path = '/everyday/thumbnail-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/thumbnail-maker/`); await page.waitForTimeout(300);
  const R = '.tm', C = R + ' .tm-canvas';
  const size = await page.$eval(C, (c) => [c.width, c.height]);
  check(size.join('x') === '1280x720', 'thumbnail-maker: canvas is 1280x720');
  const bg = await px(page, C, 0.01, 0.99);
  check(bg[0] < 60 && bg[2] > 200, `thumbnail-maker: first layout has its blue background (${bg})`);
  const whiteText = () => page.$eval(C, (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let w = 0, y = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) w++; if (d[i] > 240 && d[i + 1] > 210 && d[i + 2] < 60) y++; } return [w, y]; });
  const [w1, y1] = await whiteText();
  check(w1 > 5000 && y1 > 3000, `thumbnail-maker: text rows in two colours (white ${w1}, yellow ${y1})`);
  await page.click(R + ' .tm-layouts button:nth-child(4)'); await page.waitForTimeout(200);
  const bg2 = await px(page, C, 0.01, 0.99);
  check(bg2[0] > 150 && bg2[1] < 60, `thumbnail-maker: "Big title only" layout has a red background (${bg2})`);
  const items0 = await page.$$eval(R + ' .tm-items button', (b) => b.length);
  await page.click(R + ' [data-add=arrow]'); await page.click(R + ' [data-add=circle]'); await page.click(R + ' [data-add=rect]');
  check((await page.$$eval(R + ' .tm-items button', (b) => b.length)) === items0 + 3, 'thumbnail-maker: arrow, circle and box can be added');
  await page.click(R + ' [data-ord=del]'); check((await page.$$eval(R + ' .tm-items button', (b) => b.length)) === items0 + 2, 'thumbnail-maker: an item can be deleted');
  // drag the selected box item to the top left corner
  const box = await page.$eval(C, (c) => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  const [dl0] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .tm-jpg')]);
  const jb = readFileSync(await dl0.path());
  check(dl0.suggestedFilename() === 'thumbnail.jpg' && jb.length < 2 * 1048576 && jb[0] === 0xff && jb[1] === 0xd8, `thumbnail-maker: JPG under 2 MB (${jb.length} bytes)`);
  // with the AI: person item appears
  check(await gateReady(page, R), 'thumbnail-maker: models downloaded from fibub and ready');
  check(/Done/.test(await openPhoto(page, R)), 'thumbnail-maker: person found');
  await page.waitForTimeout(500);
  check((await page.$$eval(R + ' .tm-items button', (b) => b.map((x) => x.textContent))).some((t) => /Person/.test(t)), 'thumbnail-maker: a Person item was added');
  await page.click(R + ' .tm-layouts button:nth-child(1)'); await page.waitForTimeout(500);
  const sw = await px(page, C, 0.97, 0.3);
  const [w2] = await whiteText();
  check(w2 !== w1, `thumbnail-maker: the person layer changes the picture (${w1} -> ${w2}; right edge ${sw})`);
  await page.fill(R + ' .tm-mb', '0.5');
  const [dl1] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .tm-jpg')]);
  const jb1 = readFileSync(await dl1.path());
  check(jb1.length < 0.5 * 1048576 * 1.02 || /over the limit/.test(await page.textContent(R + ' .tm-size')), `thumbnail-maker: a 0.5 MB limit is met or reported (${jb1.length})`);
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .tm-png')]);
  check(dl2.suggestedFilename() === 'thumbnail.png', 'thumbnail-maker: PNG downloads');
};
