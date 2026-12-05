// #T1088 JSON compare
export const path = '/everyday/json-compare/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/json-compare/`); await page.waitForTimeout(400);
  const say = async () => (await page.textContent('.jc .jc-say')).trim();
  check((await say()).startsWith('5 differences: 2 added, 1 removed, 2 changed'), 'json-compare: example gives 5 differences (2 added, 1 removed, 2 changed)');
  const rows = await page.locator('.jc .jc-tbl tbody tr').allTextContents();
  check(rows.some((r) => r.includes('$.tags[2]')) && rows.some((r) => r.includes('$.size.h') && r.includes('2.5') && r.includes('3')), 'json-compare: paths $.tags[2] and $.size.h listed');
  await page.uncheck('.jc [data-f="added"]');
  check((await page.locator('.jc .jc-tbl tbody tr').count()) === 3, 'json-compare: untick Added leaves 3 rows');
  check((await page.locator('.jc .jc-l .del').count()) >= 1 && (await page.locator('.jc .jc-r .add').count()) >= 1, 'json-compare: side by side marks lines');
  await page.fill('.jc .jc-a', '{"a":1,"b":2}'); await page.fill('.jc .jc-b', '{\n"b":2,\n"a":1}');
  check((await say()).startsWith('No differences'), 'json-compare: key order and spacing ignored');
  await page.fill('.jc .jc-b', '{"a":1,}');
  check((await say()).startsWith('B has a mistake at line 1'), 'json-compare: error names the box and line');
  await page.fill('.jc .jc-b', ''); check((await say()).includes('Paste a JSON document') && !(await page.textContent('.jc')).includes('NaN'), 'json-compare: blank is friendly');
};
