// #T1709 Peak integrator
export const path = '/science/chromatogram-integrator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/chromatogram-integrator/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.ci ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  { const tab = await t('.ci-tab'); check((await page.locator('.ci .ci-tab tbody tr').count()) === 7 && tab.includes('2.137') && tab.includes('109.5'), 'integrator: the example has 7 peaks with the expected retention times and areas'); }
  check((await t('.ci-tab')).includes('Tailing (USP)') && (await t('.ci-note')).includes('Rs = USP resolution'), 'integrator: USP measures and resolution columns');
  check((await t('.ci-cal')).includes('0.99995'), 'integrator: calibration of the example standards (R² 0.99995)');
  check((await t('.ci-cal')).includes('Detection limit by S/N'), 'integrator: S/N detection limit shown beside the residual one');
  await page.selectOption('.ci .ci-wt', '1/x'); await wait(); check((await t('.ci-cal')).includes('R²'), 'integrator: weighted calibration still shows the line');
  await page.selectOption('.ci .ci-wt', 'none'); await page.selectOption('.ci .ci-pm', 'moment'); await wait(); check((await t('.ci-note')).includes('m1² / m2') && (await t('.ci-tab')).includes('S/N'), 'integrator: plate count by moments and an S/N column');
  await page.selectOption('.ci .ci-pm', 'half'); await wait();
  await page.selectOption('.ci .ci-m', 'tangent'); await wait();
  check((await t('.ci-tab')).includes('rider') && (await t('.ci-tab')).includes('has rider'), 'integrator: tangent skim marks the rider and its parent');
  await page.selectOption('.ci .ci-m', 'drop'); await page.fill('.ci .ci-h', '300'); await wait();
  check((await page.locator('.ci .ci-tab tbody tr').count()) === 2, 'integrator: a higher smallest height leaves the 2 tallest peaks');
  await page.fill('.ci .ci-h', '5'); await page.selectOption('.ci .ci-b', 'linear'); await wait();
  check((await page.locator('.ci .ci-tab tbody tr').count()) === 7, 'integrator: linear baseline finds the same 7 peaks');
  await page.fill('.ci .ci-in', 'hello\nworld'); await wait(900);
  check((await t('.ci-err')).includes('could not find rows of numbers'), 'integrator: text without numbers gives a friendly message');
  await page.fill('.ci .ci-in', 'time,signal\n0,1\n1,2\n1,3\n2,4\n3,5\n4,6'); await wait(900);
  check((await t('.ci-err')).includes('time must keep increasing'), 'integrator: repeated time is explained');
  await page.click('.ci .ci-ex'); await wait(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ci .ci-csv')]); const f = OUT + 'ci.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 8 && r[0].includes('tailing_usp'), 'integrator: peak table CSV has 7 rows and a header'); }
};
