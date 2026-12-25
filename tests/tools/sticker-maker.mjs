// #T2357 Sticker maker (on-device AI)
import { readFileSync } from 'node:fs';
import { gateReady, openPhoto, px } from '../creator-b6-helpers.mjs';
export const path = '/everyday/sticker-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sticker-maker/`); await page.waitForTimeout(300);
  const R = '.stk';
  check(await gateReady(page, R), 'sticker-maker: models downloaded from fibub and ready');
  check(/Done/.test(await openPhoto(page, R)), 'sticker-maker: person found');
  await page.waitForFunction(() => /KB/.test(document.querySelector('.stk-info').textContent), null, { timeout: 30000 });
  const sz = await page.$eval(R + ' .stk-canvas', (c) => [c.width, c.height]);
  check(sz.join('x') === '512x512', 'sticker-maker: sticker is 512x512');
  const corner = await px(page, R + ' .stk-canvas', 0.01, 0.01), mid = await px(page, R + ' .stk-canvas', 0.5, 0.5);
  check(corner[3] === 0 && mid[3] === 255, `sticker-maker: corner see-through, middle solid (${corner[3]}, ${mid[3]})`);
  // outline: with a 20 px outline there is a white pixel somewhere that is not in the cut-out (count white pixels grows)
  const whites = async () => page.$eval(R + ' .stk-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250 && d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250) n++; return n; });
  await page.$eval(R + ' .stk-ol', (e) => { e.value = '0'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(300);
  const w0 = await whites();
  await page.$eval(R + ' .stk-ol', (e) => { e.value = '20'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(400);
  const w20 = await whites();
  check(w20 > w0 + 2000, `sticker-maker: outline adds white pixels (${w0} -> ${w20})`);
  const info = await page.textContent(R + ' .stk-info'), kb = +(info.match(/(\d+) KB/) || [])[1];
  check(kb > 0 && kb <= 100, `sticker-maker: WebP under 100 KB (${info})`);
  await page.fill(R + ' .stk-text', 'Hi'); await page.waitForTimeout(400);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .stk-dl')]);
  const buf = readFileSync(await dl.path());
  check(dl.suggestedFilename() === 'sticker.webp' && buf.length <= 102400 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP', `sticker-maker: downloaded WebP ${buf.length} bytes`);
  await page.click(R + ' .stk-add'); await page.click(R + ' .stk-add'); await page.waitForTimeout(500);
  check((await page.textContent(R + ' .stk-pn')) === '2', 'sticker-maker: two stickers in the pack');
  const [zp] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .stk-zip')]);
  const z = readFileSync(await zp.path());
  check(zp.suggestedFilename() === 'sticker-pack.zip' && z[0] === 0x50 && z[1] === 0x4b && z.includes(Buffer.from('sticker-02.webp')), 'sticker-maker: ZIP holds sticker-01 and sticker-02');
  // limit edge: a tiny limit still ends with a message, not an error
  await page.fill(R + ' .stk-kb', '20'); await page.waitForTimeout(500);
  check((await page.textContent(R + ' .stk-info')).length > 10, 'sticker-maker: a 20 KB limit still reports a result');
};
