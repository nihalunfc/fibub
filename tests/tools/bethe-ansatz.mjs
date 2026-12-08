// #T2117 Bethe ansatz
export const path = '/science/bethe-ansatz/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/bethe-ansatz/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.ba ' + c), wait = (n = 500) => page.waitForTimeout(n);
  check((await t('.ba-facts')).includes('0.63915') && (await t('.ba-facts')).includes('3.2899'), 'bethe: Lieb-Liniger gamma = 1 energy 0.63915 and the Tonks limit');
  await page.fill('.ba .ba-gamma', '0.1'); await wait();
  check((await t('.ba-facts')).includes('0.087227') || (await t('.ba-facts')).includes('0.08722'), 'bethe: gamma = 0.1 energy');
  await page.fill('.ba .ba-gamma', '-3'); await wait();
  check((await t('.ba-err')).includes('between 0.01 and 200'), 'bethe: bad gamma message');
  await page.selectOption('.ba .ba-ex', 'xxz2'); await wait(2500);
  check((await t('.ba-facts')).includes('28 of 28') && (await t('.ba-tab')).includes('2.9237'), 'bethe: 12 sites, 2 magnons: all Bethe states are in exact diagonalisation');
  await page.selectOption('.ba .ba-ex', 'heis'); await wait(3000);
  check((await t('.ba-facts')).includes('0.44366') && (await t('.ba-facts')).includes('0.4431'), 'bethe: Heisenberg ring energy per site and the exact limit');
  await page.fill('.ba .ba-N', '10'); await page.fill('.ba .ba-M', '2'); await page.selectOption('.ba .ba-mode', 'mine'); await page.fill('.ba .ba-I', '0.5, 1'); await wait(800);
  check((await t('.ba-err')).includes('integers'), 'bethe: wrong kind of quantum number message');
  await page.fill('.ba .ba-I', '-0.5, 0.5'); await wait(800);
  check((await t('.ba-facts')).includes('1 of 1'), 'bethe: my own quantum numbers give an exact state');
  await page.selectOption('.ba .ba-ex', 'ygr'); await wait(2500);
  check((await t('.ba-facts')).includes('1.5657'), 'bethe: Yang-Gaudin repulsive gamma = 2');
  await page.selectOption('.ba .ba-sign', 'attractive'); await page.fill('.ba .ba-gamma', '1'); await wait(2500);
  check((await t('.ba-facts')).includes('0.22428'), 'bethe: Yang-Gaudin attractive gamma = 1');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ba .ba-csv')]); const f = OUT + 'ba.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('rapidity'), 'bethe: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ba .ba-png')]); check((await d.suggestedFilename()) === 'bethe-ansatz.png', 'bethe: PNG download'); }
};
