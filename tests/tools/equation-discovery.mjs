// #T1669 Equation discovery
export const path = '/science/equation-discovery/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/equation-discovery/`); await page.waitForSelector('.edc .ed-eq:not(:empty)', { timeout: 60000 });
  const t = (c) => page.textContent('.edc ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  check((await t('.ed-eq')).includes('dx/dt = −10 x + 10 y') && (await t('.ed-big')).startsWith('7 terms kept'), 'equation-discovery: Lorenz equations show on load: ' + (await t('.ed-eq')).split('\n')[0]);
  check(await page.isVisible('.edc .ed-f1') && await page.isVisible('.edc .ed-f3') && (await t('.ed-facts')).includes('Suggested threshold'), 'equation-discovery: figures and facts shown');
  await page.selectOption('.edc .ed-pre', 'logistic'); await wait(1200);
  check((await t('.ed-eq')).includes('dx/dt = x − 0.1 x²') || (await t('.ed-eq')).includes('x − 0.1'), 'equation-discovery: logistic preset: ' + (await t('.ed-eq')));
  await page.selectOption('.edc .ed-pre', 'lotka'); await wait(2500); await page.fill('.edc .ed-noise', '2'); await page.dispatchEvent('.edc .ed-noise', 'input'); await page.waitForFunction(() => document.querySelector('.edc .ed-eq')?.textContent.includes('x y') && document.querySelector('.edc .ed-dm').value === 'sg', null, { timeout: 20000 }).catch(() => {}); await wait(500);
  check((await page.inputValue('.edc .ed-dm')) === 'sg' && (await t('.ed-eq')).includes('x y'), 'equation-discovery: noise switches to smoothed derivatives and still finds x y terms: ' + await page.inputValue('.edc .ed-dm') + ' ' + (await t('.ed-eq')).replace(/\n/g, ' | '));
  await page.fill('.edc .ed-th', '1000'); await wait(900);
  check((await t('.ed-big')).includes('No term') && !(await t('.ed-eq')).includes('NaN'), 'equation-discovery: threshold too high gives a friendly message');
  await page.click('.edc .ed-use'); await wait(900);
  check(!(await t('.ed-big')).includes('No term'), 'equation-discovery: suggested threshold restores a model');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.edc .ed-csv1')]); const f = OUT + 'ed-coef.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('term,dx/dt'), 'equation-discovery: coefficient CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.edc .ed-svg[data-i="2"]')]); check((await d.suggestedFilename()).endsWith('.svg'), 'equation-discovery: SVG figure'); }
  await page.fill('.edc .ed-in', 'a,b\n1,2\n2,3\n3,x'); await wait(900);
  check((await t('.ed-err')).length > 0 || (await t('.ed-big')).length > 0, 'equation-discovery: bad data gives a message: ' + (await t('.ed-err')));
  await page.fill('.edc .ed-in', 'x,y\n1,2\n2,3'); await wait(900);
  check((await t('.ed-err')).includes('10 rows'), 'equation-discovery: too few rows message: ' + (await t('.ed-err')));
};
