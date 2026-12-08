// #T1662 Pulsar timing
export const path = '/science/pulsar-timing/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.ptc ', t = (c) => page.textContent(R + c), wait = (ms = 700) => page.waitForTimeout(ms);
  await page.goto(`${BASE}/science/pulsar-timing/`); await page.waitForTimeout(1800);
  check((await t('.pt-big')).startsWith('After the fit: rms 0.801 µs, χ²/dof = 1.03'), 'pulsar: example fit result');
  check((await t('.pt-sub')).includes('Before the fit the rms was 124 µs'), 'pulsar: rms before the fit');
  { const tab = await t('.pt-ptab'); check(tab.includes('F0') && tab.includes('RAJ') && tab.includes('346.5319960000'), 'pulsar: parameter table with fitted F0'); }
  check(await page.isVisible(R + '.pt-f1') && await page.isVisible(R + '.pt-f2'), 'pulsar: residual and delay figures');
  check((await t('.pt-facts')).includes('2.885736') , 'pulsar: spin period derived');
  { await page.fill(R + '.pt-dist', '0.157'); await page.fill(R + '.pt-mu', '140.9'); await page.waitForTimeout(300); const f = await t('.pt-facts'); check(f.includes('Shklovskii term') && f.includes('Intrinsic period derivative') && f.includes('Galactic acceleration term'), 'pulsar: Shklovskii and Galactic corrections shown from typed distance and proper motion'); await page.fill(R + '.pt-dist', 'abc'); await page.waitForTimeout(300); check(await page.isVisible(R + '.pt-cerr'), 'pulsar: a bad distance gives a friendly message'); await page.fill(R + '.pt-dist', ''); await page.fill(R + '.pt-mu', ''); }
  await page.selectOption(R + '.pt-pre', '3'); await wait(1500);
  check((await t('.pt-big')).includes('χ²/dof = 5') || /χ²\/dof = \d{3,4}/.test(await t('.pt-big')), 'pulsar: wrong position leaves a big yearly wave (large chi-squared)');
  await page.check(R + '.pt-chips label:has-text("RAJ") input'); await page.check(R + '.pt-chips label:has-text("DECJ") input'); await page.click(R + '.pt-fit'); await wait(1200);
  check((await t('.pt-big')).includes('χ²/dof = 1.') || (await t('.pt-big')).includes('χ²/dof = 0.9'), 'pulsar: fitting the position removes the wave');
  await page.selectOption(R + '.pt-pre', '1'); await wait(1500);
  check((await t('.pt-big')).includes('χ²/dof = 0.8') && (await t('.pt-ptab')).includes('TASC') && (await t('.pt-facts')).includes('Mass function'), 'pulsar: binary example fits orbit and gives mass function');
  await page.selectOption(R + '.pt-x', 'orb'); await wait(300); await page.selectOption(R + '.pt-dsel', 'binary'); await wait(300);
  check((await t('.pt-dhelp')).includes('projected orbit') && await page.isVisible(R + '.pt-f1'), 'pulsar: orbital phase plot and binary delay');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.pt-csv')]); const f = OUT + 'pt.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0] === 'mjd,freq_mhz,site,error_us,prefit_us,postfit_us' && rows.length === 201, 'pulsar: residuals CSV'); }
  await page.fill(R + '.pt-par', 'PSRJ x\nF0 100\nPEPOCH 58000\n'); await wait(900);
  check((await t('.pt-err')).includes('RAJ'), 'pulsar: missing position message');
  await page.fill(R + '.pt-par', 'PSRJ x\nRAJ 01:00:00\nDECJ 10:00:00\nF0 100 1\nPEPOCH 58000\n'); await page.fill(R + '.pt-tim', 'x 1400 58000.1 1 gbt\nx 1400 58001.1 1 gbt\n'); await page.click(R + '.pt-fit'); await wait(900);
  check((await t('.pt-err')).includes('Need at least'), 'pulsar: too few TOAs message');
};
