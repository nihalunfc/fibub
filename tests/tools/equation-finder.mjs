// #T1336 Equation finder
export const path = '/science/equation-finder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/equation-finder/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.ef ${s}`)).trim();
  const pick = async (label) => { await page.selectOption('.ef .ef-ex', { label }); await page.waitForTimeout(1500); };
  check((await txt('.ef-best')).replace(/\s/g, '') === 'y=2+3·x^2', 'equation-finder: y = 3x^2 + 2 gives "' + (await txt('.ef-best')) + '"');
  check((await txt('.ef-status')).includes('Exact'), 'equation-finder: exact fit is announced');
  check((await page.$$('.ef-table tbody tr')).length >= 2, 'equation-finder: ranked list has several candidates');
  await pick('Lorenz system (chaos)');
  const lor = await txt('.ef-best');
  const l2 = lor.replace(/\s+/g, ''); check(l2.includes('dx/dt=−10·x+10·y') && l2.includes('x·y') && l2.includes('28·x'), 'equation-finder: Lorenz recovered: ' + lor.replace(/\n/g, ' | '));
  await pick('Damped oscillator (x and v over time)');
  const o2 = (await txt('.ef-best')).replace(/\s+/g, ''); check(o2.includes('−4·x') && o2.includes('−0.4·v'), 'equation-finder: oscillator coefficients -4 and -0.4');
  await pick('Broken: the right term is not in the library');
  check((await txt('.ef-why')).includes('Why') && (await page.textContent('.ef-best')).includes('x^'), 'equation-finder: missing-term example explained and gives a polynomial');
  await pick('Broken: noisy Lorenz (slopes are ruined)');
  check((await txt('.ef-why')).includes('noise') && (await page.$$('.ef-table tbody tr')).length > 2, 'equation-finder: noisy example explained');
  await pick('y = 2 sin(x) + 0.5 x (needs sin in the library)'); await page.click('.ef-meth[data-m=sym]'); await page.waitForTimeout(9000);
  check((await txt('.ef-best')).includes('sin'), 'equation-finder: symbolic regression finds sin: ' + (await txt('.ef-best')));
  await page.fill('.ef-data', 'hello'); await page.waitForTimeout(800);
  check(!(await page.$eval('.ef-err', (e) => e.hidden)) && !(await page.textContent('.ef')).includes('NaN'), 'equation-finder: bad text gives a friendly message');
};
