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
  // uniform field options (added 2026-12-08): 5-qubit Heisenberg ring with a Z field h = 1 has E0 = -8.4721 (Pankkonen et al. 2025)
  const until = (txt) => page.waitForFunction((x) => document.querySelector('.vqc .vq-big')?.textContent.includes(x), txt, { timeout: 90000 });
  await page.selectOption('.vqc .vq-pre', '8'); await until('exact −8.4721');
  check(true, 'vqe: Heisenberg ring N = 5 with hz = 1 has exact energy -8.4721');
  await page.fill('.vqc .vq-hz', '0'); await until('exact −7.4721');
  check(true, 'vqe: the same ring with no field has -7.4721 (differs by exactly 1)');
  await page.fill('.vqc .vq-hz', 'x'); await page.waitForFunction(() => document.querySelector('.vqc .vq-err')?.textContent.includes('hz'), null, { timeout: 30000 });
  check(true, 'vqe: a bad field value gives a friendly message');
};
