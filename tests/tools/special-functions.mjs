// #T1283 Special functions
export const path = '/science/special-functions/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/special-functions/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default J_0: first zero 2.4048256 and J0(1.5) = 0.5118276717
  check((await txt('.sf-pts')).includes('2.4048256'), `special-functions: J0 first zero 2.4048256 (${(await txt('.sf-pts')).slice(0, 80)})`);
  await page.fill('.sf-at', '1');
  check((await txt('.sf-vals')).includes('0.765197686558'), 'special-functions: J0(1) = 0.765197686558 to 12 digits');
  // order slider: nu = 0.5 -> J(2) = sqrt(2/(pi*2)) sin 2 = 0.5130161366
  await page.fill('.sf-pv', '0.5'); await page.dispatchEvent('.sf-pv', 'input'); await page.fill('.sf-at', '2');
  check((await txt('.sf-vals')).includes('0.513016136'), `special-functions: J_0.5(2) = 0.5130161366 (${(await txt('.sf-vals')).slice(0, 90)})`);
  // gamma: poles and Gamma(0.5)
  await page.selectOption('.sf-fn', 'gamma'); await page.waitForTimeout(400); await page.fill('.sf-at', '0.5');
  check((await txt('.sf-vals')).includes('1.77245385091') && (await txt('.sf-pts')).includes('Poles'), 'special-functions: Gamma(0.5) = 1.77245385091 and poles listed');
  // edge: pole value and bad range
  await page.fill('.sf-at', '-2');
  check((await txt('.sf-vals')).includes('not defined') && !(await txt('.sf')).includes('NaN'), 'special-functions: Gamma(-2) says not defined, no NaN');
  await page.fill('.sf-a', '5'); await page.fill('.sf-b', '1');
  check(await page.locator('.sf-err').isVisible(), 'special-functions: reversed range gives a message');
  await page.fill('.sf-a', '-5'); await page.fill('.sf-b', '5');
  // zeta critical line: first zero 14.1347
  await page.selectOption('.sf-fn', 'zetacrit'); await page.waitForTimeout(800);
  check((await txt('.sf-pts')).includes('14.1347251'), `special-functions: Z(t) first zero 14.1347251 (${(await txt('.sf-pts')).slice(0, 120)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sf-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'special-functions: CSV downloads');
};
