// #T2219 BCS-BEC crossover
export const path = '/science/bcs-bec-crossover/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/bcs-bec-crossover/`);
  const t = (c) => page.textContent('.bbc ' + c);
  await page.waitForFunction(() => document.querySelector('.bbc .bb-big')?.textContent.startsWith('At'), null, { timeout: 60000 });
  check((await t('.bb-big')).includes('μ = 0.5906') && (await t('.bb-big')).includes('Δ = 0.6864'), 'bcs-bec-crossover: unitarity gives mu = 0.5906, Delta = 0.6864 E_F (' + (await t('.bb-big')) + ')');
  await page.waitForFunction(() => /NSR T_c\/T_F\s*0\.2[0-9]/.test(document.querySelector('.bbc .bb-facts')?.textContent ?? ''), null, { timeout: 60000 }).catch(() => {});
  check(/NSR T_c\/T_F\s*0\.22/.test(await t('.bb-facts')), 'bcs-bec-crossover: NSR T_c at unitarity is about 0.22-0.23 T_F');
  await page.selectOption('.bbc .bb-pre', 'bec'); await page.waitForTimeout(600);
  check((await t('.bb-big')).includes('μ = -0.801') || (await t('.bb-big')).includes('μ = −0.801'), 'bcs-bec-crossover: 1/kFa = 1 gives mu = -0.801 (' + (await t('.bb-big')) + ')');
  await page.selectOption('.bbc .bb-pre', 'li6'); await page.waitForTimeout(800);
  check(/a = 3[ ,]?48/.test(await t('.bb-field')), 'bcs-bec-crossover: Li-6 at 750 G gives a = 3483 a0 (' + (await t('.bb-field')).slice(0, 90) + ')');
  await page.selectOption('.bbc .bb-mode', 'inv'); await page.fill('.bbc .bb-inv', 'abc'); await page.click('.bbc .bb-run'); await page.waitForTimeout(300);
  check((await t('.bb-err')).includes('Type 1/(k_F a)'), 'bcs-bec-crossover: bad input gives a friendly message');
  await page.fill('.bbc .bb-inv', '0'); await page.click('.bbc .bb-run'); await page.waitForTimeout(500);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bbc .bb-csv')]); const f = OUT + 'bbc.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('inv_kFa,mu_over_EF'), 'bcs-bec-crossover: CSV downloads');
};
