// #T2213 Padé summation and continuation
export const path = '/science/pade-summation/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/pade-summation/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  check((await txt('.ps-res')).includes('Borel-Padé [10/10]0.7226572338') && (await txt('.ps-res')).includes('Direct Padé [10/10]0.7226578548'), `pade-summation: Euler series at x = 0.5 (${(await txt('.ps-res')).slice(0, 200)})`);
  await page.selectOption('.ps-ex', '1'); await page.waitForTimeout(800);
  check((await txt('.ps-res')).includes('Borel-Padé [15/15]0.8037705696') && (await txt('.ps-res')).includes('0.8037706512'), `pade-summation: anharmonic oscillator g = 1 (${(await txt('.ps-res')).slice(-160)})`);
  await page.fill('.ps-x', '-1'); await page.waitForTimeout(300);
  check(await page.locator('.ps-err').isVisible() && !(await txt('.ps')).includes('NaN'), 'pade-summation: negative coupling gives a message');
  await page.selectOption('.ps-ex', '3'); await page.waitForTimeout(500);
  check((await txt('.ps-res')).includes('1.609437'), `pade-summation: ln(1+x) at x = 4 continued past the radius (${(await txt('.ps-res')).slice(0, 220)})`);
  check((await txt('.ps-tread')).includes('True value 5.7978837'), `pade-summation: Thiele tan (${(await txt('.ps-tread')).slice(0, 120)})`);
  check((await txt('.ps-mread')).includes('Used 16 Matsubara points'), `pade-summation: N-point Padé readout (${(await txt('.ps-mread')).slice(0, 160)})`);
  await page.fill('.ps-mn', '1'); await page.waitForTimeout(300);
  check(await page.locator('.ps-merr').isVisible(), 'pade-summation: too few Matsubara points gives a message');
  const dl = page.waitForEvent('download'); await page.click('.ps-csv'); check((await dl).suggestedFilename().endsWith('.csv'), 'pade-summation: CSV downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.ps-png'); check((await dl2).suggestedFilename().endsWith('.png'), 'pade-summation: PNG downloads');
};
