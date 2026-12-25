// #T1672 Wigner function
export const path = '/science/wigner-function/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/wigner-function/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.wfc ' + c), wait = () => page.waitForTimeout(1500);
  check((await t('.wf-big')).includes('negativity volume 0.29') && (await t('.wf-facts')).includes('0.3183'), 'wigner: even cat loads with negativity ~0.29 and W(0) = 1/pi');
  check(await page.isVisible('.wfc .wf-f1') && await page.isVisible('.wfc .wf-f2') && await page.isVisible('.wfc .wf-f5'), 'wigner: figures visible');
  await page.selectOption('.wfc .wf-pre', 'fock1'); await wait();
  check((await t('.wf-facts')).includes('−0.3183') && (await t('.wf-facts')).includes('a pure state'), 'wigner: |1> gives W(0) = -1/pi');
  await page.selectOption('.wfc .wf-pre', 'decay'); await wait();
  check((await t('.wf-facts')).includes('0.508') , 'wigner: cat after loss has purity 0.508 (qutip)');
  await page.selectOption('.wfc .wf-pre', 'thermal'); await wait();
  check((await t('.wf-big')).includes('classical') , 'wigner: thermal state is classical-looking');
  await page.selectOption('.wfc .wf-kind', 'amp'); await page.fill('.wfc .wf-amp', '1, abc'); await wait();
  check((await t('.wf-err')).includes('not a number'), 'wigner: bad amplitude gives a friendly message');
  await page.selectOption('.wfc .wf-kind', 'fock'); await page.fill('.wfc .wf-n', '70'); await page.fill('.wfc .wf-N', '30'); await wait();
  check((await t('.wf-err')).includes('raise'), 'wigner: Fock n above N gives a message');
  await page.fill('.wfc .wf-N', '50'); await page.fill('.wfc .wf-n', '2'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.wfc .wf-csv')]); const f = OUT + 'wf.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 101 * 101 + 1 && r[0] === 'x,p,W,Q', 'wigner: CSV of the grid'); }
};
