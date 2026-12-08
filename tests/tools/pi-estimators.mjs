// #T1685 Pi estimators
export const path = '/science/pi-estimators/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/pi-estimators/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.pie ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.pie .pie-ex', { label }); await page.waitForTimeout(900); };
  const hook = (f) => page.evaluate(f);
  // default: darts, 1000 throws, estimate near pi
  check((await hook(() => window.__pie.n)) === 1000 && (await txt('.pie-est')).includes('pi is about'), 'pi-estimators: starts with 1,000 darts and a pi estimate');
  check(Math.abs((await hook(() => window.__pie.est)) - Math.PI) < 0.3, 'pi-estimators: 1,000 darts land near pi');
  // one million darts: error within 0.01 (the typical error is 0.0016)
  await ex('Darts: one million throws (error about 0.0016)');
  check((await hook(() => window.__pie.n)) === 1000000 && Math.abs((await hook(() => window.__pie.est)) - Math.PI) < 0.01, 'pi-estimators: a million darts give pi within 0.01');
  check((await txt('.pie-facts')).includes('Typical error') && (await txt('.pie-facts')).includes('0.00164'), 'pi-estimators: typical error 1.64 / sqrt(N) = 0.00164 shown');
  // Buffon needle, 100,000 drops
  await ex("Buffon's needle: length 1, 100,000 drops");
  check(Math.abs((await hook(() => window.__pie.est)) - Math.PI) < 0.05 && (await txt('.pie-facts')).includes('Lines crossed'), 'pi-estimators: Buffon needle estimate near pi');
  // Run button adds throws
  const before = await hook(() => window.__pie.n); await page.click('.pie .pie-run'); await page.waitForTimeout(500); await page.click('.pie .pie-run');
  check((await hook(() => window.__pie.n)) > before, 'pi-estimators: Run keeps throwing');
  // series: Ramanujan 3 terms = 23.2 digits; Machin 8 terms = 11.9
  await ex('Ramanujan: 3 terms (24 digits)');
  check((await txt('.pie-status')).includes('23.2 digits right') && (await txt('.pie-est')).startsWith('3.14159265358979323846264'), 'pi-estimators: Ramanujan 3 terms gives 23.2 digits');
  await ex('Machin: 8 terms (12 digits)');
  check((await txt('.pie-status')).includes('11.9 digits right'), 'pi-estimators: Machin 8 terms gives 11.9 digits');
  // Broken: Leibniz 5 million terms, only 7 digits
  await ex('Broken: Leibniz needs 5 million terms for 7 digits');
  check((await txt('.pie-status')).includes('6.7 digits right') && (await txt('.pie-est')).startsWith('3.1415924535') && (await txt('.pie-why')).includes('1/n'), 'pi-estimators: Leibniz 5 million terms gives only 6.7 digits and says why');
  // Broken: long needle counted as touch gives the wrong answer
  await ex('Broken: a long needle counted as touch or not');
  check(Math.abs((await hook(() => window.__pie.est)) - Math.PI) > 0.3 && (await txt('.pie-why')).includes('longer than the gap'), 'pi-estimators: long needle counted as touch misses pi, with the reason');
  // Broken: obvious Archimedes formula collapses to 0
  await ex('Broken: the obvious Archimedes formula collapses');
  check((await txt('.pie-status')).includes('Lost all digits') && (await txt('.pie-est')).startsWith('0.0'), 'pi-estimators: naive Archimedes collapses to 0');
  // BBP
  await ex('BBP: hex digits at position one million'); await page.waitForTimeout(3500);
  check((await hook(() => window.__pie.hex)) === '26C65E52CB', 'pi-estimators: BBP at position 1,000,000 gives 26C65E52CB');
  await page.fill('.pie .pie-pos', '0'); await page.click('.pie .pie-find');
  check((await txt('.pie-berr')).includes('1 to 1,000,000') && !(await page.textContent('.pie')).includes('NaN'), 'pi-estimators: bad BBP position gives a friendly message');
  // bad series input
  await ex('Leibniz series: 1,000 terms'); await page.fill('.pie .pie-kin', '-5');
  check((await txt('.pie-err')).includes('whole number') && !(await page.textContent('.pie')).includes('NaN'), 'pi-estimators: negative terms gives a friendly message, no NaN');
};
