// #T1996 Printing cost calculator
export const path = '/documents/printing-cost-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/printing-cost-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pcc ${s}`)).trim();
  // A: black 30/1500 = 0.02, colour 60/700 = 0.0857; year = 1000*0.02 + 200*0.0857 + 1200*0.01 = 49.14; 3 years + 90 = 237.43
  check((await t('[data-r="a"]')).includes('Black 0.02 a page') && (await t('[data-r="a"]')).includes('49.14 a year') && (await t('[data-r="a"]')).includes('237.43'), 'printing-cost-calculator: printer A 0.02 black, 49.14 a year, 237.43 over 3 years');
  check((await t('[data-r="b"]')).includes('18.33 a year') && (await t('[data-r="b"]')).includes('305.00'), 'printing-cost-calculator: printer B 18.33 a year, 305.00 over 3 years');
  check((await t('.pcc-verdict')).startsWith('Printer A is cheaper over 3 years, by 67.57'), 'printing-cost-calculator: A cheaper by 67.57 over 3 years');
  check((await t('.pcc-work')).includes('about 5.2 years'), 'printing-cost-calculator: B pays back in 5.2 years');
  // 10% coverage halves pages per cartridge: black 0.04
  await page.fill('.pcc [data-k="bc"]', '10');
  check((await t('[data-r="a"]')).includes('Black 0.04 a page'), 'printing-cost-calculator: 10% coverage doubles black cost per page');
  await page.fill('.pcc [data-k="years"]', '10');
  check((await t('.pcc-verdict')).startsWith('Printer B is cheaper over 10 years'), 'printing-cost-calculator: over 10 years B is cheaper');
  await page.fill('.pcc [data-p="a"][data-k="blackYield"]', '0');
  check((await t('.pcc-verdict')).includes('Fill in every') && !(await page.textContent('.pcc')).includes('NaN'), 'printing-cost-calculator: zero yield gives a message');
};
