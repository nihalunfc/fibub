// #T1292 ANOVA calculator
export const path = '/science/anova-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/anova-calculator/`); await page.waitForTimeout(800);
  const tab = async () => (await page.textContent('.an .an-tab')).replace(/\s+/g, ' ');
  // ToothGrowth (R datasets): SS 205.35, 2426.43, 108.32, error 712.11 on 54 df; F 15.57, 92, 4.107
  const t0 = await tab();
  check(t0.includes('205.35') && t0.includes('2426.43') && t0.includes('108.319') && t0.includes('712.106') && t0.includes('15.57') && t0.includes('4.107'), 'anova-calculator: ToothGrowth two-way table matches R');
  check((await page.textContent('.an .an-assume')).includes('Levene') && (await page.textContent('.an .an-assume')).includes('Shapiro-Wilk'), 'anova-calculator: Levene and Shapiro-Wilk shown');
  check((await page.textContent('.an .an-ph-out')).includes('Simple effects') && (await page.textContent('.an .an-ph-out')).includes('11.9') , 'anova-calculator: Tukey main effects (CI 11.9) and simple effects shown');
  await page.selectOption('.an .an-ph', 'bonferroni');
  await page.waitForTimeout(500);
  check((await page.textContent('.an .an-ph-out')).includes('Bonferroni'), 'anova-calculator: post hoc method switches to Bonferroni');
  await page.selectOption('.an .an-fmt', 'long');
  await page.waitForTimeout(600);
  check((await tab()).includes('2426.43'), 'anova-calculator: long layout gives the same table');
  await page.selectOption('.an .an-ss', 'II');
  await page.waitForTimeout(500);
  check((await tab()).includes('205.35'), 'anova-calculator: Type II equals Type III for balanced data');
  await page.selectOption('.an .an-mode', 'rm');
  await page.waitForTimeout(600);
  const r = await tab();
  check(r.includes('576.34') && r.includes('23.74') && r.includes('0.6565') && r.includes('0.9115'), 'anova-calculator: repeated measures SS 576.34, F 23.74, GG 0.6565, HF 0.9115');
  check((await page.textContent('.an .an-assume')).includes('W = 0.3083'), 'anova-calculator: Mauchly W = 0.3083');
  await page.fill('.an .an-data', 'a\tb\n1\t2');
  await page.waitForTimeout(500);
  check((await page.textContent('.an .an-err')).includes('at least 3 subjects') && !(await page.textContent('.an')).includes('NaN'), 'anova-calculator: too few subjects gives a message');
  await page.selectOption('.an .an-mode', 'two');
  await page.fill('.an .an-data', 'x');
  await page.waitForTimeout(500);
  check((await page.textContent('.an .an-err')).length > 10, 'anova-calculator: junk data gives a message');
};
