// #T2019 Spin glass
export const path = '/science/spin-glass/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/spin-glass/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.sgl ' + c), done = async () => { await page.waitForFunction(() => /^(Done|Stopped)/.test(document.querySelector('.sgl .sg-status')?.textContent ?? ''), null, { timeout: 120000 }); };
  await done();
  check((await t('.sg-big')).includes('Sherrington-Kirkpatrick') && (await t('.sg-big')).includes('64 spins (100 samples)') && await page.isVisible('.sgl .sg-f1') && await page.isVisible('.sgl .sg-f2'), 'spin-glass: default SK run shows result and figures');
  check((await t('.sg-table')).includes('0.3') && (await t('.sg-swap')).includes('swap acceptance'), 'spin-glass: table and swap report');
  check((await t('.at-big')).includes('unstable') && (await t('.at-help')).includes('0.5699'), 'spin-glass: AT card (T = 0.5, h = 0.3) is below the AT line at h = 0.5699');
  await page.fill('.sgl .at-h', '0.8'); await page.waitForTimeout(300);
  check((await t('.at-big')).includes('stable') && (await t('.at-big')).includes('q = 0.7'), 'spin-glass: above the AT line the RS solution is stable');
  await page.selectOption('.sgl .sg-pre', 'sk-small'); await done();
  check((await t('.sg-gs')).includes('ground states found exactly at 12 spins'), 'spin-glass: 12-spin preset checks ground states by enumeration');
  await page.selectOption('.sgl .sg-pre', 'ea2g'); await done();
  check(await page.isVisible('.sgl .sg-f5'), 'spin-glass: Gaussian model shows the equilibration check');
  await page.fill('.sgl .sg-sizes', '2'); await page.click('.sgl .sg-run'); await page.waitForTimeout(300);
  check((await t('.sg-err')).includes('side of at least 3'), 'spin-glass: bad size gives a friendly message');
  await page.fill('.sgl .sg-sizes', '4'); await page.fill('.sgl .sg-T0', '3'); await page.click('.sgl .sg-run'); await page.waitForTimeout(300);
  check((await t('.sg-err')).includes('lowest first'), 'spin-glass: temperatures in the wrong order give a friendly message');
  await page.selectOption('.sgl .sg-pre', 'sk-small'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sgl .sg-csv')]); const f = OUT + 'sg.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 11 && r[0].startsWith('N,T,e'), 'spin-glass: CSV download'); }
};
