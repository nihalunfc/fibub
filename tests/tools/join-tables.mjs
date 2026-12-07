// #T1342 Join tables
export const path = '/science/join-tables/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/join-tables/`); await page.waitForTimeout(500);
  const big = async () => (await page.textContent('.jt .jt-big')).trim();
  const type = async (t) => { await page.selectOption('.jt .jt-type', t); await page.waitForTimeout(100); };
  check((await big()).startsWith('6 rows, 5 columns (left 5 rows, right 5 rows)'), 'join-tables: example left join gives 6 rows');
  const rep = await page.textContent('.jt .jt-rep');
  check(rep.includes('2 left rows have no partner') && rep.includes('4; 5') && rep.includes('9') && rep.includes('Repeated keys in the right table: 3 (2 rows)'), 'join-tables: report names unmatched keys 4, 5, 9 and repeated key 3');
  await type('inner'); check((await big()).startsWith('4 rows'), 'join-tables: inner 4 rows');
  await type('right'); check((await big()).startsWith('5 rows'), 'join-tables: right 5 rows');
  await type('full'); check((await big()).startsWith('7 rows'), 'join-tables: full 7 rows');
  await type('anti'); check((await big()).startsWith('2 rows, 3 columns'), 'join-tables: anti 2 rows, left columns only');
  await type('semi'); check((await big()).startsWith('3 rows'), 'join-tables: semi 3 rows');
  await page.fill('.jt .jt-b', 'x,y\n1,2'); await page.fill('.jt .jt-a', 'id,v\n1,a'); await page.waitForTimeout(500);
  check(!(await page.textContent('.jt')).includes('NaN'), 'join-tables: tables with different column names do not break');
  await page.fill('.jt .jt-a', ''); await page.waitForTimeout(500);
  check(await page.isHidden('.jt .jt-res'), 'join-tables: empty left table hides the result');
};
