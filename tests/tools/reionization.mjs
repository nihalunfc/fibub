// #T2037 Reionization
export const path = '/science/reionization/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/reionization/`);
  const t = (c) => page.textContent('.rei ' + c);
  await page.waitForFunction(() => document.querySelector('.rei .re-big')?.textContent.startsWith('Optical'), null, { timeout: 60000 });
  const tau = parseFloat((await t('.re-big')).match(/τ = ([\d.]+)/)[1]);
  check(Math.abs(tau - 0.0542) < 0.0005, 'reionization: Planck preset gives tau = 0.0542 (' + tau + ')');
  await page.click('.rei .re-find'); await page.waitForTimeout(800);
  check((await t('.re-findmsg')).includes('7.69'), 'reionization: tau = 0.0544 needs z_re = 7.69 (' + (await t('.re-findmsg')) + ')');
  await page.selectOption('.rei .re-pre', 'mhr'); await page.waitForTimeout(800);
  check((await t('.re-big')).includes('half ionised at z = 6.7'), 'reionization: Madau-Haardt-Rees example is half ionised at z = 6.7 (' + (await t('.re-big')) + ')');
  await page.fill('.rei .re-h', '5'); await page.click('.rei .re-run'); await page.waitForTimeout(300);
  check((await t('.re-err')).includes('Hubble'), 'reionization: absurd h gives a friendly message');
  await page.selectOption('.rei .re-pre', 'planck'); await page.waitForTimeout(800);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rei .re-csv')]); const f = OUT + 're.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('z,x_e'), 'reionization: CSV downloads');
};
