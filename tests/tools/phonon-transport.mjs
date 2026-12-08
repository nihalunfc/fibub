// #T2036 Phonon transport
export const path = '/science/phonon-transport/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/phonon-transport/`);
  const t = (c) => page.textContent('.ptr ' + c);
  await page.waitForFunction(() => document.querySelector('.ptr .pt-big')?.textContent.startsWith('κ'), null, { timeout: 60000 });
  const big = await t('.pt-big'); const k = parseFloat(big.match(/κ = ([\d.]+)/)[1]);
  check(Math.abs(k - 148) < 3, 'phonon-transport: silicon rod gives about 148 W/m/K at 300 K (' + big + ')');
  await page.selectOption('.ptr .pt-pre', 'si-wire'); await page.waitForTimeout(500);
  const k2 = parseFloat((await t('.pt-big')).match(/κ = ([\d.]+)/)[1]);
  check(k2 > 30 && k2 < 70, 'phonon-transport: 100 nm wire is far below bulk (' + k2 + ')');
  await page.fill('.ptr .pt-bu', '-1'); await page.click('.ptr .pt-run'); await page.waitForTimeout(300);
  check((await t('.pt-err')).includes('numbers'), 'phonon-transport: negative strength gives a friendly message');
  await page.selectOption('.ptr .pt-pre', 'si-rod'); await page.waitForTimeout(500);
  await page.fill('.ptr .pt-fk', '100'); await page.click('.ptr .pt-fit'); await page.waitForTimeout(600);
  check((await t('.pt-fitmsg')).includes('reproduces'), 'phonon-transport: fit to 100 W/m/K works');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ptr .pt-csv')]); const f = OUT + 'pt.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('T_K,kappa'), 'phonon-transport: CSV downloads');
};
