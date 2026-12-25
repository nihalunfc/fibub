// #T1368 Continued fractions
export const path = '/science/continued-fractions/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/continued-fractions/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  check((await txt('.cf-big')).includes('[4; 2, 6, 7]') && (await txt('.cf-big')).includes('[4; 2, 6, 6, 1]'), `continued-fractions: 415/93 = [4; 2, 6, 7] and other form (${(await txt('.cf-big')).slice(0, 80)})`);
  await page.selectOption('.cf-ex', 'pi'); await page.waitForTimeout(800);
  const t = await txt('.cf-tbl');
  check((await txt('.cf-big')).includes('[3; 7, 15, 1, 292, 1, 1, 1, 2') && t.includes('355/113') && t.includes('103993/33102'), 'continued-fractions: pi = [3; 7, 15, 1, 292, ...] with convergents 355/113');
  await page.selectOption('.cf-ex', 'sqrt61'); await page.waitForTimeout(800);
  check((await txt('.cf-big')).includes('period 11') && (await txt('.cf-big')).includes('1766319049') && (await txt('.cf-big')).includes('226153980'), 'continued-fractions: sqrt(61) period 11, Pell solution');
  await page.selectOption('.cf-ex', 'trunc'); await page.waitForTimeout(800);
  check((await txt('.cf-big')).includes('pin down only the first'), 'continued-fractions: 3.14159 is flagged as a truncated decimal');
  await page.fill('.cf-in', '1/0'); await page.waitForTimeout(300);
  check((await page.locator('.cf-err').isVisible()) && !(await txt('.cf')).includes('NaN'), 'continued-fractions: 1/0 gives a message');
  await page.fill('.cf-in', 'hello'); await page.waitForTimeout(300);
  check(await page.locator('.cf-err').isVisible(), 'continued-fractions: junk gives a message');
  await page.fill('.cf-in', 'sqrt2'); await page.waitForTimeout(500);
  await page.click('[data-v="tree"]'); await page.waitForTimeout(600);
  check((await txt('.cf-fy')).includes('F5 has 11 fractions'), 'continued-fractions: Farey F5 has 11 fractions');
  await page.fill('.cf-in', '415/93'); await page.waitForTimeout(500);
  check((await txt('.cf-path')).includes('4, 2, 6, 6'), `continued-fractions: tree path run lengths 4, 2, 6, 6 (${(await txt('.cf-path')).slice(0, 80)})`);
  await page.click('[data-v="gauss"]'); await page.waitForTimeout(500);
  await page.click('.cf-rand'); await page.waitForTimeout(1500);
  const s = await txt('.cf-stats');
  const m = /share of 1s ([\d.]+) %/.exec(s);
  check(m && Math.abs(Number(m[1]) - 41.5) < 1.5 && s.includes('2.6854'), `continued-fractions: random numbers give 41.5 % ones and Khinchin 2.6854 (${s.slice(0, 100)})`);
  await page.screenshot({ path: `${OUT}continued-fractions.png`, fullPage: true });
};
