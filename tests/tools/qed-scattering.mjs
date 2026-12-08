// #T1751 QED scattering
export const path = '/science/qed-scattering/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/qed-scattering/`); await page.waitForTimeout(800);
  const t = (c) => page.textContent('.qs ' + c), wait = () => page.waitForTimeout(500);
  check((await t('.qs-big')).includes('868.5 pb') && await page.isVisible('.qs .qs-f1') && await page.isVisible('.qs .qs-f2'), 'qed: default muon pairs at 10 GeV give 868.5 pb (0.8685 nb) and two figures');
  await page.selectOption('.qs .qs-proc', 'compton'); await wait(); await page.selectOption('.qs .qs-pre', 'cs'); await wait();
  check((await t('.qs-big')).includes('256.1 mb') && (await t('.qs-facts')).includes('0.385') && (await t('.qs-facts')).includes('184.3'), 'qed: caesium-137 Compton total 0.2561 barn, 0.385 of Thomson, 184.3 keV back-scattered');
  await page.selectOption('.qs .qs-proc', 'bhabha'); await wait();
  check((await t('.qs-big')).includes('39.46 nb'), 'qed: Bhabha at 10 GeV with |cos| < 0.9 gives 39.46 nb');
  await page.selectOption('.qs .qs-proc', 'mott'); await wait();
  check((await t('.qs-facts')).includes('0.5012'), 'qed: Mott to Rutherford ratio at 90 degrees for 10 MeV on gold');
  await page.selectOption('.qs .qs-proc', 'mumu'); await wait(); await page.fill('.qs .qs-e', '0.1'); await wait();
  check((await t('.qs-err')).includes('Below threshold'), 'qed: friendly message below the muon threshold');
  await page.fill('.qs .qs-e', 'abc'); await wait(); check((await t('.qs-err')).includes('energy'), 'qed: friendly message for a bad energy');
  await page.fill('.qs .qs-e', '10'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qs .qs-csv')]); const f = OUT + 'qs.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('theta_deg,') && r.length > 100, 'qed: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qs .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'qed-scattering.pdf', 'qed: PDF report'); }
};
