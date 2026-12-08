// #T1701 Aligned rank ANOVA
export const path = '/science/aligned-rank-anova/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/aligned-rank-anova/`); await page.waitForSelector('.ar .ar-out:not([hidden]) .ar-tab tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.ar ' + c);
  const tab = await t('.ar-tab');
  check(tab.includes('18.3') && tab.includes('8.72') && tab.includes('13.1') && tab.includes('36'), 'aligned-rank-anova: default 2x3 table (F 18.3, 8.72, 13.1 on 36 error df)');
  check((await t('.ar-con')).includes('Novice − Expert') && (await t('.ar-con')).includes('−17.6') && (await t('.ar-con')).includes('0.030'), 'aligned-rank-anova: ART-C contrasts (Novice - Expert -17.6, Intermediate - Expert Holm p 0.030)');
  check(await page.$eval('.ar .ar-fig', (c) => c.width > 0), 'aligned-rank-anova: interaction plot drawn');
  await page.click('.ar .ar-ex[data-ex="m"]'); await page.waitForFunction(() => /Subject/.test(document.querySelector('.ar .ar-tab')?.textContent || ''), null, { timeout: 20000 });
  check((await t('.ar-tab')).includes('25.4') && (await t('.ar-tab')).includes('Subject × week'), 'aligned-rank-anova: repeated-measures example (group F 25.4)');
  await page.selectOption('.ar .ar-w', '-1'); await page.waitForTimeout(1200);
  check((await t('.ar-err')).length > 0 || (await t('.ar-tab')).length > 0, 'aligned-rank-anova: switching off repeated measures gives a result or a message');
  await page.fill('.ar .ar-data', 'g\tv\nA\t1\nA\t2\nB\t3\nB\t4'); await page.waitForTimeout(1200);
  check((await t('.ar-err')).length > 0, 'aligned-rank-anova: too little data gives a friendly message');
  await page.click('.ar .ar-ex[data-ex="u"]'); await page.waitForSelector('.ar .ar-out:not([hidden])');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ar .ar-csv')]); const f = OUT + 'ar.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('interface × expertise'), 'aligned-rank-anova: CSV download'); }
};
