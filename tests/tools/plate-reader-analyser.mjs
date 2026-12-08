// #T1895 Plate reader analyser
export const path = '/science/plate-reader-analyser/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/plate-reader-analyser/`); await page.waitForSelector('.pr .pr-out:not([hidden]) .pr-samples tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.pr ' + c);
  check((await t('.pr-big')).includes('4PL curve') && (await t('.pr-big')).includes('R² = 0.99'), 'plate-reader-analyser: example gives a 4PL curve with R² above 0.99');
  check((await t('.pr-stds')).includes('1000') && (await t('.pr-samples')).includes('S21') && (await t('.pr-say')).includes('Quantifiable range'), 'plate-reader-analyser: standards, samples and the quantifiable range are listed');
  check(await page.$eval('.pr .pr-fig', (c) => c.width > 0) && await page.$eval('.pr .pr-map', (c) => c.width > 0), 'plate-reader-analyser: curve plot and plate map drawn');
  await page.selectOption('.pr .pr-model', '5PL'); await page.waitForTimeout(900);
  check((await t('.pr-big')).includes('5PL curve') && (await t('.pr-curve')).includes('asymmetry'), 'plate-reader-analyser: switching to 5PL refits and shows the asymmetry term');
  await page.selectOption('.pr .pr-ex', 'screen'); await page.waitForSelector('.pr .pr-z', { timeout: 30000 });
  check((await t('.pr-big')).includes('Z′ = 0.7') && (await t('.pr-say')).includes('Edge effect'), 'plate-reader-analyser: the screen example gives Z′ about 0.77 and finds the edge effect');
  await page.selectOption('.pr .pr-ex', 'growth'); await page.waitForSelector('.pr .pr-groups', { timeout: 30000 });
  check((await t('.pr-groups')).includes('Strain A') && (await t('.pr-groups')).includes('Doubling'), 'plate-reader-analyser: growth curves give doubling time per strain');
  await page.selectOption('.pr .pr-ex', 'rate'); await page.waitForSelector('.pr .pr-mm', { timeout: 30000 });
  check((await t('.pr-mm')).includes('Vmax') && (await t('.pr-mm')).includes('Km'), 'plate-reader-analyser: rates give a Michaelis-Menten Vmax and Km');
  await page.click('.pr .pr-clear'); await page.waitForTimeout(500);
  check((await t('.pr-aerr')).includes('Paint the layout first'), 'plate-reader-analyser: an empty layout gives a friendly message');
  await page.click('.pr .pr-brush button[data-b="sample"]'); await page.fill('.pr .pr-name', 'X'); await page.fill('.pr .pr-rep', '1');
  const pos = await page.$eval('.pr .pr-lay', (c) => { const r = c.getBoundingClientRect(), cs = Math.min(46, 730 / 12), W = 30 + 12 * cs; return { x: (30 + cs / 2) * r.width / (W + 6), y: (22 + cs / 2) * r.width / (W + 6) }; });
  await page.click('.pr .pr-lay', { position: pos }); await page.waitForTimeout(300);
  check((await page.inputValue('.pr .pr-layt')).includes('A1,sample,X'), 'plate-reader-analyser: clicking a well paints it with the chosen label');
  await page.fill('.pr .pr-data', 'hello'); await page.waitForTimeout(900);
  check((await t('.pr-err')).includes('No plate found'), 'plate-reader-analyser: text that is not a plate gives a friendly message');
  check(!/NaN/.test(await page.textContent('.pr')), 'plate-reader-analyser: no NaN on screen');
  await page.selectOption('.pr .pr-ex', 'std'); await page.waitForSelector('.pr .pr-out:not([hidden]) .pr-samples tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pr .pr-csv')]); const f = OUT + 'pr.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Samples'), 'plate-reader-analyser: CSV download'); }
  // pIC50 and Z' across plates
  check((await t('.pr-curve')).includes('pIC50') && (await t('.pr-big')).includes('pIC50'), 'plate-reader-analyser: IC50 and pIC50 are shown beside the curve terms');
  await page.selectOption('.pr .pr-model', '4PL'); await page.selectOption('.pr .pr-cu', 'nM'); await page.waitForTimeout(900);
  check((await t('.pr-big')).includes('pIC50 6.78'), 'plate-reader-analyser: pIC50 follows the unit (nM gives 6.78 for c = 164.7)');
  await page.selectOption('.pr .pr-ex', 'screen'); await page.waitForSelector('.pr .pr-z', { timeout: 30000 });
  { const rows = ['plate,well,signal']; let s = 5; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
    for (const [pl, mp, mn] of [['P1', 1000, 100], ['P2', 700, 300], ['P3', 1000, 110]]) for (let r = 0; r < 16; r++) for (let c = 0; c < 24; c++) rows.push(`${pl},${String.fromCharCode(65 + r)}${c + 1},${(c >= 22 ? mp : c <= 1 ? mn : 500) + 30 * (rnd() - 0.5)}`);
    await page.fill('.pr .pr-multi', rows.join('\n')); await page.waitForTimeout(1500); }
  check((await t('.pr-multit')).includes('P2') && (await page.locator('.pr .pr-multit tbody tr').count()) === 3, 'plate-reader-analyser: a row per plate in the Z-prime table');
  check(await page.$eval('.pr .pr-zchart', (c) => c.width > 0), 'plate-reader-analyser: the Z-prime control chart is drawn');
};
