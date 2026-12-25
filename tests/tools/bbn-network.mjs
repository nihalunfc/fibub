// #T1744 BBN network
export const path = '/science/bbn-network/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/bbn-network/`); await page.waitForTimeout(1500);
  const facts = () => page.textContent('.bbn .bb-facts'), wait = () => page.waitForTimeout(1200);
  { const t = await facts(); check(t.includes('0.247') && /2\.5\d* × 10⁻⁵/.test(t) && /4\.\d+ × 10⁻¹⁰/.test(t), 'bbn-network: default Yp, D/H and 7Li/H'); }
  check(await page.isVisible('.bbn .bb-f1') && await page.isVisible('.bbn .bb-f2') && (await page.textContent('.bbn .bb-obs')).includes('Cooke'), 'bbn-network: figures and the observation table show');
  await page.selectOption('.bbn .bb-pre', 'neff'); await wait();
  check((await facts()).includes('0.259') && (await page.inputValue('.bbn .bb-neff')) === '4.044', 'bbn-network: one extra neutrino species raises Yp to 0.26');
  await page.selectOption('.bbn .bb-pre', 'low'); await wait();
  check((await facts()).includes('0.239') && /7\.\d+ × 10⁻⁵/.test(await facts()), 'bbn-network: few baryons gives less helium and 7.7e-5 deuterium');
  await page.fill('.bbn .bb-ob', '0.0224'); await page.waitForTimeout(100);
  check(Math.abs(parseFloat(await page.inputValue('.bbn .bb-eta')) - 6.135) < 0.01, 'bbn-network: baryon density converts to eta10');
  await page.fill('.bbn .bb-eta', '-2'); await wait();
  check((await page.textContent('.bbn .bb-err')).includes('between 0.05 and 100'), 'bbn-network: bad eta10 gives a friendly message');
  await page.selectOption('.bbn .bb-pre', 'std'); await page.waitForTimeout(6000);
  check((await page.textContent('.bbn .bb-scanstat')) === '' && await page.isVisible('.bbn .bb-f3'), 'bbn-network: the eta scan finishes and shows the Schramm plot');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bbn .bb-csv2')]); const f = OUT + 'bbn.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 23 && r[0] === 'eta10,Yp,D_H,He3_H,Li7_H', 'bbn-network: CSV of the eta scan'); }
};
