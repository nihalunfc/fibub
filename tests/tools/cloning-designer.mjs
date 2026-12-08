// #T1761 Cloning designer
export const path = '/science/cloning-designer/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/cloning-designer/`); await page.waitForSelector('.cld .cl-out:not([hidden]) .cl-ot tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.cld ' + c);
  check(/2,012 bp circular/.test(await t('.cl-big')) && /2 oligos/.test(await t('.cl-big')), 'cloning-designer: restriction example gives a 2,012 bp construct and 2 oligos');
  check((await t('.cl-ot')).includes('GAATTC') && (await t('.cl-jt')).includes('EcoRI junction'), 'cloning-designer: primers carry the sites and the junctions are listed');
  await page.selectOption('.cld .cl-e2', 'EcoRI'); await page.waitForTimeout(900);
  check(/different enzymes/.test(await t('.cl-err')), 'cloning-designer: the same enzyme twice gives a friendly message');
  await page.selectOption('.cld .cl-e2', 'XhoI');
  await page.click('.cld .cl-m[data-m="gib"]'); await page.waitForFunction(() => /assembly|circular/.test(document.querySelector('.cld .cl-big')?.textContent || '') && document.querySelectorAll('.cld .cl-ot tbody tr').length === 6, null, { timeout: 20000 });
  check(/Overlap/.test(await t('.cl-facts')), 'cloning-designer: Gibson gives 6 primers and overlap facts');
  await page.fill('.cld .cl-ov', '30'); await page.waitForTimeout(900);
  check(/30 bp/.test(await t('.cl-facts')), 'cloning-designer: changing the overlap length updates the design');
  await page.click('.cld .cl-m[data-m="gg"]'); await page.waitForFunction(() => /Overhangs in order/.test(document.querySelector('.cld .cl-facts')?.textContent || ''), null, { timeout: 20000 });
  check(/TGCC.*GCTT/.test(await t('.cl-facts')) && /BsaI/.test(await t('.cl-ot')), 'cloning-designer: Golden Gate takes first and last overhangs from the vector');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cld .cl-csv')]); const f = OUT + 'cd.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('F_promoter'), 'cloning-designer: oligo CSV download'); }
};
