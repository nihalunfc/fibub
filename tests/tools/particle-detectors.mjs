// #T1742 Particle detectors
export const path = '/science/particle-detectors/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/particle-detectors/`); await page.waitForTimeout(600);
  const t = (c) => page.textContent('.pdt ' + c), tab = (n) => page.click(`.pdt .pd-tabs button[data-t=${n}]`);
  check((await t('.pd-bigmat')).startsWith('PbWO4: X0 = 0.89') && (await t('.pd-factsmat')).includes('Moliere radius'), `detectors: default PbWO4 radiation length about 0.89 cm (${await t('.pd-bigmat')})`);
  check((await t('.ms-facts')).includes('Projected angle theta0') && await page.isVisible('.pdt .pd-f1'), 'detectors: multiple scattering result and plot show');
  await page.selectOption('.pdt .pd-mat', 'pb'); await page.waitForTimeout(200);
  check((await t('.pd-bigmat')).includes('X0 = 0.56') , `detectors: lead X0 about 0.56 cm (${await t('.pd-bigmat')})`);
  await tab('chk'); await page.waitForTimeout(200);
  check((await t('.ck-big')).includes('Cherenkov angle') && (await t('.ck-tab')).includes('kaon') && await page.isVisible('.pdt .pd-f2'), `detectors: Cherenkov angle and species table (${await t('.ck-big')})`);
  await page.fill('.pdt .pd-p', '0.1'); await page.waitForTimeout(200);
  check((await t('.ck-big')).includes('below threshold'), 'detectors: below Cherenkov threshold message');
  await page.fill('.pdt .pd-p', '5'); await tab('tr'); await page.selectOption('.pdt .pd-part', 'e'); await page.waitForTimeout(250);
  check((await t('.tr-big')).includes('X-ray photons') && (await t('.tr-facts')).includes('Plasma energy'), `detectors: transition radiation of an electron (${await t('.tr-big')})`);
  await page.selectOption('.pdt .pd-part', 'pi'); await page.waitForTimeout(250);
  check((await t('.tr-big')).includes('is low for transition radiation'), 'detectors: low-gamma note for a 5 GeV pion');
  await tab('cal'); await page.waitForTimeout(200);
  check((await t('.cl-big')).includes('sigma/E = 0.') && (await t('.cl-facts')).includes('98% longitudinal containment'), `detectors: calorimeter resolution and containment (${await t('.cl-big')})`);
  await page.selectOption('.pdt .cl-pre', '1'); await page.waitForTimeout(200);
  check(await page.inputValue('.pdt .cl-a') === '10', 'detectors: calorimeter example fills the terms');
  await tab('trk'); await page.waitForTimeout(200);
  { const big = await t('.tk-big'); check(/sigma\(pT\)\/pT = [0-9.]+ % at 10 GeV/.test(big) && (await t('.tk-facts')).includes('Gluckstern'), `detectors: tracker resolution (${big})`); }
  await page.fill('.pdt .tk-N', '2'); await page.waitForTimeout(200);
  check((await t('.pd-err')).includes('at least 3'), 'detectors: friendly message for too few planes');
  await page.fill('.pdt .tk-N', '10'); await page.fill('.pdt .pd-form', 'Xx9'); await page.waitForTimeout(200);
  check((await t('.pd-err')).includes('Unknown element'), 'detectors: unknown element message');
  await page.selectOption('.pdt .pd-mat', 'pbwo4'); await tab('tof'); await page.waitForTimeout(200);
  check((await t('.tf-big')).includes('sigma') && (await t('.tf-facts')).includes('Reach'), `detectors: time of flight (${await t('.tf-big')})`);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pdt .pd-csv')]); const f = OUT + 'pd.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'quantity,x,y' && r.length > 100, 'detectors: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pdt .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'particle-detectors.pdf', 'detectors: PDF report'); }
  check(await page.getAttribute('.pdt a[href="/science/stopping-power/"]', 'href') !== null, 'detectors: links to the stopping-power tool');
};
