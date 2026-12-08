// #T1941 Kinetic Monte Carlo
export const path = '/science/kinetic-monte-carlo/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/kinetic-monte-carlo/`); await page.waitForTimeout(800);
  const t = (c) => page.textContent('.kmc ' + c);
  await page.waitForFunction(() => document.querySelector('.kmc .km-status')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  check((await t('.km-big')).startsWith('At 0.300 ML') && !(await t('.km-big')).includes('NaN'), 'kmc: default run finishes at 0.3 ML');
  check((await t('.km-derived')).includes('D/F = 3.17 × 10⁴') && (await t('.km-derived')).includes('E_b/kT = 29'), 'kmc: D/F and E_b/kT shown (D/F = 3.2e4 at 240 K)');
  { const f = await t('.km-facts'); check(f.includes('Peak island density') && f.includes('Roughness W') && f.includes('Hops / deposition'), 'kmc: facts listed'); }
  await page.selectOption('.kmc .km-pre', 'lbl'); await page.waitForFunction(() => document.querySelector('.kmc .km-status')?.textContent.startsWith('Done'), null, { timeout: 90000 });
  check((await t('.km-big')).startsWith('At 4 ML'), 'kmc: layer-by-layer preset runs to 4 monolayers');
  await page.fill('.kmc .km-T', '0'); await page.click('.kmc .km-run'); await page.waitForTimeout(300);
  check((await t('.km-err')).includes('temperature'), 'kmc: zero temperature gives a message');
  await page.fill('.kmc .km-T', '300'); await page.fill('.kmc .km-F', '0'); await page.click('.kmc .km-run'); await page.waitForTimeout(300);
  check((await t('.km-err')).includes('flux must be above 0'), 'kmc: zero flux gives a message');
  await page.selectOption('.kmc .km-pre', 'sub'); await page.waitForFunction(() => document.querySelector('.kmc .km-status')?.textContent.startsWith('Done'), null, { timeout: 60000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.kmc .km-csv')]); const f = OUT + 'kmc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 20 && r[0].startsWith('coverage_ML'), 'kmc: CSV history'); }
  await page.fill('.kmc .km-sn', '4'); await page.fill('.kmc .km-sr', '2'); await page.click('.kmc .km-srun');
  await page.waitForFunction(() => document.querySelector('.kmc .km-sstatus')?.textContent === 'Done.', null, { timeout: 90000 });
  { const s = await t('.km-sbig'); const m = s.match(/\(D\/F\)\^(-?[0-9.]+)/); check(m && Math.abs(Number(m[1]) + 1 / 3) < 0.12, 'kmc: scan exponent near -1/3 (' + (m && m[1]) + ')'); }
  await page.fill('.kmc .km-sn', '2'); await page.click('.kmc .km-srun'); await page.waitForTimeout(300);
  check((await t('.km-serr')).includes('3 to 12 points'), 'kmc: too few scan points gives a message');
};
