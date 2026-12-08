// #T1496 Crossword maker
export const path = '/everyday/crossword-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/crossword-maker/`); await page.waitForTimeout(300);
  const ac = await page.locator('.cwm .cwm-ac li').count(), dn = await page.locator('.cwm .cwm-dn li').count();
  check(ac >= 1 && dn >= 1 && ac + dn >= 7, `crossword: Across and Down clues listed (${ac} + ${dn})`);
  check((await page.locator('.cwm .cwm-c.l').count()) > 20, 'crossword: letter squares drawn');
  await page.fill('.cwm .cwm-in', 'cat: pet\nact: do\nxyz: odd one out');
  check((await page.textContent('.cwm .cwm-miss')).includes('XYZ'), 'crossword: a word that cannot cross is listed');
  await page.check('.cwm .cwm-mode');
  check((await page.locator('.cwm .cwm-c input').count()) >= 5, 'crossword: solve mode shows input squares');
  const inp = page.locator('.cwm .cwm-c input').first(); await inp.fill('q');
  check((await page.locator('.cwm .cwm-c.no').count()) === 1, 'crossword: a wrong letter is marked');
};
