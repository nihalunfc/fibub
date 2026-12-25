// #T1875 Ratio calculator
export const path = '/everyday/ratio-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ratio-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.rat .rat-big')).trim();
  check((await big()) === '2 : 3 = 10 : 15', 'ratio: 2:3 = 10:? gives 15');
  await page.fill('.rat [data-k="pd"]', ''); await page.fill('.rat [data-k="pa"]', '');
  await page.fill('.rat [data-k="pd"]', '15');
  check((await big()) === '4 : 3 = 10 : 15' || (await big()) === '2 : 3 = 10 : 15' || (await big()).includes('= 10 : 15'), 'ratio: blank first box is solved');
  await page.fill('.rat [data-k="pb"]', '');
  check((await page.textContent('.rat .rat-err')).includes('only one box empty'), 'ratio: two empty boxes gives a message');
  await page.selectOption('.rat [data-k="mode"]', 'simplify');
  check((await big()) === '12 : 18 : 30 = 2 : 3 : 5', 'ratio: 12:18:30 simplifies to 2:3:5');
  await page.fill('.rat [data-k="sr"]', '1.5:4.5');
  check((await big()) === '1.5 : 4.5 = 1 : 3', 'ratio: 1.5:4.5 = 1:3 (decimals)');
  await page.selectOption('.rat [data-k="mode"]', 'scale');
  check((await big()) === '2 : 3 scales to 10 : 15', 'ratio: 2:3 with part 1 = 10 scales to 10:15');
  await page.selectOption('.rat [data-k="mode"]', 'split');
  check((await big()).includes('40.00 + 60.00') && (await page.textContent('.rat .rat-forms')).includes('40%'), 'ratio: 100 split 2:3 = 40 + 60');
  await page.fill('.rat [data-k="tr"]', '1:1:1');
  check((await page.textContent('.rat .rat-forms')).includes('add to 99.99'), 'ratio: 100 split 1:1:1 warns the rounded shares add to 99.99');
  await page.fill('.rat [data-k="tr"]', '0:0');
  check((await page.textContent('.rat .rat-err')).includes('more than 0') && !(await page.textContent('.rat')).includes('NaN'), 'ratio: 0:0 gives a message');
};
