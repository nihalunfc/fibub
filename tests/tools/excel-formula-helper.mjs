// #T1097 Excel formula helper
export const path = '/everyday/excel-formula-helper/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/excel-formula-helper/`); await page.waitForTimeout(400);
  const X = () => page.textContent('.xf .xf-excel');
  check((await X()) === '=VLOOKUP(A2,$F$2:$H$100,3,FALSE)', 'excel-formula-helper: default VLOOKUP');
  await page.fill('.xf [data-k="col"]', '0');
  check((await page.textContent('.xf .xf-problems')).includes('1 or more'), 'excel-formula-helper: column 0 gives a message');
  await page.click('.xf-fn[data-id="xlookup"]');
  check((await X()) === '=XLOOKUP(A2,$F$2:$F$100,$H$2:$H$100,"Not found")' && (await page.textContent('.xf .xf-old')) === '=IFERROR(INDEX($H$2:$H$100,MATCH(A2,$F$2:$F$100,0)),"Not found")', 'excel-formula-helper: XLOOKUP and older INDEX/MATCH version');
  await page.click('.xf-fn[data-id="sumifs"]');
  check((await X()) === '=SUMIFS($D$2:$D$500,$B$2:$B$500,"North",$C$2:$C$500,">=100")', 'excel-formula-helper: SUMIFS with two conditions');
  await page.fill('.xf [data-k="c2"]', '>=F1');
  check((await X()).endsWith('">="&F1)') && (await page.locator('.xf .xf-args tbody tr').count()) === 6, 'excel-formula-helper: criterion with cell reference, 6 explained parts');
  await page.selectOption('.xf .xf-sepsel', ';');
  check((await X()).startsWith('=SUMIFS($D$2:$D$500;$B$2:$B$500;"North"'), 'excel-formula-helper: semicolon separator');
  await page.click('.xf-fn[data-id="ifs"]');
  check((await X()) === '=IFS(B2>=80;"A";B2>=60;"B";TRUE;"C")' && (await page.textContent('.xf .xf-old')) === '=IF(B2>=80;"A";IF(B2>=60;"B";"C"))', 'excel-formula-helper: IFS and nested IF');
  await page.click('.xf-fn[data-id="if"]'); await page.fill('.xf [data-k="cell"]', '');
  check((await page.textContent('.xf .xf-problems')).includes('Fill in') && !(await page.textContent('.xf')).includes('NaN'), 'excel-formula-helper: blank cell gives a message, no NaN');
};
