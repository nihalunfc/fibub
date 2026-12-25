// #T1893 Maximum likelihood tree
export const path = '/science/phylogenetic-ml/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/phylogenetic-ml/`); await page.waitForSelector('.pm .pm-out:not([hidden]) .pm-big', { timeout: 120000 });
  const t = (c) => page.textContent('.pm ' + c);
  await page.waitForFunction(() => document.querySelector('.pm .pm-status')?.textContent.includes('Bootstrap: 100 of 100') || document.querySelector('.pm .pm-status')?.textContent === 'Done.', null, { timeout: 120000 });
  check((await t('.pm-big')).includes('ln L = -1849.56') && (await t('.pm-big')).includes('HKY+G4'), 'phylogenetic-ml: default HKY+G4 tree has ln L -1849.56 (as IQ-TREE)');
  check((await t('.pm-par')).includes('4.068') && (await t('.pm-par')).includes('0.434'), 'phylogenetic-ml: kappa 4.068 and alpha 0.434 shown');
  const nw = await page.inputValue('.pm .pm-nw'); check(nw.includes('Tax_A') && nw.startsWith('(') && /\)\d+/.test(nw), 'phylogenetic-ml: Newick shown');
  check(await page.$eval('.pm .pm-fig', (c) => c.width > 0), 'phylogenetic-ml: tree drawn');
  await page.selectOption('.pm .pm-reps', '0'); await page.selectOption('.pm .pm-fam', 'JC'); await page.selectOption('.pm .pm-rate', 'N'); await page.click('.pm .pm-run');
  await page.waitForFunction(() => document.querySelector('.pm .pm-big')?.textContent.includes('JC'), null, { timeout: 60000 });
  check((await t('.pm-big')).includes('-1969.65'), 'phylogenetic-ml: changing to JC69 gives ln L -1969.65 (as IQ-TREE)');
  await page.click('.pm .pm-sel'); await page.waitForFunction(() => !document.querySelector('.pm .pm-selwrap')?.hidden && document.querySelector('.pm .pm-status')?.textContent === 'Done.', null, { timeout: 180000 });
  check((await t('.pm-sel-t')).includes('HKY+G4') && (await t('.pm-sel-t')).includes('K80+G4'), 'phylogenetic-ml: model comparison lists all models');
  await page.fill('.pm .pm-aln', '>a\nACGT\n>b\nACGT\n'); await page.waitForTimeout(600);
  check((await t('.pm-err')).includes('at least 4 taxa'), 'phylogenetic-ml: too few taxa gives a friendly message');
  check(!/NaN/.test(await page.textContent('.pm')), 'phylogenetic-ml: no NaN on screen');
  await page.click('.pm .pm-ex'); await page.waitForSelector('.pm .pm-out:not([hidden]) .pm-big'); await page.waitForTimeout(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pm .pm-csvs')]); const f = OUT + 'pm.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('site,ln_likelihood'), 'phylogenetic-ml: site likelihood CSV download'); }
};
