// #T2383 volunteer-hours-log
export const path = '/everyday/volunteer-hours-log/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.vhl .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.vhl ${s}`)).trim(), all = () => page.textContent('.vhl .ft-report');
  check((await t('.ft-big')) === '5.5 of 40 hours (14%)', 'volunteer: 3.5 + 2 hours');
  await page.fill('.vhl [data-r="end"] >> nth=0', '08:00'); check((await t('.ft-big')).startsWith('25 of'), 'volunteer: past midnight');
  await page.fill('.vhl [data-k="goal"]', '20'); check((await t('.ft-mean')).startsWith('Goal reached'), 'volunteer: goal reached');
  await page.fill('.vhl [data-k="goal"]', '100'); await page.fill('.vhl [data-k="due"]', '2020-01-01'); check((await t('.ft-mean')).includes('has passed'), 'volunteer: past date');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-volunteer-hours-v1'));
  check((await kept()) === null, 'volunteer: nothing kept until the box is ticked');
  await page.check('.vhl .ft-keep'); check((await kept()) !== null, 'volunteer: kept when ticked');
  await page.click('.vhl .ft-clear'); check((await kept()) === null, 'volunteer: Clear removes it');
  check(!(await page.textContent('.vhl .ft-out')).includes('NaN'), 'volunteer-hours-log: no NaN');
};
