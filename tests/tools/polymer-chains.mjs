// #T2119 Polymer chains
export const path = '/science/polymer-chains/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/polymer-chains/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.pcn ' + c), wait = () => page.waitForTimeout(400);
  check((await t('.pc-facts')).includes('308.2 nm') && (await t('.pc-facts')).includes('Kratky-Porod'), 'polymer-chains: worm-like example gives RMS 308.2 nm (python: sqrt 95000)');
  check(await page.isVisible('.pcn .pc-f1') && (await t('.pc-f1h')).includes('Sampled mean'), 'polymer-chains: sampled histogram shown');
  check((await t('.fe-q')).includes('15510 nm') && (await t('.fe-q')).includes('Marko-Siggia'), 'polymer-chains: Odijk DNA extension at 5 pN is 15510 nm');
  check((await t('.fe-fit-out')).includes('Persistence length') && Math.abs(parseFloat((await t('.fe-fit-out')).split('length P')[1]) - 48) < 1.5, 'polymer-chains: fit recovers P near 48 nm from the example data');
  await page.selectOption('.pcn .pc-kind', 'fjc'); await page.fill('.pcn .pc-n', '400'); await page.fill('.pcn .pc-l', '2'); await wait();
  check((await t('.pc-facts')).includes('40 nm'), 'polymer-chains: freely jointed N=400, b=2 gives R = 40 nm');
  await page.fill('.pcn .pc-n', '0'); await wait();
  check((await t('.pc-err')).includes('above 0'), 'polymer-chains: friendly message for N = 0');
  await page.fill('.pcn .fe-data', '1 2\n2 3'); await wait();
  check((await t('.fe-ferr')).includes('at least 4 points'), 'polymer-chains: too few data points message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pcn .pc-csv')]); const f = OUT + 'pc.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('model,force_pN'), 'polymer-chains: CSV download'); }
};
