// #T1677 Quadratic forms
export const path = '/science/quadratic-forms/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/quadratic-forms/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const setF = async (a, b, c) => { await page.fill('.qf-a', String(a)); await page.fill('.qf-b', String(b)); await page.fill('.qf-c', String(c)); await page.waitForTimeout(400); };
  // default x^2 + 5y^2: D = -20, class number 2, five primes below 100 coloured
  check((await txt('.qf-facts')).includes('−20') && /Class number h\(D\) 2/.test(await txt('.qf-facts')), `quadratic-forms: x^2 + 5y^2 has D = -20 and h = 2 (${(await txt('.qf-facts')).slice(0, 120)})`);
  check((await page.locator('.qf-chips span.y').count()) === 5, 'quadratic-forms: x^2 + 5y^2 represents 5, 29, 41, 61, 89 below 100');
  check((await txt('.qf-reps')).includes('4 integer solutions') && (await txt('.qf-reps')).includes('(3, 2)'), `quadratic-forms: 29 = 3^2 + 5*2^2 has 4 solutions (${(await txt('.qf-reps')).slice(0, 100)})`);
  check((await txt('.qf-cong')).includes('overlap') || (await txt('.qf-cong')).includes('mod 80'), 'quadratic-forms: the congruence note appears');
  // D = -23: class number 3 and a composition table
  await setF(1, 1, 6);
  check(/Class number h\(D\) 3/.test(await txt('.qf-facts')) && await page.locator('.qf-cayley').isVisible(), 'quadratic-forms: D = -23 has h = 3 and a composition table');
  // big form reduces to (3, 1, 3)
  await setF(33, 47, 17);
  check((await txt('.qf-say')).includes('(3, 1, 3)'), `quadratic-forms: (33, 47, 17) reduces to (3, 1, 3) (${(await txt('.qf-say')).slice(0, 120)})`);
  await page.fill('.qf-step', '1'); await page.dispatchEvent('.qf-step', 'input'); await page.waitForTimeout(300);
  check((await txt('.qf-hpnote')).includes('Step 1'), 'quadratic-forms: the step slider moves the point');
  // indefinite: D = 65, 2 cycles of 6
  await setF(1, 7, -4);
  check(/Cycles \(narrow classes\) 2/.test(await txt('.qf-facts')) && (await txt('.qf-tbl')).includes('6'), `quadratic-forms: D = 65 has two cycles (${(await txt('.qf-facts')).slice(0, 140)})`);
  // D = 60: four cycles
  await page.selectOption('.qf-ex', 'c60'); await page.waitForTimeout(500);
  check(/Cycles \(narrow classes\) 4/.test(await txt('.qf-facts')) && (await txt('.qf-why')).includes('norm +1'), 'quadratic-forms: D = 60 has four cycles and explains why');
  // perfect square and bad input
  await setF(1, 0, -1);
  check((await txt('.qf-say')).includes('perfect square'), 'quadratic-forms: x^2 - y^2 says D is a perfect square');
  await setF(1, 2, 1);
  check(await page.locator('.qf-err').isVisible() && !(await txt('.qf')).includes('NaN'), 'quadratic-forms: D = 0 gives a message');
  await setF('x', 0, 1);
  check(await page.locator('.qf-err').isVisible(), 'quadratic-forms: letters give a message');
  // Euler's prime-making form
  await page.selectOption('.qf-ex', 'euler'); await page.waitForTimeout(500);
  check(/Class number h\(D\) 1/.test(await txt('.qf-facts')) && (await txt('.qf-facts')).includes('−163'), 'quadratic-forms: x^2 + xy + 41y^2 has D = -163 and h = 1');
  for (const c of ['.qf-hp', '.qf-lat']) {
    await page.locator(c).scrollIntoViewIfNeeded();
    const n = await page.evaluate((s) => { const el = document.querySelector(s); const d = el.getContext('2d').getImageData(0, 0, el.width, el.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 64) set.add(d[i] | d[i + 1] << 8 | d[i + 2] << 16); return set.size; }, c);
    check(n > 3, `quadratic-forms: ${c} is painted (${n} colours)`);
  }
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.qf-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'quadratic-forms: CSV downloads');
  await page.selectOption('.qf-ex', 'big'); await page.waitForTimeout(500);
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(600);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'quadratic-forms: fits 375 px');
  await page.locator('.qf-hp').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/g1/') + 'quadratic-forms-375.png' });
  await page.selectOption('.qf-ex', 'c65'); await page.waitForTimeout(500);
  await page.locator('.qf-hp').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/g1/') + 'quadratic-forms-375b.png' });
};
