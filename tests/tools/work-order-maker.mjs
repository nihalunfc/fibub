// #T1870 Work order maker
export const path = '/documents/work-order-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/work-order-maker/`); await page.waitForTimeout(300);
  const total = async () => (await page.textContent('.wo .wo-total')).trim();
  check((await page.textContent('.wo .wo-say')).includes('Add tasks') && (await total()) === 'Estimated total 0', 'work-order-maker: blank order gives a message, total 0');
  await page.fill('.wo [data-k="tasks"]', 'Replace the tap\nCheck pipes');
  check((await page.textContent('.wo .wo-doc')).includes('1. Replace the tap') && (await page.textContent('.wo .wo-doc')).includes('2. Check pipes'), 'work-order-maker: tasks appear as a numbered checklist');
  await page.fill('.wo [data-list="parts"] [data-f="desc"]', 'Tap'); await page.fill('.wo [data-list="parts"] [data-f="qty"]', '2'); await page.fill('.wo [data-list="parts"] [data-f="rate"]', '24.50');
  check((await total()) === 'Estimated total $49.00', 'work-order-maker: 2 x 24.50 = $49.00');
  await page.fill('.wo [data-list="labour"] [data-f="hours"]', '2.5'); await page.fill('.wo [data-list="labour"] [data-f="rate"]', '60');
  check((await total()) === 'Estimated total $199.00', 'work-order-maker: parts 49 + 2.5 h x 60 = $199.00');
  await page.fill('.wo [data-k="taxRate"]', '10');
  check((await total()) === 'Estimated total $218.90', 'work-order-maker: 10% tax on parts and labour = $218.90');
  await page.selectOption('.wo [data-k="taxOn"]', 'parts');
  check((await total()) === 'Estimated total $203.90', 'work-order-maker: 10% tax on parts only = 4.90 -> $203.90');
  await page.fill('.wo [data-k="number"]', 'WO-0099'); await page.click('.wo .wo-next');
  check((await page.inputValue('.wo [data-k="number"]')) === 'WO-0100', 'work-order-maker: next number keeps zeros');
  await page.fill('.wo [data-list="labour"] [data-f="hours"]', '-2');
  check((await page.textContent('.wo .wo-say')).includes('negative') && !(await page.textContent('.wo')).includes('NaN'), 'work-order-maker: negative hours gives a message, no NaN');
};
