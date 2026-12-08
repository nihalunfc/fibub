// #T1653 Density matrices
export const path = '/science/density-matrices/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/density-matrices/`, { timeout: 180000 });
  const t = (c) => page.textContent('.dmx ' + c), wait = () => page.waitForTimeout(500);
  await page.waitForSelector('.dmx .dm-res:not([hidden])', { timeout: 60000 });
  check((await t('.dm-big')).startsWith('Pure state') && (await t('.dm-facts')).includes('Concurrence C1') && (await t('.dm-facts')).includes('(||rho^T||1 - 1)/20.5') && (await t('.dm-facts')).includes('||rho^T||1 - 11') && (await t('.dm-facts')).includes('Quantum discord, measuring qubit 21'), 'density-matrices: default Bell pair is pure with concurrence 1 and negativity 1/2');
  await page.selectOption('.dmx .dm-pre', '1'); await wait();
  { const f = await t('.dm-facts'); check((await t('.dm-big')).includes('purity 0.4375') && f.includes('Concurrence C0.25') && f.includes('(||rho^T||1 - 1)/20.125') && f.includes('||rho^T||1 - 10.25'), 'density-matrices: Werner p = 0.5 has purity 0.4375, C = 0.25, negativity 1/8'); }
  await page.selectOption('.dmx .dm-pre', '5'); await wait();
  check((await t('.dm-facts')).includes('S(A), subsystem 11 bit') || (await t('.dm-facts')).includes('1 bit'), 'density-matrices: GHZ one-qubit entropy is 1 bit');
  check((await t('.dm-facts')).includes('Three-tangle tau (CKW)1'), 'density-matrices: GHZ three-tangle is 1');
  await page.selectOption('.dmx .dm-pre', '6'); await wait(); check((await t('.dm-facts')).includes('Three-tangle tau (CKW)0'), 'density-matrices: W three-tangle is 0');
  await page.selectOption('.dmx .dm-pre', '5'); await wait();
  await page.selectOption('.dmx .dm-pre', '0'); await page.selectOption('.dmx .dm-cmp', 'mixed'); await wait();
  check((await t('.dm-facts')).includes('Fidelity with the second state0.25'), 'density-matrices: Bell pair against the maximally mixed state has fidelity 1/4');
  await page.fill('.dmx .dm-in', '1, 0, 0'); await wait();
  check((await t('.dm-err')).includes('4 amplitudes'), 'density-matrices: wrong number of amplitudes gives a friendly message');
  await page.fill('.dmx .dm-in', '1/sqrt(2), 0, 0, 1/sqrt(2)'); await page.fill('.dmx .ch-p', '0.36'); await page.selectOption('.dmx .ch-id', 'ampdamp'); await page.waitForTimeout(2500);
  check((await t('.ch-facts')).includes('Concurrence after0.8'), 'density-matrices: amplitude damping p = 0.36 gives concurrence 0.8');
  await page.fill('.dmx .ch-k', '5'); await wait();
  check((await t('.ch-err')).includes('from 1 to 2'), 'density-matrices: channel on a missing subsystem gives a message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.dmx .dm-csv')]); const f = OUT + 'dm.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('row,col'), 'density-matrices: matrix CSV download'); }
};
