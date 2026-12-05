// #T1125 SQL formatter
export const path = '/everyday/sql-formatter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sql-formatter/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.sf .out'));
  const say = async () => (await page.textContent('.sf .say'));
  let o = await out();
  check(o.split('\n').length === 20 && o.startsWith('SELECT\n  u.id,\n  u.name,') && o.includes("  AND u.country IN ('CA', 'IN', 'GB')") && o.endsWith('LIMIT 10;'), 'sql-formatter: example formats to 20 lines');
  await page.click('.sf [data-m="min"]');
  check((await out()).length === 267 && (await say()).includes('283 bytes became 267'), 'sql-formatter: minified is 267 bytes (from 283)');
  await page.click('.sf [data-m="fmt"]');
  await page.selectOption('.sf .kw', 'lower'); await page.selectOption('.sf .cm', 'before'); await page.selectOption('.sf .ind', '4');
  o = await out();
  check(o.startsWith('select\n    u.id\n    , u.name\n') && o.includes('\nfrom users u'), 'sql-formatter: lower case, commas first, 4-space indent');
  await page.selectOption('.sf .kw', 'upper'); await page.selectOption('.sf .cm', 'after'); await page.selectOption('.sf .ind', '2');
  await page.fill('.sf .in', "select 'a,b -- not a comment' as s, x between 1 and 5 and y = 2 from t where z = 1 -- note\n; delete from t where id = 3");
  o = await out();
  check(o.includes("'a,b -- not a comment' AS s") && o.includes('x BETWEEN 1 AND 5') , 'sql-formatter: strings kept, BETWEEN keeps its AND');
  check(o.includes('-- note') && o.includes('\n\nDELETE FROM t'), 'sql-formatter: comment kept, two statements split by a blank line');
  await page.fill('.sf .in', ''); check((await say()).includes('Paste or type') && !(await page.textContent('.sf')).includes('NaN'), 'sql-formatter: blank gives a friendly message');
};
