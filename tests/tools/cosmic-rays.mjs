// #T2014 Cosmic rays
export const path = '/science/cosmic-rays/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/cosmic-rays/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  check((await txt('.cr-read')).includes('B/C = 0.21') && (await txt('.cr-read')).includes('X = 6.32'), `cosmic-rays: leaky box at 10 GV gives X = 6.32 and B/C = 0.21 (${await txt('.cr-read')})`);
  await page.selectOption('.cr-ex', '3'); await page.waitForTimeout(500);
  check((await txt('.cr-read')).includes('grammage X = 13.3') || (await txt('.cr-read')).includes('X = 13.3'), `cosmic-rays: diffusion halo grammage at 10 GV (${await txt('.cr-read')})`);
  await page.fill('.cr-l', '0.01'); await page.waitForTimeout(300);
  check(await page.locator('.cr-err').isVisible() && !(await txt('.cr')).includes('NaN'), 'cosmic-rays: halo lower than the disc gives a message');
  await page.selectOption('.cr-ex', '0'); await page.waitForTimeout(300);
  check((await txt('.cr-mread')).includes('0.3 GeV/n'), `cosmic-rays: modulation readout (${(await txt('.cr-mread')).slice(0, 120)})`);
  check((await txt('.cr-hread')).includes('E_max') && (await txt('.cr-hread')).includes('4.625') , `cosmic-rays: Hillas 100 uG x 5 pc x beta 0.01 = 4.6 PeV (${(await txt('.cr-hread')).slice(0, 90)})`);
  await page.fill('.cr-hbeta', '5'); await page.waitForTimeout(200);
  check(await page.locator('.cr-herr').isVisible(), 'cosmic-rays: beta above 1 gives a message');
  await page.fill('.cr-hbeta', '1'); await page.fill('.cr-hb', '3'); await page.fill('.cr-hr', '1e5'); await page.waitForTimeout(200);
  check((await txt('.cr-hread')).includes('277519'), `cosmic-rays: Hillas for 3 uG over 100 kpc (${(await txt('.cr-hread')).slice(0, 80)})`);
  check((await txt('.cr-thr')).includes('144.69') && (await txt('.cr-lread')).includes('0.64'), `cosmic-rays: thresholds and electron loss (${(await txt('.cr-lread')).slice(0, 80)})`);
  const dl = page.waitForEvent('download'); await page.click('.cr-csv'); check((await dl).suggestedFilename().endsWith('.csv'), 'cosmic-rays: CSV downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.cr-png'); check((await dl2).suggestedFilename().endsWith('.png'), 'cosmic-rays: PNG downloads');
  await page.screenshot({ path: OUT + 'cosmic-rays-375.png', fullPage: true });
};
