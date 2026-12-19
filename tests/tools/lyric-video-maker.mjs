// #T2333 Lyric video maker
export const path = '/everyday/lyric-video-maker/';
import { clickTrack } from '../../src/lib/sci/tempo.ts';
import { writeWav } from '../../src/lib/audio/pcm.ts';
const R = '.lv';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/lyric-video-maker/`); await page.waitForTimeout(500);
  check(await page.$eval(R + ' .lv-main', (e) => e.hidden), 'lyric: hidden until lyrics are used');
  const wav = Buffer.from(writeWav([Float32Array.from(clickTrack(22050, 8, 100, { seed: 1 }).x)], 22050));
  await page.setInputFiles(R + ' .lv-sfile', { name: 'song.wav', mimeType: 'audio/wav', buffer: wav });
  await page.waitForFunction(() => /8\.\d s/.test(document.querySelector('.lv .lv-sinfo').textContent), null, { timeout: 20000 });
  await page.fill(R + ' .lv-text', 'Hello darkness my old friend\n\nI have come to talk with you again\nBecause a vision softly creeping');
  await page.click(R + ' .lv-use');
  check((await page.$$eval(R + ' .lv-line', (e) => e.length)) === 3, 'lyric: blank rows skipped, 3 lines');
  check(/Next: Hello/.test(await page.textContent(R + ' .lv-next')), 'lyric: next line shown');
  // Type times instead of tapping
  const t = await page.$$(R + ' .lv-line input.t');
  await t[0].fill('0.5'); await t[1].fill('2.5'); await t[2].fill('5');
  check(/3 of 3 lines timed/.test(await page.textContent(R + ' .lv-info')), `lyric: all timed (${await page.textContent(R + ' .lv-info')})`);
  // Tap: clear, start, tap once
  await page.click(R + ' .lv-clear');
  await page.click(R + ' .lv-start'); await page.waitForTimeout(700); await page.click(R + ' .lv-tap');
  const first = +(await page.$eval(R + ' .lv-line input.t', (e) => e.value));
  check(first > 0.2 && first < 3, `lyric: tap sets the first line time (${first})`);
  await page.click(R + ' .lv-back');
  check((await page.$eval(R + ' .lv-line input.t', (e) => e.value)) === '', 'lyric: back one line clears it');
  await page.click(R + ' .lv-clear');
  const t2 = await page.$$(R + ' .lv-line input.t');
  await t2[0].fill('0.5'); await t2[1].fill('2.5'); await t2[2].fill('5');
  await page.selectOption(R + ' .lv-anim', 'karaoke');
  await page.$eval(R + ' .lv-scrub', (e) => { e.value = '1.5'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(600);
  const lit = await page.$eval(R + ' .lv-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 200) n++; return n; });
  check(lit > 200, `lyric: text drawn on the preview (${lit} bright pixels)`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .lv-lrcsave')]);
  const lrc = readFileSync(await dl.path(), 'utf8');
  check(/\[00:00\.50\]Hello darkness/.test(lrc) && /\[00:05\.00\]Because/.test(lrc), `lyric: LRC file (${JSON.stringify(lrc)})`);
  await page.fill(R + ' .lv-len', '4'); await page.selectOption(R + ' .lv-res', '720');
  await page.click(R + ' .lv-go');
  await page.waitForFunction(() => !document.querySelector('.lv .lv-outp').hidden || !document.querySelector('.lv .lv-err').hidden, null, { timeout: 150000 });
  await page.waitForFunction(() => document.querySelector('.lv .lv-result').readyState >= 1, null, { timeout: 10000 }).catch(() => {});
  const [size, dur] = await page.$eval(R + ' .lv-result', (v) => [[v.videoWidth, v.videoHeight], v.duration]);
  check(size.join('x') === '720x1280' && Math.abs(dur - 4) < 0.25, `lyric: result ${size} ${dur} s (${await page.textContent(R + ' .lv-err')})`);
  // LRC import
  await page.setInputFiles(R + ' .lv-lrc', { name: 'a.lrc', mimeType: 'text/plain', buffer: Buffer.from('[00:01.00]One\n[00:03.50]Two\n') });
  await page.waitForTimeout(300);
  check((await page.$$eval(R + ' .lv-line', (e) => e.length)) === 2 && (await page.$eval(R + ' .lv-line input.t', (e) => e.value)) === '1.00', 'lyric: LRC import');
};
