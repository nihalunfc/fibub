// #T2373 renovation-budget-planner
export const path = '/money/renovation-budget-planner/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.rbp .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.rbp ${s}`)).trim(), all = () => page.textContent('.rbp .ft-report');
  // 9800 + 3500 + 2100 + 4050 + 1200 = 20650; left 6800+3500+2100+1200 = 13600; 15% = 2040; total 22690; room 2310
  check((await t('.ft-big')) === '$2,310.00 to spare' && (await t('.ft-mean')).includes('$22,690.00'), 'renovation: 2,310 to spare');
  await page.fill('.rbp [data-k="budget"]', '20,000'); check((await t('.ft-big')) === '$2,690.00 over budget', 'renovation: over budget, comma read');
  const [c] = await Promise.all([page.waitForEvent('download'), page.click('.rbp .ft-csv')]); await c.saveAs(`${OUT}reno.csv`); check(readFileSync(`${OUT}reno.csv`, 'utf8').includes('Kitchen cabinets,9000,9800,3000,,9800,6800'), 'renovation: CSV');
  await page.click('.rbp .ft-blank'); check((await t('.ft-big')).startsWith('Add a job'), 'renovation: example clears');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-renovation-budget-v1'));
  check((await kept()) === null, 'renovation: nothing kept until the box is ticked');
  await page.check('.rbp .ft-keep'); check((await kept()) !== null, 'renovation: kept when ticked');
  await page.click('.rbp .ft-clear'); check((await kept()) === null, 'renovation: Clear removes it');
  check(!(await page.textContent('.rbp .ft-out')).includes('NaN'), 'renovation-budget-planner: no NaN');
};
