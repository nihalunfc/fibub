// #T1094 Mock data maker
export const path = '/everyday/mock-data-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/mock-data-maker/`); await page.waitForTimeout(400);
  await page.evaluate(() => (document.querySelector('.md .md-raw').open = true));
  const out = async () => await page.textContent('.md .md-out');
  const say = async () => (await page.textContent('.md .md-say')).trim();
  await page.fill('.md .md-rows', '5');
  let o = await out();
  const lines = o.split('\n');
  check(lines[0] === 'id,full_name,email,city,date,quantity' && lines.length === 6 && lines[1] === '1,Yuki Nair,yuki_nair28@example.com,New York,2026-05-13,42', 'mock-data-maker: seed fibub gives the same first row, 5 rows + header');
  await page.fill('.md .md-rows', '5'); check((await out()) === o, 'mock-data-maker: same settings repeat exactly');
  check(lines.slice(1).every((l) => { const c = l.split(','); return c[2].endsWith('@example.com') && c[4] >= '2026-01-01' && c[4] <= '2026-12-31' && +c[5] >= 1 && +c[5] <= 100; }), 'mock-data-maker: emails example.com, dates and numbers in range');
  await page.fill('.md .md-seed', 'x'); check((await out()) !== o, 'mock-data-maker: another seed gives other data');
  await page.fill('.md .md-seed', 'fibub'); await page.selectOption('.md .md-fmt', 'json');
  const j = JSON.parse(await out()); check(Array.isArray(j) && j.length === 5 && j[0].id === 1 && typeof j[0].quantity === 'number', 'mock-data-maker: JSON output');
  await page.selectOption('.md .md-fmt', 'sql'); check((await out()).startsWith('INSERT INTO people ("id", "full_name"'), 'mock-data-maker: SQL INSERT lines');
  await page.fill('.md .md-rows', '10001'); check((await say()).includes('Up to 10,000'), 'mock-data-maker: 10,001 rows refused with a message');
  await page.fill('.md .md-rows', '0'); check((await say()).includes('1 or more'), 'mock-data-maker: 0 rows gives a message');
  await page.fill('.md .md-rows', '3'); await page.fill('.md .md-min', '50'); await page.fill('.md .md-max', '10'); check((await say()).includes('not more than'), 'mock-data-maker: min above max gives a message');
  check(!(await page.textContent('.md')).includes('NaN'), 'mock-data-maker: no NaN');
};
