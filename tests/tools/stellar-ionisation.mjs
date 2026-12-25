// #T2112 Stellar ionisation
export const path = '/science/stellar-ionisation/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/stellar-ionisation/`); await page.waitForTimeout(1500);
  const big = () => page.textContent('.sti .sti-big'), facts = () => page.textContent('.sti .sti-facts'), wait = () => page.waitForTimeout(600);
  check((await big()).includes('A0V') && /27\.3/.test(await big()) && /near 9\d\d\d K/.test(await facts()), 'stellar-ionisation: A0 default shows 27 % neutral hydrogen and a Balmer peak near 9500 K');
  check(await page.isVisible('.sti .sti-f1') && await page.isVisible('.sti .sti-f2') && await page.isVisible('.sti .sti-f3'), 'stellar-ionisation: three plots show');
  await page.selectOption('.sti .sti-pre', 'sun'); await wait();
  check((await big()).includes('G2V') && /99\.9/.test(await big()), 'stellar-ionisation: Sun-like star has neutral hydrogen and type G2V');
  await page.selectOption('.sti .sti-mode', 'pg'); await page.fill('.sti .sti-lp', '4'); await wait();
  check(/P_e/.test(await facts()) && !(await page.textContent('.sti .sti-err')).length, 'stellar-ionisation: gas-pressure mode solves for P_e');
  await page.fill('.sti .sti-T', '300'); await wait();
  check((await page.textContent('.sti .sti-err')).includes('temperature'), 'stellar-ionisation: a silly temperature gives a friendly message');
  await page.fill('.sti .sti-T', '9700'); await page.fill('.sti .sti-list', '5770\n9700, 3\n20600\nabc'); await wait();
  { const t = await page.textContent('.sti .sti-tab'); check(/G2V/.test(t) && /B2V/.test(t) && /must be/.test(t), 'stellar-ionisation: temperature list table'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sti .sti-csv')]); const f = OUT + 'si.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 150 && r[0].startsWith('T_K,Pe_dyn_cm2'), 'stellar-ionisation: CSV download'); }
};
