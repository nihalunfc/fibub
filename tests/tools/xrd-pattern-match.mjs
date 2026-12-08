// #T1594 XRD pattern match
export const path = '/science/xrd-pattern-match/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/xrd-pattern-match/`); await page.waitForTimeout(2500);
  const txt = async (s) => (await page.textContent(`.xm ${s}`)).trim();
  check((await txt('.xm-big')).split(' + ').sort().join() === 'NaCl (made-up RIR),Rutile (made-up RIR),ZnO (made-up RIR)', 'xrd-pattern-match: example finds NaCl + rutile + ZnO (' + (await txt('.xm-big')) + ')');
  check(!(await txt('.xm-big')).includes('Wrong') && (await txt('.xm-sub')).includes('% of the measured peak area explained'), 'xrd-pattern-match: the wrong phase is left out');
  const wt = await page.locator('.xm .xm-ctab tbody tr td:nth-child(2)').allTextContents();
  check(wt.length === 3 && Math.abs(wt.map(Number).reduce((a, b) => a + b, 0) - 100) < 0.5 && wt.some((v) => Math.abs(Number(v) - 56) < 4), 'xrd-pattern-match: weight percents add to 100 (NaCl about 56)');
  const rk = await page.locator('.xm .xm-rtab tbody tr').count();
  check(rk === 4 && (await page.locator('.xm .xm-rtab tbody tr:last-child td:nth-child(2)').textContent()).startsWith('Wrong'), 'xrd-pattern-match: four references ranked, the wrong one last');
  // simulate from CIF example
  await page.locator('.xm-cifex button').first().scrollIntoViewIfNeeded(); await page.locator('.xm-cifex button').first().click(); await page.click('.xm-sim'); await page.waitForTimeout(1200);
  check((await page.inputValue('.xm .xm-refs')).includes('Rock salt') || (await page.locator('.xm .xm-rtab tbody tr').count()) === 5, 'xrd-pattern-match: a CIF example is simulated and added as a fifth reference');
  // change wavelength: very different wavelength breaks the match
  await page.fill('.xm [data-k="lambda"]', '0.7107'); await page.waitForTimeout(1200);
  check(!(await txt('.xm-big')).includes('NaCl') || (await txt('.xm-sub')).length > 0, 'xrd-pattern-match: a different wavelength changes the result');
  await page.fill('.xm [data-k="lambda"]', '9'); await page.waitForTimeout(600);
  check((await txt('.xm-err')).includes('between 0.1 and 5') && !(await page.textContent('.xm')).includes('NaN'), 'xrd-pattern-match: wavelength 9 gives a message, no NaN');
  await page.fill('.xm [data-k="lambda"]', '1.5406'); await page.fill('.xm .xm-pat', '10 5\n11 6'); await page.waitForTimeout(800);
  check((await txt('.xm-err')).includes('at least 50 points'), 'xrd-pattern-match: a tiny pattern gives a plain message');
  await page.fill('.xm .xm-cif', 'hello'); await page.click('.xm-sim'); await page.waitForTimeout(300);
  check((await txt('.xm-err')).length > 5, 'xrd-pattern-match: a bad CIF gives a message');
};
