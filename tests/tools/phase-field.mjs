// #T1940 Phase field
export const path = '/science/phase-field/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/phase-field/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.pfd ' + c);
  check((await t('.pf-big')).includes('domain size L') && !(await t('.pf-big')).includes('NaN'), 'phase-field: result shows while running');
  await page.waitForFunction(() => document.querySelector('.pfd .pf-status')?.textContent.startsWith('Done'), null, { timeout: 90000 });
  { const f = await t('.pf-fit'); const m = f.match(/L ∝ t\^([0-9.]+)/); check(m && Math.abs(Number(m[1]) - 1 / 3) < 0.07, 'phase-field: fitted exponent near 1/3 (' + (m && m[1]) + ')'); }
  check((await t('.pf-theory')).includes('k_m = 0.7071') && (await t('.pf-theory')).includes('0.9428'), 'phase-field: linear theory numbers (k_m = 0.7071, sigma = 0.9428)');
  await page.selectOption('.pfd .pf-fe', 'regular'); await page.waitForTimeout(300);
  check((await t('.pf-theory')).includes('binodal c =') && (await t('.pf-theory')).includes('spinodal c ='), 'phase-field: regular solution binodal and spinodal at T/Tc = 0.6 are shown');
  await page.fill('.pfd .pf-tt', '0.5'); await page.waitForTimeout(300);
  check((await t('.pf-theory')).includes('0.021248') && (await t('.pf-theory')).includes('0.14645'), 'phase-field: regular solution at T/Tc = 0.5 (scipy brentq)');
  await page.fill('.pfd .pf-tt', '1.5'); await page.waitForTimeout(300);
  check((await t('.pf-theory')).includes('between 0 and 1'), 'phase-field: T above Tc gives a friendly message');
  await page.selectOption('.pfd .pf-pre', 'stable'); await page.waitForTimeout(1500);
  check((await t('.pf-note')).includes('stable') || (await t('.pf-note')).includes('Outside') || (await t('.pf-note')).includes('1/√3'), 'phase-field: preset changes the note');
  await page.fill('.pfd .pf-eps', '0.1'); await page.click('.pfd .pf-run'); await page.waitForTimeout(300);
  check((await t('.pf-err')).includes('resolved'), 'phase-field: unresolved interface gives a message');
  await page.fill('.pfd .pf-eps', '1'); await page.fill('.pfd .pf-phi0', '2'); await page.click('.pfd .pf-run'); await page.waitForTimeout(300);
  check((await t('.pf-err')).includes('between −1 and 1'), 'phase-field: phi0 outside range gives a message');
  await page.fill('.pfd .pf-phi0', '0'); await page.selectOption('.pfd .pf-n', '64'); await page.fill('.pfd .pf-tend', '60'); await page.click('.pfd .pf-run');
  await page.waitForFunction(() => document.querySelector('.pfd .pf-status')?.textContent.startsWith('Done'), null, { timeout: 30000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pfd .pf-csv')]); const f = OUT + 'pf.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 10 && r[0].startsWith('t,free_energy'), 'phase-field: CSV history'); }
};
