// #T2323 Video watermark
export const path = '/everyday/video-watermark/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-watermark/`); await page.waitForTimeout(300);
  const R = '.vwm';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('"@yourname" on a 320 × 240, 2.0 s video'), `watermark: plan (${await page.textContent(R + ' .fj-plan')})`);
  await fjOpenMade(page, R, 'logo', 'image', '#ff0000', 100, 100);
  await page.fill(R + ' [data-k=op]', '100'); await page.fill(R + ' [data-k=size]', '30'); await page.uncheck(R + ' [data-k=shadow]'); await page.waitForTimeout(700);
  check((await page.textContent(R + ' .fj-plan')).startsWith('Logo and "@yourname"'), 'watermark: logo added');
  // The logo's red border sits in the bottom-right quarter, not the top-left.
  const red = await page.$eval(R + ' .fj-canvas', (c) => { const x = c.getContext('2d'), q = (x0, y0) => { const d = x.getImageData(x0, y0, c.width / 2, c.height / 2).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 230 && d[i + 1] < 30 && d[i + 2] < 30) n++; return n; }; return [q(c.width / 2, c.height / 2), q(0, 0)]; });
  check(red[0] > red[1] + 1000, `watermark: bottom-right logo (red pixels bottom-right vs top-left ${red})`);
  await page.selectOption(R + ' [data-k=pos]', 'tl'); await page.waitForTimeout(600);
  const red2 = await page.$eval(R + ' .fj-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width / 2, c.height / 2).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 230 && d[i + 1] < 30 && d[i + 2] < 30) n++; return n; });
  check(red2 > red[1] + 1000, `watermark: moves to top left (${red2} vs ${red[1]})`);
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240', `watermark: result (${r.size}; ${r.text})`);
};
