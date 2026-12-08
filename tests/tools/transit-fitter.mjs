// #T1309 Transit fitter
export const path = '/science/transit-fitter/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/transit-fitter/`);
  await page.waitForFunction(() => document.querySelector('.tf .tf-big')?.textContent.includes('χ²/dof'), null, { timeout: 60000 });
  const t = (c) => page.textContent('.tf ' + c);
  check((await t('.tf-big')).startsWith('Rp/R* = 0.0840 ± 0.00') && (await t('.tf-blsout')).includes('Best period 3.419'), 'transit-fitter: example is searched and fitted on load');
  const facts = await t('.tf-facts');
  check(facts.includes('2.89') && facts.includes('8327 ppm') && facts.includes('88.8') , 'transit-fitter: depth, T14 and inclination of the example');
  check(await page.isVisible('.tf .tf-fig1') && await page.isVisible('.tf .tf-fig2') && await page.isVisible('.tf .tf-figb'), 'transit-fitter: periodogram, folded plot and residuals are drawn');
  // change a parameter: the model updates at once and the Rp changes with the star radius
  await page.fill('.tf .tf-rs', '2'); await page.waitForTimeout(400);
  check((await t('.tf-facts')).includes('18.3 Earth'), 'transit-fitter: star radius scales the planet radius');
  await page.fill('.tf .tf-v-k', '0.05'); await page.waitForTimeout(700);
  check((await t('.tf-big')).startsWith('Your values') && (await t('.tf-facts')).includes('2'), 'transit-fitter: editing a value shows the model without refitting');
  await page.click('.tf .tf-fit'); await page.waitForFunction(() => document.querySelector('.tf .tf-big')?.textContent.startsWith('Rp/R*'), null, { timeout: 60000 }); await page.waitForTimeout(300);
  check(/^Rp\/R\* = 0\.08[34]/.test(await t('.tf-big')), 'transit-fitter: Fit recovers the planet size from a poor start');
  // eccentric orbit: sqrt(e) cos w and sqrt(e) sin w shorten or lengthen the transit
  await page.click('.tf .tf-demo'); await page.waitForFunction(() => document.querySelector('.tf .tf-status')?.textContent.startsWith('Fit finished'), null, { timeout: 60000 }); await page.waitForTimeout(300);
  const t14c = (await t('.tf-facts')).match(/T₁₄([\d.]+) h/)?.[1];
  await page.fill('.tf .tf-v-secw', '0.3'); await page.fill('.tf .tf-v-sesw', '0.3'); await page.waitForTimeout(800);
  { const f = await t('.tf-facts'); const t14e = f.match(/T₁₄([\d.]+) h/)?.[1];
    check(f.includes('e = 0.18') && f.includes('ω = 45') && f.includes('scaled by 0.87') && t14c && t14e && Math.abs(+t14e / +t14c - 0.8726) < 0.01, `transit-fitter: eccentric orbit e 0.18, w 45 deg scales T14 by 0.873 (${t14c} h to ${t14e} h)`); }
  await page.fill('.tf .tf-v-secw', '0.95'); await page.fill('.tf .tf-v-sesw', '0.95'); await page.waitForTimeout(800);
  check(/Check the parameters|Eccentricity/.test(await t('.tf-status') + await t('.tf-facts')) && !/NaN/.test(await t('.tf-facts')), 'transit-fitter: an impossible eccentricity (e above 1) gives a friendly message, never NaN');
  await page.fill('.tf .tf-v-secw', '0'); await page.fill('.tf .tf-v-sesw', '0'); await page.waitForTimeout(500);
  // bad input
  await page.fill('.tf .tf-in', 'time,flux\n1,2\n2,3');
  await page.waitForTimeout(1500);
  check((await t('.tf-err')).includes('at least 10 rows'), 'transit-fitter: too little data gives a friendly message');
  await page.fill('.tf .tf-in', 'hello'); await page.waitForTimeout(1500);
  check((await t('.tf-err')).includes('two columns'), 'transit-fitter: one column gives a friendly message');
  await page.click('.tf .tf-demo'); await page.waitForFunction(() => document.querySelector('.tf .tf-status')?.textContent.startsWith('Fit finished'), null, { timeout: 60000 }); await page.waitForTimeout(300);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tf .tf-csv')]); const f = OUT + 'tf.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 2000 && r[0] === 'time,flux,flux_err,model,residual,phase_days', 'transit-fitter: CSV of model and residuals'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tf .tf-csv2')]); const f = OUT + 'tf2.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 7 && r[0].startsWith('epoch'), 'transit-fitter: CSV of six transit times (' + r.length + ' lines)'); }
  await page.fill('.tf .tf-steps', '200'); await page.click('.tf .tf-mcmc');
  await page.waitForFunction(() => document.querySelector('.tf .tf-status')?.textContent.startsWith('MCMC finished'), null, { timeout: 120000 });
  check((await t('.tf-tab')).includes('MCMC median'), 'transit-fitter: MCMC adds medians to the table');
};
