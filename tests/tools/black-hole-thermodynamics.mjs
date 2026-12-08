// #T2215 Black hole thermodynamics
export const path = '/science/black-hole-thermodynamics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/black-hole-thermodynamics/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  check((await txt('.bh-big')).includes('61.7 nK') && (await txt('.bh-big')).includes('1.049e+77') || (await txt('.bh-big')).includes('1.049 × 10⁷⁷'), `black-hole-thermodynamics: one solar mass (${await txt('.bh-big')})`);
  check((await txt('.bh-kread')).includes('0.6813'), `black-hole-thermodynamics: Davies point (${await txt('.bh-kread')})`);
  await page.selectOption('.bh-ex', '3'); await page.waitForTimeout(500);
  check((await txt('.bh-eread')).includes('195') || (await txt('.bh-eread')).includes('1.952'), `black-hole-thermodynamics: 1e11 kg lifetime (${await txt('.bh-eread')})`);
  check((await txt('.bh-eread')).includes('4.134 × 10¹¹') || (await txt('.bh-eread')).includes('4.134e+11'), 'black-hole-thermodynamics: mass evaporating in 13.787 Gyr');
  await page.fill('.bh-a', '0.9'); await page.fill('.bh-q', '0.9'); await page.waitForTimeout(300);
  check(await page.locator('.bh-err').isVisible() && (await txt('.bh-err')).includes('naked') && !(await txt('.bh')).includes('NaN'), 'black-hole-thermodynamics: over-extremal gives a message');
  check((await txt('.bh-ufacts')).includes('2.197'), `black-hole-thermodynamics: de Sitter temperature (${await txt('.bh-ufacts')})`);
  await page.fill('.bh-q', '0'); await page.waitForTimeout(300);
  const dl = page.waitForEvent('download'); await page.click('.bh-csv'); check((await dl).suggestedFilename().endsWith('.csv'), 'black-hole-thermodynamics: CSV downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.bh-epng'); check((await dl2).suggestedFilename().endsWith('.png'), 'black-hole-thermodynamics: PNG downloads');
};
