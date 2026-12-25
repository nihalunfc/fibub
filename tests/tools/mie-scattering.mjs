// #T1663 Mie scattering
export const path = '/science/mie-scattering/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/mie-scattering/`); await page.waitForTimeout(800);
  const t = (c) => page.textContent('.msn ' + c), wait = () => page.waitForTimeout(500);
  const facts = await t('.ms-facts');
  check(facts.includes('114.2') && facts.includes('Qext') && (await page.isVisible('.msn .ms-f1')) && (await page.isVisible('.msn .ms-f3')), 'mie: default cloud droplet (x = 114.2) shows facts and figures');
  check(/Qext = 2\.0\d/.test(await t('.ms-check')) && (await t('.ms-check')).includes('extinction paradox'), 'mie: large-sphere check mentions Qext -> 2');
  await page.fill('.msn .ms-r', '0.001'); await wait();
  check((await t('.ms-check')).includes('Rayleigh limit') && (await t('.ms-facts')).includes('Size parameter'), 'mie: tiny sphere shows the Rayleigh check');
  await page.selectOption('.msn .ms-pre', 'gold'); await wait();
  check((await t('.ms-scanhelp')).includes('Largest Qext') && (await t('.ms-scanhelp')).includes('table'), 'mie: gold in water uses the n,k table and scans the spectrum');
  const m = (await t('.ms-scanhelp')).match(/at (\d+(?:\.\d+)?) nm/); check(m && +m[1] > 500 && +m[1] < 560, 'mie: gold plasmon peak near 520-540 nm (' + (m && m[1]) + ')');
  await page.selectOption('.msn .ms-pre', 'sulfate'); await wait();
  check((await t('.ms-facts')).includes('Mass extinction efficiency') && (await t('.ms-facts')).includes('Effective radius'), 'mie: lognormal aerosol shows effective radius and mass extinction efficiency');
  await page.fill('.msn .ms-r', '-5'); await wait();
  check((await t('.ms-err')).includes('Radius'), 'mie: bad radius gives a friendly message');
  await page.fill('.msn .ms-r', '100'); await page.selectOption('.msn .ms-src', 'table'); await page.fill('.msn .ms-table', '500 1.5 0\n600 1.5 0'); await page.fill('.msn .ms-lam', '700'); await wait();
  check((await t('.ms-err')).includes('outside'), 'mie: wavelength outside the table gives a message');
  await page.selectOption('.msn .ms-pre', 'water'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.msn .ms-csv')]); const f = OUT + 'mie-scan.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 301 && r[0].startsWith('radius_nm'), 'mie: scan CSV download'); }
};
