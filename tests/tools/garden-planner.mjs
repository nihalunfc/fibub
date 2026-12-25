// #T1222 Garden planner
export const path = '/everyday/garden-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/garden-planner/`); await page.waitForTimeout(400);
  const rows = async () => (await page.locator('.gp .gp-plants tbody tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' '));
  let r = await rows();
  check(r.length === 4 && r.some((x) => x.startsWith('Tomato 8 sq ft 8 ')) && r.some((x) => x.startsWith('Lettuce 8 sq ft 32 ')) && r.some((x) => x.startsWith('Carrot 8 sq ft 128 ')) && r.some((x) => x.startsWith('Bush beans 8 sq ft 72 ')), 'garden-planner: 4x8 bed, square-foot: 8 / 32 / 128 / 72 plants');
  check((await page.textContent('.gp .gp-sum')).includes('32 sq ft · 240 plants'), 'garden-planner: 240 plants in 32 sq ft');
  const cal = (await page.locator('.gp .gp-cal tbody tr').allTextContents()).join('|').replace(/\s+/g, ' ');
  check(cal.includes('9 AprLettuce: sow outdoors') && cal.includes('26 MarTomato: start seeds indoors') && cal.includes('7 MayTomato: plant out') && cal.includes('21 JulTomato: first harvest'), 'garden-planner: calendar dates from 30 Apr last frost');
  await page.selectOption('.gp [data-k="method"]', 'row');
  r = await rows();
  check(r.some((x) => x.startsWith('Tomato 8 sq ft 1 ')) && r.some((x) => x.startsWith('Lettuce 8 sq ft 12 ')) && r.some((x) => x.startsWith('Carrot 8 sq ft 32 ')) && r.some((x) => x.startsWith('Bush beans 8 sq ft 12 ')), 'garden-planner: row method 1 / 12 / 32 / 12');
  await page.fill('.gp [data-k="first"]', '2027-07-01');
  check((await page.textContent('.gp .gp-warn')).includes('Tomato may not be ready'), 'garden-planner: early first frost warns about tomato');
  await page.fill('.gp [data-k="len"]', '-3');
  const t = await page.textContent('.gp .gp-sum');
  check(t.includes('more than 0') && !(await page.textContent('.gp')).includes('NaN'), 'garden-planner: negative length gives a message, no NaN');
  await page.fill('.gp [data-k="len"]', '8');
  await page.click('.gp .gp-chips button:has-text("Pepper")');
  check((await page.locator('.gp .gp-plants tbody tr').count()) === 5, 'garden-planner: adding pepper adds a row');
  await page.click('.gp .gp-chips button:has-text("Pepper")'); await page.click('.gp .gp-chips button:has-text("Tomato")');
  check(!(await page.textContent('.gp .gp-say')).includes('reduce some areas'), 'garden-planner: 3 crops shared evenly in 32 sq ft (10.7 each) is not "too much"');
  await page.click('.gp .gp-chips button:has-text("Tomato")'); await page.click('.gp .gp-chips button:has-text("Pepper")');
  await page.click('.gp [data-k="remember"]'); await page.click('.gp .gp-clear');
  check(await page.evaluate(() => localStorage.getItem('fibub-garden-planner-v1') === null) && !(await page.isChecked('.gp [data-k="remember"]')), 'garden-planner: Clear removes the kept plan and unticks the box');
};
