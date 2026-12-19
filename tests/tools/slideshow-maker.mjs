// #T2320 Slideshow maker
export const path = '/everyday/slideshow-maker/';
import { clickTrack } from '../../src/lib/sci/tempo.ts';
import { writeWav } from '../../src/lib/audio/pcm.ts';
const R = '.sm';
const fx = (n) => new URL('../fixtures/' + n, import.meta.url).pathname;
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/slideshow-maker/`); await page.waitForTimeout(500);
  check(await page.$eval(R + ' .sm-main', (e) => e.hidden), 'slideshow: hidden until photos are added');
  await page.setInputFiles(R + ' .sm-file', [fx('person.jpg'), fx('qr-url.png'), fx('person.jpg')]);
  await page.waitForFunction(() => document.querySelectorAll('.sm .sm-item').length === 3, null, { timeout: 20000 });
  let info = await page.textContent(R + ' .sm-info');
  // 3 photos x 3 s, transitions 0.6 s overlap twice: 9 - 1.2 = 7.8
  check(/3 photos, 0:07\.8 long, 1080 × 1920/.test(info), `slideshow: total with overlaps (${info})`);
  await page.selectOption(R + ' .sm-trans', 'none'); await page.fill(R + ' .sm-td', '0');
  info = await page.textContent(R + ' .sm-info');
  check(/0:09\.0 long/.test(info), `slideshow: no transition = 9 s (${info})`);
  await page.fill(R + ' .sm-all', '2');
  check(/0:06\.0 long/.test(await page.textContent(R + ' .sm-info')), 'slideshow: time for every photo');
  await page.selectOption(R + ' .sm-trans', 'fade'); await page.fill(R + ' .sm-td', '0.5');
  await page.fill(R + ' .sm-capin', 'Hello world');
  await page.click(R + ' .sm-item:nth-child(2) [data-a=up]');
  check((await page.$eval(R + ' .sm-item:first-child .sm-capin', (e) => e.value)) === '' && (await page.$eval(R + ' .sm-item:nth-child(2) .sm-capin', (e) => e.value)) === 'Hello world', 'slideshow: move later/earlier keeps captions with photos');
  // Music + fit to music (4 s of sound => 4 s show)
  const wav = Buffer.from(writeWav([Float32Array.from(clickTrack(22050, 4, 120, { seed: 1 }).x)], 22050));
  await page.setInputFiles(R + ' .sm-mfile', { name: 'm.wav', mimeType: 'audio/wav', buffer: wav });
  await page.waitForFunction(() => !document.querySelector('.sm .sm-fitrow').hidden, null, { timeout: 15000 });
  await page.check(R + ' .sm-fitmusic');
  info = await page.textContent(R + ' .sm-info');
  check(/0:04\.0 long/.test(info), `slideshow: fit to music length (${info})`);
  await page.$eval(R + ' .sm-scrub', (e) => { e.value = '1'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(400);
  const lit = await page.$eval(R + ' .sm-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++; return n / (d.length / 4); });
  check(lit > 0.3, `slideshow: preview shows a photo (${(lit * 100).toFixed(0)}% lit)`);
  await page.selectOption(R + ' .sm-res', '720'); await page.selectOption(R + ' .sm-shape', '1:1');
  await page.click(R + ' .sm-go');
  await page.waitForFunction(() => !document.querySelector('.sm .sm-outp').hidden || !document.querySelector('.sm .sm-err').hidden, null, { timeout: 150000 });
  await page.waitForFunction(() => document.querySelector('.sm .sm-result').readyState >= 1, null, { timeout: 10000 }).catch(() => {});
  const [size, dur] = await page.$eval(R + ' .sm-result', (v) => [[v.videoWidth, v.videoHeight], v.duration]);
  check(size.join('x') === '720x720' && Math.abs(dur - 4) < 0.25, `slideshow: result ${size} ${dur} s (${await page.textContent(R + ' .sm-err')})`);
};
