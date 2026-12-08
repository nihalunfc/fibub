// #T1385 VQE playground
export const path = '/science/vqe-playground/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/vqe-playground/`); await page.waitForSelector('.vqc .vq-out:not([hidden])', { timeout: 60000 });
  const t = (c) => page.textContent('.vqc ' + c), wait = async () => { await page.waitForTimeout(700); await page.waitForSelector('.vqc .vq-run:not([disabled])', { timeout: 60000 }); };
  check((await t('.vq-big')).includes('exact −4.5639'), 'vqe: default TFIM ring has exact energy -4.5639');
  check((await t('.vq-facts')).includes('Fidelity') && await page.isVisible('.vqc .vq-f1'), 'vqe: facts and plot shown');
  await page.selectOption('.vqc .vq-pre', '1'); await wait();
  check((await t('.vq-big')).includes('exact −3;') && (await t('.vq-big')).includes('fidelity 1.0000'), 'vqe: Heisenberg pair reaches the exact singlet');
  await page.selectOption('.vqc .vq-pre', '3'); await wait(); await page.waitForTimeout(1500);
  check((await t('.vq-big')).includes('ratio 0.7500') && await page.isVisible('.vqc .vq-f2'), 'vqe: QAOA ring p = 1 gives ratio 0.75 and shows the landscape');
  await page.selectOption('.vqc .vq-pre', '7'); await wait();
  check((await t('.vq-big')).includes('exact −1.414') , 'vqe: custom Pauli sum (-1 ZZ - 0.5 XI - 0.5 IX) has exact energy -1.414');
  await page.fill('.vqc .vq-text', '1 ZZ + 2 X'); await wait(); await page.waitForTimeout(500);
  check((await t('.vq-err')).includes('same length') || (await t('.vq-err')).includes('could not read'), 'vqe: bad Pauli sum gives a friendly message');
  await page.selectOption('.vqc .vq-pre', '0'); await page.selectOption('.vqc .vq-ans', 'qaoa'); await page.waitForTimeout(900);
  check((await t('.vq-err')).includes('only of Z'), 'vqe: QAOA on a non-diagonal Hamiltonian message');
  await page.selectOption('.vqc .vq-pre', '0'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.vqc .vq-csv')]); const f = OUT + 'vq.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 100 && r[0].startsWith('iteration'), 'vqe: CSV of the energy history'); }
};
