// #T1087 JSON formatter
export const path = '/everyday/json-formatter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/json-formatter/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.jf .jf-out'));
  const say = async () => (await page.textContent('.jf .jf-say'));
  let o = await out();
  check(o.split('\n').length === 13 && o.length === 139 && (await say()).includes('Valid JSON'), 'json-formatter: example pretty-prints to 13 lines, 139 characters');
  await page.click('.jf [data-m="min"]');
  check((await out()).length === 90, 'json-formatter: minified is 90 characters');
  await page.click('.jf [data-m="pretty"]');
  await page.selectOption('.jf .jf-ind', '4'); await page.check('.jf .jf-sort');
  o = await out();
  check(o.includes('    "live": true') && o.indexOf('"live"') < o.indexOf('"name"') && o.indexOf('"name"') < o.indexOf('"size"'), 'json-formatter: 4-space indent and keys sorted');
  check((await page.locator('.jf .jf-tree details').count()) >= 3, 'json-formatter: tree has folds');
  await page.fill('.jf .jf-in', '{\n  "a": 1,\n  "b": [1, 2,],\n  "c": 3\n}');
  check((await say()).includes('line 3, column 14') && (await say()).includes('trailing comma'), 'json-formatter: trailing comma reported at line 3, column 14');
  await page.fill('.jf .jf-in', "{'a': 1}");
  check((await say()).includes('line 1, column 2'), 'json-formatter: single quotes flagged at column 2');
  await page.fill('.jf .jf-in', 'say "hi"\nok'); await page.click('.jf [data-m="esc"]');
  check((await out()) === '"say \\"hi\\"\\nok"', 'json-formatter: escape as string');
  await page.fill('.jf .jf-in', '"say \\"hi\\"\\nok"'); await page.click('.jf [data-m="unesc"]');
  check((await out()) === 'say "hi"\nok', 'json-formatter: unescape string');
  await page.fill('.jf .jf-in', ''); check((await say()).includes('Paste or type') && !(await page.textContent('.jf')).includes('NaN'), 'json-formatter: blank gives a friendly message');
};
