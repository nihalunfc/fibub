// #T1291 P-value adjuster
export const path = '/science/p-value-adjuster/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/p-value-adjuster/`); await page.waitForTimeout(800);
  const big = async () => (await page.textContent('.pa .pa-big')).trim();
  const cell = async (r, c) => (await page.textContent(`.pa .pa-tab tbody tr:nth-child(${r}) td:nth-child(${c})`)).trim();
  // Worked example: 12 p-values, Benjamini-Hochberg keeps 4 of the 8 raw hits; BH adjusted 0.0004 -> 0.0048
  check((await big()).startsWith('4 of 12 significant after Benjamini-Hochberg (8 before)'), 'p-value-adjuster: example, BH keeps 4 of 12 (8 before)');
  check((await cell(1, 3)) === '0.0004' && (await cell(1, 4)) === '0.0048', 'p-value-adjuster: first row raw 0.0004 -> adjusted 0.0048');
  await page.selectOption('.pa .pa-method', 'bonferroni');
  await page.waitForTimeout(500);
  check((await big()).startsWith('2 of 12 significant after Bonferroni'), 'p-value-adjuster: Bonferroni keeps 2');
  await page.selectOption('.pa .pa-order', 'sorted');
  check((await cell(1, 2)) === 'BRCA1' && (await cell(2, 2)) === 'EGFR', 'p-value-adjuster: sorted view puts the smallest p first');
  await page.selectOption('.pa .pa-method', 'storey');
  await page.waitForTimeout(500);
  check((await page.textContent('.pa .pa-facts')).includes('0.333') && (await big()).startsWith('8 of 12'), 'p-value-adjuster: Storey pi0 = 0.333, keeps 8');
  await page.fill('.pa .pa-data', '0.01\n0.02');
  await page.waitForTimeout(500);
  check((await page.textContent('.pa .pa-err')).includes('above λ'), 'p-value-adjuster: Storey with no p above lambda gives a message');
  await page.fill('.pa .pa-data', 'abc\nxyz');
  await page.waitForTimeout(500);
  check((await page.textContent('.pa .pa-err')).includes('at least one p-value') && !(await page.textContent('.pa')).includes('NaN'), 'p-value-adjuster: no p-values gives a message, no NaN');
  await page.selectOption('.pa .pa-method', 'holm');
  await page.fill('.pa .pa-data', '0.2,A\n0.04,B\n<0.001,C');
  await page.waitForTimeout(500);
  check((await big()).startsWith('1 of 3'), 'p-value-adjuster: mixed formats, Holm keeps 1 of 3');
};
