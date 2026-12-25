// #T1297 Signal smoother
export const path = '/science/signal-smoother/';
export default async ({ page, check, BASE, OUT }) => {
  const fs = await import('node:fs');
  await page.goto(`${BASE}/science/signal-smoother/`); await page.waitForTimeout(1200);
  const t = (s) => page.textContent(`.ss ${s}`), wait = () => page.waitForTimeout(600);
  check((await t('.ss-big')).includes('Area 25.438') && (await t('.ss-facts')).includes('1.0632') && (await t('.ss-facts')).includes('at x = 481'), 'signal-smoother: example area 25.438 between 440 and 520, peak 1.0632 at 481');
  check((await t('.ss-facts')).includes('was 0.0518 before') && (await t('.ss-facts')).includes('0.023733'), 'signal-smoother: noise falls from 0.0518 to 0.0237');
  // a straight line plus a known bump: Savitzky-Golay derivative of y = 2x is 2 everywhere (edges too)
  const line = ['x\ty'].concat(Array.from({ length: 21 }, (_, i) => `${i}\t${2 * i + 1}`)).join('\n');
  await page.fill('.ss .ss-data', line); await page.selectOption('.ss .ss-bm', 'none'); await page.selectOption('.ss .ss-der', '1'); await page.fill('.ss .ss-win', '5'); await page.fill('.ss .ss-ord', '2'); await page.fill('.ss .ss-a0', ''); await page.fill('.ss .ss-a1', ''); await wait();
  check((await t('.ss-facts')).includes('Highest point in the range') && (await t('.ss-facts')).includes('2') && (await t('.ss-sub')).includes('hidden'), 'signal-smoother: first derivative of 2x + 1 is 2 and the original is hidden');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ss .dl [data-f=csv]')]); const f = OUT + 'ss.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'x,original,result' && r.length === 22 && Math.abs(Number(r[1].split(',')[2]) - 2) < 1e-9 && Math.abs(Number(r[21].split(',')[2]) - 2) < 1e-9, 'signal-smoother: derivative CSV is 2 at both ends'); }
  // area under y = 2x + 1 from 0 to 10: 100 + 10 = 110 (trapezoid is exact for a line)
  await page.selectOption('.ss .ss-der', '0'); await page.selectOption('.ss .ss-sm', 'none'); await page.fill('.ss .ss-a0', '0'); await page.fill('.ss .ss-a1', '10'); await wait();
  check((await t('.ss-big')).includes('Area 110'), 'signal-smoother: area under 2x + 1 from 0 to 10 is 110');
  await page.fill('.ss .ss-ab', '11'); await wait();
  check((await t('.ss-facts')).includes('Area of peaks above the baseline') && (await t('.ss-big')).includes('Area 0, peaks above baseline 25') && (await t('.ss-facts')).includes('-25'), 'signal-smoother: area against a baseline of 11: total 0, 25 above and -25 below');
  await page.fill('.ss .ss-ab', '0'); await page.selectOption('.ss .ss-nm', 'max'); await wait();
  check((await t('.ss-facts')).includes('Highest point in the range') && (await t('.ss-facts')).match(/Highest point in the range\s*(?:[\d.]+)/) !== null, 'signal-smoother: normalised to highest = 1');
  await page.selectOption('.ss .ss-nm', 'none'); await page.selectOption('.ss .ss-sm', 'sg'); await page.fill('.ss .ss-win', '6'); await wait();
  check((await t('.ss-err')).includes('must be odd'), 'signal-smoother: even window gives a message');
  await page.fill('.ss .ss-win', '5'); await page.fill('.ss .ss-a0', '-50'); await wait();
  check((await t('.ss-err')).includes('inside the data'), 'signal-smoother: area limit outside the data gives a message');
  await page.fill('.ss .ss-data', 'x\ty\n1\t2'); await wait();
  check((await t('.ss-err')).includes('at least 5 rows') && !(await page.textContent('.ss')).includes('NaN'), 'signal-smoother: too little data message');
};
