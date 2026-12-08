// #T1671 Continuation solver
export const path = '/science/continuation-solver/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/continuation-solver/`); await page.waitForFunction(() => /fold/.test(document.querySelector('.cnc .cn-big')?.textContent || ''), null, { timeout: 90000 });
  const t = (c) => page.textContent('.cnc ' + c), wait = (ms = 1200) => page.waitForTimeout(ms);
  check((await t('.cn-big')).startsWith('2 folds, 0 Hopf points') && (await t('.cn-tab')).includes('0.38490018'), 'continuation-solver: cusp form shows its two folds at +-0.3849: ' + (await t('.cn-big')));
  check(await page.isVisible('.cnc .cn-f1') && await page.isVisible('.cnc .cn-f2') && (await t('.cn-leg2')).includes('fold curve'), 'continuation-solver: diagram and the two-parameter fold curve are drawn on load');
  await page.selectOption('.cnc .cn-pre', 'brusselator'); await wait();
  check((await t('.cn-big')).startsWith('0 folds, 1 Hopf point') && (await t('.cn-tab')).includes('3.25') && (await t('.cn-tab')).includes('supercritical'), 'continuation-solver: Brusselator Hopf at b = 3.25, supercritical: ' + (await t('.cn-big')));
  await page.selectOption('.cnc .cn-pre', 'lorenz'); await wait(2500);
  check((await t('.cn-big')).includes('1 branch point') && (await t('.cn-tab')).includes('24.7368') && (await t('.cn-tab')).includes('subcritical'), 'continuation-solver: Lorenz branch point at r = 1 and subcritical Hopf at 24.7368: ' + (await t('.cn-big')));
  await page.selectOption('.cnc .cn-pre', 'cstr'); await wait(2500);
  check((await t('.cn-big')).startsWith('2 folds, 1 Hopf') && (await t('.cn-tab')).includes('0.0492943'), 'continuation-solver: CSTR S-curve with ignition and extinction folds: ' + (await t('.cn-big')));
  await page.fill('.cnc .cn-sl', '10'); await page.dispatchEvent('.cnc .cn-sl', 'input'); await wait(300);
  check((await t('.cn-insp')).includes('Eigenvalues'), 'continuation-solver: inspect a point shows eigenvalues');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cnc .cn-csv2')]); const f = OUT + 'cn-sp.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('type,Da'), 'continuation-solver: special points CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cnc .cn-svg[data-i="0"]')]); check((await d.suggestedFilename()).endsWith('.svg'), 'continuation-solver: SVG'); }
  await page.selectOption('.cnc .cn-pre', 'own'); await page.fill('.cnc .cn-eq', "x' = k - x^2"); await page.fill('.cnc .cn-par', ''); await wait();
  check((await t('.cn-err')).includes('Give a value for k'), 'continuation-solver: missing parameter message: ' + (await t('.cn-err')));
  await page.fill('.cnc .cn-par', 'k = 1'); await page.fill('.cnc .cn-st', 'x = 5'); await page.fill('.cnc .cn-lo', '-1'); await page.fill('.cnc .cn-hi', '2'); await wait();
  check((await t('.cn-big')).startsWith('1 fold') && (await t('.cn-tab')).includes('Fold'), 'continuation-solver: own system x\' = k - x^2 has a fold at k = 0: ' + (await t('.cn-big')) + (await t('.cn-err')));
  await page.fill('.cnc .cn-eq', "x = 3"); await wait();
  check((await t('.cn-err')).includes('Write each equation'), 'continuation-solver: bad equation message');
};
