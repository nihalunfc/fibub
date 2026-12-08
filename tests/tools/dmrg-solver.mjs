// #T1367 DMRG solver
export const path = '/science/dmrg-solver/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/dmrg-solver/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.dms ' + c);
  await page.waitForFunction(() => !document.querySelector('.dms .dm-out').hidden, null, { timeout: 90000 });
  check((await t('.dm-big')).startsWith('E = −13.9973'), 'dmrg: default Heisenberg L=32 energy -13.9973 (exact bulk 1/4 - ln 2 per bond is approached)');
  check((await t('.dm-facts')).includes('Central charge') && await page.isVisible('.dms .dm-f2'), 'dmrg: facts and entropy figure show');
  await page.fill('.dms .dm-L', '2'); await page.click('.dms .dm-run'); await page.waitForTimeout(500);
  check((await t('.dm-err')).length > 5 && await page.isVisible('.dms .dm-err'), 'dmrg: L=2 gives a friendly message');
  await page.selectOption('.dms .dm-pre', 'aklt'); await page.waitForFunction(() => document.querySelector('.dms .dm-big')?.textContent.includes('−19.3333'), null, { timeout: 90000 });
  check(true, 'dmrg: AKLT preset gives energy -19.3333 (exact 29 bonds x -2/3)');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.dms .dm-csv')]); const f = OUT + 'dmrg.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('site,Sz'), 'dmrg: CSV of profiles downloads');
};
