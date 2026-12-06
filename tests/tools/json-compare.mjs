// #T1088 JSON compare
import { parseJson, diffJson, sortKeys } from '../../src/lib/dev/json.ts';
export const path = '/everyday/json-compare/';
export default async ({ page, check, BASE }) => {
  // Browser-free: keys that share a name with built-in object properties are compared as plain keys.
  const d1 = diffJson(parseJson('{"constructor":1}'), parseJson('{}')), d2 = diffJson(parseJson('{}'), parseJson('{"toString":1}'));
  check(d1.length === 1 && d1[0].kind === 'removed' && d2.length === 1 && d2[0].kind === 'added' && JSON.stringify(sortKeys(parseJson('{"b":1,"__proto__":2}'))) === '{"__proto__":2,"b":1}', 'json-compare: "constructor", "toString" and "__proto__" keys are found as removed/added/kept, not taken from the prototype');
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
