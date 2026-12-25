// #T1703 Differential expression
export const path = '/science/differential-expression/';
export default async ({ page, check, BASE, OUT, writeFileSync, readFileSync }) => {
  await page.goto(`${BASE}/science/differential-expression/`); await page.waitForTimeout(6000);
  const t = (c) => page.textContent('.de ' + c);
  check((await t('.de-big')).includes('genes differ') && (await t('.de-big')).includes('137 genes'), 'de: example headline shows 137 genes (adj. p < 0.05 and at least 2-fold)');
  check((await t('.de-facts')).includes('0.705 to 1.22') && (await t('.de-facts')).includes('2,000'), 'de: size factors and gene count shown');
  check(await page.isVisible('.de .de-fig') && (await t('.de-table')).includes('GENE0539'), 'de: figure and table show');
  await page.selectOption('.de .de-norm', 'tmm'); await page.waitForTimeout(3500);
  check((await t('.de-big')).includes('genes differ') && !(await t('.de-big')).includes('137 genes (81'), 'de: TMM option reruns');
  await page.click('.de .de-figs button[data-k=pca]'); await page.waitForTimeout(300);
  check((await t('.de-figsay')).includes('Each dot is a sample'), 'de: PCA figure');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.de .de-csv')]); const f = OUT + 'de.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 2001 && r[0].startsWith('gene,baseMean,log2FoldChange'), 'de: CSV download has 2000 genes'); }
  await page.fill('.de .de-data', 'gene\ts1\ts2\ts3\ts4\ng1\t1\tx\t3\t4'); await page.waitForTimeout(900);
  check((await t('.de-err')).includes('not a number'), 'de: friendly message for text in the table');
  await page.fill('.de .de-data', 'gene\ta1\ta2\tb1\tb2\n' + Array.from({ length: 30 }, (_, i) => `g${i}\t${10 + i}\t${12 + i}\t${20 + i}\t${25 + i}`).join('\n')); await page.waitForTimeout(3000);
  check((await t('.de-big')).includes('genes differ'), 'de: small 2 v 2 table works');
  await page.fill('.de .de-data', 'gene\ta1\ta2\tb1\tb2\ng1\t1\t2\t3\t4'); await page.waitForTimeout(2500);
  check((await t('.de-err2')).includes('pass the low-count filter') || (await t('.de-err')) !== '', 'de: too few genes gives a friendly message');
  // Bonferroni
  await page.click('.de .de-ex'); await page.waitForTimeout(6000);
  const bh = await t('.de-big'); await page.selectOption('.de .de-padj', 'bonferroni'); await page.waitForTimeout(6000);
  const bf = await t('.de-big'), n = (x) => Number(x.match(/(\d+) genes differ/)[1]);
  check(n(bf) < n(bh) && n(bf) > 0, `de: Bonferroni calls fewer genes than BH (${n(bf)} against ${n(bh)})`);
};
