// #T1314 Spin chains
export const path = '/science/spin-chains/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/spin-chains/`, { timeout: 180000 });
  const t = (c) => page.textContent('.scn ' + c);
  await page.waitForFunction(() => document.querySelector('.scn .sc-out:not([hidden]) .sc-big')?.textContent.includes('14 spin-1/2'), null, { timeout: 90000 });
  check((await t('.sc-facts')).includes('Bethe-ansatz limit') && (await t('.sc-big')).includes('0.4473'), 'spin-chains: default Heisenberg ring shows E0 per site near -0.44 and the Bethe line');
  await page.selectOption('.scn .sc-pre', '2');
  await page.waitForFunction(() => document.querySelector('.scn .sc-big')?.textContent.includes('16 spin-1/2') && document.querySelector('.scn .sc-big').textContent.includes('20.4045'), null, { timeout: 90000 });
  const c = (await t('.sc-facts')).match(/Central charge c \(fit\)([0-9.]+)/);
  check(c && Math.abs(Number(c[1]) - 0.5) < 0.05, 'spin-chains: critical Ising ring gives E0 = -20.4046 and c about 1/2 (' + (c && c[1]) + ')');
  await page.fill('.scn .sc-L', '20'); await page.click('.scn .sc-run'); await page.waitForTimeout(400);
  check((await t('.sc-err')).includes('limited to 16'), 'spin-chains: 20 sites gives a friendly limit message');
  await page.selectOption('.scn .sc-pre', '0'); await page.waitForTimeout(300);
  await page.waitForFunction(() => document.querySelector('.scn .sc-big')?.textContent.includes('14 spin-1/2'), null, { timeout: 90000 });
  await page.fill('.scn .qn-t', '2'); await page.fill('.scn .qn-n', '10'); await page.selectOption('.scn .qn-init', 'neel');
  await page.fill('.scn .sc-L', '8'); await page.click('.scn .qn-run'); await page.waitForSelector('.scn .qn-out:not([hidden])', { timeout: 60000 });
  check((await t('.qn-facts')).includes('Energy drift'), 'spin-chains: quench runs and reports energy drift');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.scn .sc-csv')]); const f = OUT + 'sc.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('quantity,'), 'spin-chains: CSV download'); }
};
