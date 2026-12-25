// #T1535 Cricket calculator
export const path = '/everyday/cricket-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/cricket-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cc ${s}`)).replace(/\s+/g, ' ').trim();
  check((await t('.cc-r1')).includes('8.36') && (await t('.cc-r1')).includes('139.29') && (await t('.cc-say1')).includes('112 balls'), 'cricket-calculator: 156 runs from 18.4 overs = 112 balls, RR 8.36, SR 139.29');
  check((await t('.cc-r1')).includes('39.00') && (await t('.cc-r1')).includes('28.00'), 'cricket-calculator: 4 wickets -> average 39, 28 balls per wicket');
  check((await t('.cc-r2')).includes('8.07') && (await t('.cc-say2')).includes('78 more from 58 balls'), 'cricket-calculator: chase needs 78 from 58 balls, RRR 8.07');
  check((await t('.cc-r3')).includes('+0.698') && (await t('.cc-work')).includes('447 runs from 59.3 overs'), 'cricket-calculator: NRR +0.698, all out counted as full quota');
  await page.fill('.cc [data-k="overs"]', '12.6');
  check((await t('.cc-say1')).includes('balls, 0 to 5'), 'cricket-calculator: 12.6 overs rejected');
  await page.fill('.cc [data-k="overs"]', '12.3');
  check((await t('.cc-say1')).includes('75 balls'), 'cricket-calculator: 12.3 overs = 75 balls');
  await page.fill('.cc [data-k="overs"]', '0');
  check((await t('.cc-say1')).includes('more than 0') && !(await page.textContent('.cc')).includes('NaN'), 'cricket-calculator: 0 overs gives a message, no NaN');
  await page.fill('.cc [data-k="ob"]', '20');
  check((await t('.cc-say2')).includes('whole innings'), 'cricket-calculator: innings over, no required rate');
  await page.click('.cc .cc-add');
  check((await t('.cc-say3')).includes('Match 4'), 'cricket-calculator: blank new match row gives a message');
};
