// #T1768 Gene set enrichment
export const path = '/science/gene-set-enrichment/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/gene-set-enrichment/`); await page.waitForTimeout(3000);
  const t = (c) => page.textContent('.gse ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  { const tab = await t('.gse-tab'); check((await page.locator('.gse .gse-tab tbody tr').count()) === 12 && tab.includes('UP_PATHWAY_A') && tab.includes('5.28') && tab.includes('1.5e-10'), 'gse: example over-representation table (UP_PATHWAY_A fold 5.28, p 1.5e-10)'); }
  check((await t('.gse-sum')).startsWith('2 of 12 sets'), 'gse: two sets over-represented at FDR 0.05');
  await page.fill('.gse .gse-fdr', '0.5'); await wait(); check((await t('.gse-sum')).startsWith('3 of 12'), 'gse: FDR cut-off changes the count');
  await page.click('.gse .gse-mode button[data-m=gsea]'); await wait(4500);
  { const tab = await t('.gse-tab'); check(tab.includes('UP_PATHWAY_A') && tab.includes('2.74') && tab.includes('DOWN_PATHWAY_C') && tab.includes('−2.24'), 'gse: GSEA table with NES 2.74 and -2.24'); }
  check(await page.isVisible('.gse .gse-cv') && (await t('.gse-genes')).length > 20, 'gse: running-score plot and leading-edge genes');
  await page.click('.gse .gse-tab tbody tr:nth-child(2)'); await wait(300);
  check((await t('.gse-dh')).includes('DOWN_PATHWAY_C'), 'gse: clicking a row shows that set');
  await page.fill('.gse .gse-rank', 'hello'); await page.click('.gse .gse-run'); await wait();
  check((await t('.gse-err2')).includes('at least 20 genes'), 'gse: a ranked list that is too short gives a friendly message');
  await page.click('.gse .gse-mode button[data-m=ora]'); await page.fill('.gse .gse-list', 'NOPE1\nNOPE2'); await wait(900);
  check((await t('.gse-err2')).includes('None of your genes were found'), 'gse: unknown genes are explained');
  await page.click('.gse .gse-ex'); await wait(1200);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gse .gse-csv')]); const f = OUT + 'gse.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 13 && r[0].includes('fold_enrichment'), 'gse: results CSV has 12 rows and a header'); }
};
