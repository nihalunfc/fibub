// #T1537 Elo calculator
export const path = '/everyday/elo-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/elo-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.el ${s}`)).replace(/\s+/g, ' ').trim();
  check((await t('.el-res')).includes('1502.4') && (await t('.el-res')).includes('+2.39') === false && (await t('.el-res')).includes('+2.4'), 'elo-calculator: 3 games at K=20 -> 1502.4 (+2.4)');
  const rows = await page.locator('.el .el-tbl tbody tr').allTextContents();
  check(rows[0].includes('24.0%') && rows[0].includes('+15.19') && rows[1].includes('0.00') && rows[2].includes('−12.80'), 'elo-calculator: expected 24.0%, +15.19, draw 0, loss -12.80');
  check((await t('.el-say')).includes('Scored 1.5 of 3; expected 1.38'), 'elo-calculator: score 1.5 of 3, expected 1.38');
  await page.selectOption('.el [data-k="mode"]', 'seq');
  check((await t('.el-res')).includes('1501.6'), 'elo-calculator: one after another -> 1501.6');
  await page.selectOption('.el [data-k="mode"]', 'fixed');
  await page.selectOption('.el [data-k="ksel"]', '32');
  await page.click('.el .el-g button'); await page.click('.el .el-g button'); // leave the 1400 loss
  await page.locator('.el .el-g select').first().selectOption('L');
  check((await t('.el-res')).includes('1479.5'), 'elo-calculator: K=32 loss to 1400 -> -20.5 vs expected');
  await page.fill('.el .el-g input', '1700'); await page.locator('.el .el-g select').first().selectOption('W');
  check((await t('.el-res')).includes('1524.3'), 'elo-calculator: K=32 win vs 1700 from 1500 -> 1524.3');
  await page.fill('.el [data-k="r"]', '1000'); await page.fill('.el .el-g input', '2000'); await page.check('.el [data-k="cap"]');
  check((await t('.el-tbl')).includes('9.1%'), 'elo-calculator: 1000 vs 2000 with cap -> expected 9.1% (gap 400)');
  await page.fill('.el [data-k="r"]', '2700');
  check((await t('.el-tbl')).includes('98.3%'), 'elo-calculator: 2700 vs 2000 with cap -> full gap used (FIDE: no cap at 2650+), 98.3%');
  await page.fill('.el [data-k="r"]', '');
  check((await t('.el-say')).includes('Type your rating') && !(await page.textContent('.el')).includes('NaN'), 'elo-calculator: blank rating gives a message, no NaN');
};
