// #T1510 Ginzburg-Landau
export const path = '/science/ginzburg-landau/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/ginzburg-landau/`); await page.waitForSelector('.gl .gl-facts dd', { timeout: 60000 });
  const facts = async () => (await page.textContent('.gl .gl-facts')).replace(/\s+/g, ' ');
  check(/Vortices/.test(await facts()) && !/NaN|undefined/.test(await facts()), 'ginzburg-landau: default run shows vortices and fields');
  await page.waitForFunction(() => { const m = document.querySelector('.gl .gl-facts').textContent.match(/Vortices \(net winding\)(\d+)/); return m && +m[1] > 5; }, null, { timeout: 60000 });
  check(true, 'ginzburg-landau: vortices nucleate in the field-cooled run');
  // low field Meissner: preset 2 shows no vortices
  await page.selectOption('.gl .gl-pre', '2'); await page.waitForTimeout(3500);
  check(/Vortices \(net winding\)0(?!\d)/.test(await facts()), 'ginzburg-landau: Meissner preset has no vortices');
  // edge: bad kappa gives a friendly message
  await page.selectOption('.gl .gl-pre', 'own'); await page.fill('.gl .gl-k', '0'); await page.waitForTimeout(1500);
  check(await page.isVisible('.gl .gl-err') && /kappa/i.test(await page.textContent('.gl .gl-err')), 'ginzburg-landau: kappa = 0 gives a friendly message');
  await page.fill('.gl .gl-k', '2'); await page.waitForTimeout(1500);
  // wall: kappa 2 gives a negative energy; 0.5 positive
  await page.fill('.gl .gl-wk', '2'); await page.click('.gl .gl-wrun'); await page.waitForSelector('.gl .gl-wout:not([hidden])', { timeout: 30000 });
  check(/[-\u2212]1\.736/.test(await page.textContent('.gl .gl-wfacts')), 'ginzburg-landau: wall energy at kappa 2 is -1.736');
  await page.fill('.gl .gl-wk', '0.5'); await page.click('.gl .gl-wrun'); await page.waitForFunction(() => /0\.338/.test(document.querySelector('.gl .gl-wfacts').textContent), null, { timeout: 30000 });
  check(true, 'ginzburg-landau: wall energy at kappa 0.5 is 0.338');
  // superheating field of the Meissner state: kappa 1 gives 1.276 Hc, kappa 0.5 gives 1.527 Hc
  await page.fill('.gl .gl-shk', '1'); await page.click('.gl .gl-shrun'); await page.waitForSelector('.gl .gl-shout:not([hidden])', { timeout: 60000 });
  check(/1\.276/.test(await page.textContent('.gl .gl-shfacts')) && await page.isVisible('.gl .gl-c7'), 'ginzburg-landau: superheating field at kappa 1 is 1.276 Hc');
  await page.fill('.gl .gl-shk', '0.5'); await page.click('.gl .gl-shrun'); await page.waitForFunction(() => /1\.527/.test(document.querySelector('.gl .gl-shfacts').textContent), null, { timeout: 60000 });
  check(true, 'ginzburg-landau: superheating field at kappa 0.5 is 1.527 Hc');
  await page.fill('.gl .gl-shk', '50'); await page.click('.gl .gl-shrun'); await page.waitForTimeout(500);
  check(/between 0.1 and 20/.test(await page.textContent('.gl .gl-sherr')), 'ginzburg-landau: out-of-range kappa gives a friendly message');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.gl .gl-csv')]);
  check(/ginzburg-landau.*\.csv$/.test(dl.suggestedFilename()), 'ginzburg-landau: CSV download works');
};
