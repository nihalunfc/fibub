// #T1294 Descriptive statistics
export const path = '/science/descriptive-stats/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/descriptive-stats/`); await page.waitForTimeout(800);
  const row = async (name) => { const rows = await page.$$eval('.ds .ds-tab tbody tr', (trs) => trs.map((tr) => [...tr.cells].map((c) => c.textContent.trim()))); return rows.find((r) => r[0] === name); };
  // Control column of the example: mean 12.45, SD 0.8754, SEM 0.2527, CI 11.89 to 13.01, Q1 11.975 (type 7)
  const mean = await row('Mean'), sd = await row('SD');
  check(mean[1] === '12.45' && sd[1] === '0.8754', 'descriptive-stats: Control mean 12.45, SD 0.8754');
  check((await row('95 % CI of mean, lower'))[1] === '11.89' && (await row('95 % CI of mean, upper'))[1] === '13.01', 'descriptive-stats: 95 % CI 11.89 to 13.01');
  await page.selectOption('.ds .ds-sf', '6');
  await page.waitForTimeout(500);
  check((await row('Q1 (25th)'))[1] === '11.975' && (await row('Q3 (75th)'))[1] === '12.625', 'descriptive-stats: type 7 quartiles 11.975 and 12.625');
  check((await row('n'))[2] === '10' && (await row('Missing'))[2] === '2' && (await row('Missing'))[3] === '1', 'descriptive-stats: Treated n = 10, 2 missing; Placebo 1 missing (NA)');
  await page.selectOption('.ds .ds-qtype', '6');
  await page.waitForTimeout(500);
  check((await row('Q1 (25th)'))[1] === '11.925' && (await row('Q3 (75th)'))[1] === '12.675', 'descriptive-stats: type 6 quartiles 11.925 and 12.675');
  const norm = await page.textContent('.ds .ds-norm');
  check(norm.includes('Shapiro-Wilk') && norm.includes('Anderson-Darling') && norm.includes("D'Agostino-Pearson") && norm.includes('departs from normal'), 'descriptive-stats: three normality tests, Control departs from normal');
  check((await page.locator('.ds .ds-figs canvas').count()) === 6, 'descriptive-stats: box plot and histogram for each of 3 columns');
  await page.fill('.ds .ds-data', 'x\n5');
  await page.waitForTimeout(500);
  const t = await page.textContent('.ds .ds-out');
  check(!t.includes('NaN') && t.includes('needs at least'), 'descriptive-stats: one value gives dashes and a note, no NaN');
  await page.fill('.ds .ds-data', 'hello');
  await page.waitForTimeout(500);
  check((await page.textContent('.ds .ds-err')).includes('at least one column'), 'descriptive-stats: text only gives a message');
};
