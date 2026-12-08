// #T1822 Elastic tensor
export const path = '/science/elastic-tensor/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/elastic-tensor/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.etn ' + c), wait = () => page.waitForTimeout(400);
  check((await t('.et-big')).startsWith('Hill average: E = 127.4 GPa') && (await t('.et-big')).includes('K = 137.1 GPa'), 'elastic-tensor: copper Hill moduli (E 127.4, K 137.1)');
  check((await t('.et-avg')).includes('144.7') && (await t('.et-avg')).includes('109.4') && (await t('.et-stab')).includes('Mechanically stable') && (await t('.et-stab')).includes('Cubic criteria'), 'elastic-tensor: Voigt/Reuss table and Born stability');
  check((await t('.et-facts')).includes('66.69 to 191.1 GPa') && (await t('.et-facts')).includes('Zener ratio3.209'), 'elastic-tensor: E range and Zener ratio');
  check((await t('.et-dirf')).includes('191.1 GPa') && (await t('.et-wave')).includes('5.1495') && await page.isVisible('.etn .et-fig1') && await page.isVisible('.etn .et-fig2'), 'elastic-tensor: along [111] and both figures');
  await page.fill('.etn .et-dir', '0 0 1'); await wait();
  check((await t('.et-wave')).includes('4.3353') && (await t('.et-wave')).includes('2.9009'), 'elastic-tensor: sound speeds along [001]');
  await page.selectOption('.etn .et-preset', 'qz'); await wait();
  check((await t('.et-big')).includes('E = 95.68 GPa') && (await t('.et-in-none').catch(() => '')) === '', 'elastic-tensor: quartz preset');
  await page.selectOption('.etn .et-prop', 'numin'); await page.selectOption('.etn .et-plane', 'own'); await page.fill('.etn .et-nrm', '1 0 0'); await wait();
  check((await t('.et-cap')).includes('[1 0 0]'), 'elastic-tensor: property and custom plane');
  await page.fill('.etn .et-in', 'cubic 100 150 50'); await wait();
  check((await t('.et-err')).includes('mechanically unstable'), 'elastic-tensor: unstable constants give a message');
  await page.fill('.etn .et-in', 'hexagonal 1 2'); await wait();
  check((await t('.et-err')).includes('needs 5 numbers'), 'elastic-tensor: wrong count message');
  await page.fill('.etn .et-in', 'isotropic 210 0.3'); await wait();
  check((await t('.et-big')).includes('E = 210 GPa') && (await t('.et-big')).includes('ν = 0.3'), 'elastic-tensor: isotropic line');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.etn .et-csv1')]); const f = OUT + 'et.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('quantity,Voigt,Reuss,Hill'), 'elastic-tensor: CSV download'); }
};
