// #T1440 List converter
export const path = '/everyday/list-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/list-converter/`); await page.waitForTimeout(300);
  const out = async () => await page.inputValue('.lc .lc-out');
  await page.fill('.lc .lc-in', 'b\n a \n\nb\nit\'s');
  check((await out()) === "b, a, b, it's", 'list: column to comma list, blanks removed');
  await page.check('.lc .lc-dedupe');
  check((await out()) === "b, a, it's", 'list: remove repeats');
  await page.selectOption('.lc .lc-format', 'sql');
  check((await out()) === "IN ('b', 'a', 'it''s')", 'list: SQL IN with doubled quote');
  await page.selectOption('.lc .lc-format', 'json');
  check((await out()) === '["b","a","it\'s"]', 'list: JSON array');
  await page.fill('.lc .lc-in', "('x','y z')");
  await page.selectOption('.lc .lc-format', 'lines');
  check((await out()) === 'x\ny z', 'list: SQL list back to a column');
};
