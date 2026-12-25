// #T2303 Filler word remover (on-device Whisper)
export const path = '/everyday/filler-word-remover/';
import { fjOpen, fjRender } from '../lib/fj-helpers.mjs';
import { gateReady } from '../creator-b6-helpers.mjs';
const WORDS = [
  ['So,', 0, 0.3], ['um,', 0.4, 0.7], ['I', 0.8, 0.9], ['I', 1.0, 1.1], ['think', 1.2, 1.5], ['you', 1.6, 1.7], ['know', 1.75, 1.9], ['it', 2, 2.1],
  ['is', 2.2, 2.3], ['like', 2.4, 2.6], ['good.', 2.7, 3], ['Uh', 5, 5.2], ['yes', 5.3, 5.6],
].map(([text, start, end]) => ({ text, start, end }));
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/filler-word-remover/`); await page.waitForTimeout(300);
  const W = '.fww', R = '.fwr';
  check(await gateReady(page, W), 'filler-word-remover: speech model downloaded from fibub and ready');
  await fjOpen(page, R, 'v', 'speech.webm');
  // Worked example from the guide, fed as words.
  await page.evaluate((w) => window.__fwrSet(w), WORDS);
  const items = () => page.locator(`${R} .fwr-list li`).count();
  check((await items()) === 3, `filler-word-remover: worked example finds 3 cuts (${await items()})`);
  const tick = async (label) => { await page.locator(`${R} .fwr-kinds input[value="${label}"]`).check(); await page.waitForTimeout(200); };
  await tick('like'); await tick('you know');
  check((await items()) === 5, `filler-word-remover: like and you know add 2 (${await items()})`);
  const sum = await page.textContent(`${R} .fwr-sum`);
  check(/^5 cuts: 0:11\.0 becomes 0:09\.[4-6], saving 1\.[4-6] s/.test(sum), `filler-word-remover: time saved (${sum})`);
  await page.locator(`${R} .fwr-list li input`).first().uncheck(); await page.waitForTimeout(200);
  check((await page.textContent(`${R} .fwr-sum`)).startsWith('4 cuts'), 'filler-word-remover: unticking keeps that one');
  // The real model on the speech clip.
  await page.click(`${R} .fwr-go`);
  await page.waitForFunction((r) => /Done in|went wrong|No speech/.test(document.querySelector(r + ' .fwr-say').textContent), R, { timeout: 180000 });
  const tx = await page.textContent(`${R} .fwr-text`);
  check(/Americans/i.test(tx), 'filler-word-remover: transcript heard (' + tx.slice(0, 80) + ')');
  await page.locator(`${R} .fwr-kinds input[value="pause"]`).check(); await page.waitForTimeout(200);
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && r.duration > 3 && r.duration <= 11.05, `filler-word-remover: video made (${r.size}, ${r.duration}; ${r.text})`);
};
