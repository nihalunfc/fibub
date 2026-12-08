// #T2111 Primordial cooling
export const path = '/science/primordial-cooling/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/primordial-cooling/`); await page.waitForTimeout(1500);
  const big = () => page.textContent('.pcl .pcl-big'), facts = () => page.textContent('.pcl .pcl-facts'), wait = () => page.waitForTimeout(600);
  check((await big()).includes('Cools in time') && /1\.587/.test(await facts()), 'primordial-cooling: default 2e4 K gas cools in time with Lambda 1.587e-22');
  check(await page.isVisible('.pcl .pcl-f1') && await page.isVisible('.pcl .pcl-f2') && await page.isVisible('.pcl .pcl-f3'), 'primordial-cooling: three plots show');
  await page.selectOption('.pcl .pcl-pre', 'cluster'); await wait();
  check((await big()).includes('Too slow'), 'primordial-cooling: hot cluster gas is too slow to collapse');
  await page.fill('.pcl .pcl-T', '10000'); await page.fill('.pcl .pcl-nH', '0.2'); await page.fill('.pcl .pcl-z', '10'); await wait();
  check((await big()).includes('Too slow') && /70\.\d Myr/.test(await facts()), 'primordial-cooling: 1e4 K at z = 10 has t_cool near 70 Myr');
  await page.fill('.pcl .pcl-T', '5'); await wait();
  check((await page.textContent('.pcl .pcl-err')).includes('temperature'), 'primordial-cooling: a silly temperature gives a friendly message');
  await page.fill('.pcl .pcl-T', '2e4'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pcl .pcl-csv')]); const f = OUT + 'pc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 200 && r[0].startsWith('T_K,Lambda_total'), 'primordial-cooling: CSV download'); }
};
