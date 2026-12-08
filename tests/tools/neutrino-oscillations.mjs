// #T1383 Neutrino oscillations
export const path = '/science/neutrino-oscillations/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/neutrino-oscillations/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.nuc ' + c), wait = () => page.waitForTimeout(700);
  check((await t('.nu-big')).includes('P(νμ→νe) = 0.07232 for neutrinos, 0.02919 for antineutrinos'), 'neutrino: DUNE default read-out at 2.5 GeV (scipy values)');
  check((await t('.nu-checks')).includes('Unitarity') && await page.isVisible('.nuc .nu-f1'), 'neutrino: checks and plot shown');
  await page.selectOption('.nuc .nu-pre', '0'); await wait();
  check((await t('.nu-big')).includes('P(νμ→νe) = 0.05229'), 'neutrino: T2K preset');
  await page.selectOption('.nuc .nu-med', 'vac'); await wait();
  check((await t('.nu-big')).includes('P(νμ→νe) = 0.04797'), 'neutrino: vacuum switch runs');
  await page.selectOption('.nuc .nu-pre', '5'); await page.waitForTimeout(4000);
  check((await t('.nu-big')).startsWith('P(νμ → νμ)'), 'neutrino: oscillogram finishes');
  await page.selectOption('.nuc .nu-pre', '8'); await wait();
  check((await t('.nu-big')).includes('38.71'), 'neutrino: MSW resonance density 38.71 g/cm3');
  await page.selectOption('.nuc .nu-pre', '2'); await page.fill('.nuc .nu-s13', '1.5'); await wait();
  check((await t('.nu-err')).includes('between 0 and 1'), 'neutrino: bad sin2 gives a friendly message');
  await page.click('.nuc .nu-fit'); await page.fill('.nuc .nu-E1', '9'); await wait();
  check((await t('.nu-err')).includes('"to" larger'), 'neutrino: bad energy range message');
  await page.fill('.nuc .nu-E1', '0.3'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nuc .nu-csv')]); const f = OUT + 'nu.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 901 && r[0].startsWith('E_GeV'), 'neutrino: CSV download'); }
};
