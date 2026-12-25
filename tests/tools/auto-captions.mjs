// #T2300 Auto captions (on-device Whisper)
export const path = '/everyday/auto-captions/';
import { fjOpen, fjRender } from '../lib/fj-helpers.mjs';
import { gateReady } from '../creator-b6-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/auto-captions/`); await page.waitForTimeout(300);
  const W = '.acw', R = '.ac';
  check(await gateReady(page, W), 'auto-captions: speech model downloaded from fibub and ready');
  await fjOpen(page, R, 'v', 'speech.webm');
  await page.selectOption(`${R} .ac-lang`, 'english');
  await page.click(`${R} .ac-go`);
  await page.waitForFunction((r) => /Done in|went wrong|No speech/.test(document.querySelector(r + ' .ac-say').textContent), R, { timeout: 180000 });
  const say = await page.textContent(`${R} .ac-say`);
  check(/Done in/.test(say), `auto-captions: transcribed (${say})`);
  const srt = await page.$eval(`${R} [data-k=srt]`, (e) => e.value);
  check(/fellow Americans/i.test(srt) && /country/i.test(srt), 'auto-captions: hears the speech: ' + srt.replace(/\n/g, ' | ').slice(0, 160));
  check(/^1\n00:00:0\d,\d{3} --> 00:00:0\d,\d{3}\n/.test(srt), 'auto-captions: SRT time lines');
  await page.fill(`${R} .ac-maxw`, '3'); await page.dispatchEvent(`${R} .ac-maxw`, 'input');
  const n3 = (await page.$eval(`${R} [data-k=srt]`, (e) => e.value)).split('-->').length - 1;
  check(n3 >= 8, `auto-captions: 3 words per line gives more cues (${n3})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`${R} .ac-dl[data-f=vtt]`)]);
  check(dl.suggestedFilename() === 'speech.vtt', 'auto-captions: VTT downloads');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && r.duration > 10, `auto-captions: burned-in video made (${r.size}, ${r.duration}; ${r.text})`);
};
