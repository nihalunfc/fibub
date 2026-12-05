// #T1132 Markdown table maker
export const path = '/everyday/markdown-table-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/markdown-table-maker/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.mm .out'));
  let o = await out();
  check(o.length === 184 && o.split('\n').length === 5 && o.split('\n')[1] === '| :------------- | :-----: | ----: |', 'markdown-table-maker: example is 5 lines, 184 characters, aligned');
  await page.click('.mm .f[data-f="html"]'); o = await out();
  check(o.includes('<th style="text-align:center">Runs in</th>') && o.includes('<td style="text-align:right">Free</td>'), 'markdown-table-maker: HTML has aligned cells');
  await page.click('.mm .f[data-f="tex"]'); o = await out();
  check(o.startsWith('\\begin{tabular}{l c r}') && o.includes('PDF merge & Browser & Free \\\\'), 'markdown-table-maker: LaTeX tabular l c r');
  await page.click('.mm .f[data-f="md"]');
  await page.fill('.mm .grid tr:nth-child(3) td:nth-child(2) input', 'a|b');
  check((await out()).includes('a\\|b'), 'markdown-table-maker: pipe in a cell is escaped');
  await page.click('.mm .addr'); await page.click('.mm .addc');
  check((await page.textContent('.mm .say')).includes('5 rows by 4 columns'), 'markdown-table-maker: add row and column gives 5 by 4');
  await page.click('.mm .grid tr:nth-child(1) td:nth-child(5) .x');
  check((await page.textContent('.mm .say')).includes('5 rows by 3 columns'), 'markdown-table-maker: remove a column');
  await page.evaluate(() => (document.querySelector('.mm details').open = true)); await page.fill('.mm .imp', 'a\tb\n1\t2\n3\t4'); await page.click('.mm .load');
  o = await out();
  check(o.split('\n').length === 4 && o.includes('| a   | b   |') , 'markdown-table-maker: pasted Excel cells load as a 3 by 2 table');
  await page.fill('.mm .imp', '| Name | Qty |\n| :--- | ---: |\n| Apple | 3 |'); await page.click('.mm .load');
  o = await out();
  check(o.includes('| Name  | Qty |') && o.includes('| :---- | --: |') && o.includes('| Apple |   3 |'), 'markdown-table-maker: Markdown table parsed back and realigned');
  await page.click('.mm .clr');
  check((await page.textContent('.mm .say')).includes('empty') && !(await page.textContent('.mm')).includes('NaN'), 'markdown-table-maker: clear gives a friendly message');
};
