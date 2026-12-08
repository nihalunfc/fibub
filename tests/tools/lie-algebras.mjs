// #T1313 Lie algebras
export const path = '/science/lie-algebras/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/lie-algebras/`); await page.waitForSelector('.lia .la-big:not(:empty)', { timeout: 30000 });
  const big = () => page.textContent('.lia .la-big'), wait = () => page.waitForTimeout(700);
  check((await big()) === '3 × 3̄ = 8 + 1', 'lie-algebras: the first example shows 3 x 3-bar = 8 + 1');
  check((await page.textContent('.lia .la-facts')).includes('Weyl group order6') && (await page.textContent('.lia .la-cartan')).includes('-1'), 'lie-algebras: SU(3) facts and Cartan matrix');
  await page.fill('.lia .la-alg', 'E8'); await page.fill('.lia .la-reps', '248'); await wait();
  check((await big()).includes('dimension 248') && (await page.textContent('.lia .la-facts')).includes('696,729,600'), 'lie-algebras: E8 adjoint 248 and Weyl group order');
  await page.fill('.lia .la-alg', 'SO(10)'); await page.fill('.lia .la-reps', '16 x 16'); await wait();
  check((await big()).includes('10') && (await big()).includes('120') && (await big()).includes('126'), 'lie-algebras: SO(10) 16 x 16 = 10 + 120 + 126');
  await page.fill('.lia .la-alg', 'SU(5)'); await page.fill('.lia .la-reps', '10'); await wait();
  check((await page.textContent('.lia .la-brtab')).includes('dimension'), 'lie-algebras: a branching table is shown');
  { const v = await page.$eval('.lia .la-sub', (el) => [...el.options].find((o) => o.textContent.includes('remove node 3 of the Dynkin diagram'))?.value); await page.selectOption('.lia .la-sub', v); await wait();
    const tb = await page.textContent('.lia .la-brtab'); check(tb.includes('Hypercharge Y') && tb.includes('1/6') && tb.includes('-2/3'), 'lie-algebras: SU(5) 10 under the Standard Model shows hypercharge 1/6, -2/3 and 1'); }
  await page.fill('.lia .la-alg', 'E6'); await page.fill('.lia .la-reps', '27'); await wait();
  check((await page.textContent('.lia .la-repsout')).includes('Dynkin index6'), 'lie-algebras: E6 27 has index 6 (Slansky)');
  await page.selectOption('.lia .la-norm', 'half'); await wait();
  check((await page.textContent('.lia .la-repsout')).includes('Dynkin index3') && (await page.textContent('.lia .la-repsout')).includes('Casimir C₂26/3'), 'lie-algebras: half normalisation gives index 3 and Casimir 26/3');
  await page.selectOption('.lia .la-norm', 'slansky'); await wait();
  await page.fill('.lia .la-alg', 'SU(1)'); await wait();
  check((await page.textContent('.lia .la-err')).includes('SU(N) needs'), 'lie-algebras: friendly message for SU(1)');
  await page.fill('.lia .la-alg', 'SU(3)'); await page.fill('.lia .la-reps', '7'); await wait();
  check((await page.textContent('.lia .la-err')).includes('no irreducible representation of dimension 7'), 'lie-algebras: no 7-dimensional irrep of SU(3)');
  await page.fill('.lia .la-reps', '3'); await wait();
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.lia .la-csv')]); const f = OUT + 'lie.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').includes('representation,dynkin_labels'), 'lie-algebras: CSV download');
};
