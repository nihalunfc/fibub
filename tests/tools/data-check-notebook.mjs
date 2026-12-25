// #T1274 Data check notebook
export const path = '/science/data-check-notebook/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/data-check-notebook/`); await page.waitForTimeout(500);
  const log = async () => (await page.textContent('.dcn-log'));
  let t = await log();
  check(t.includes('Kept 6 of 8 rows') && t.includes('Added column net') && t.includes('3 groups'), 'data-check-notebook: example steps run: 6 of 8 rows, net column, 3 groups');
  check(t.includes('Mumbai') && t.includes('194') && t.includes('161.5') && t.includes('122.5'), 'data-check-notebook: group means 194, 161.5, 122.5');
  // add a sort step
  await page.selectOption('.dcn-type', 'sort');
  await page.selectOption('.dcn-fields [data-k="column"]', 'mean_net');
  await page.selectOption('.dcn-fields [data-k="dir"]', 'asc');
  await page.click('.dcn-add');
  t = await log();
  check(t.includes('Step 4: Sort by mean_net') && (await page.locator('.dcn-log li').nth(3).locator('td').first().textContent()) === 'Toronto', 'data-check-notebook: sort ascending puts Toronto first');
  // a bad formula is refused with a message
  await page.selectOption('.dcn-type', 'newcol');
  await page.fill('.dcn-fields [data-k="name"]', 'oops'); await page.fill('.dcn-fields [data-k="formula"]', 'nothere * 2');
  await page.click('.dcn-add');
  check((await page.textContent('.dcn-err')).includes('not a column') && (await page.locator('.dcn-log li').count()) === 4, 'data-check-notebook: unknown column in formula is refused');
  // plot step draws a canvas
  await page.selectOption('.dcn-type', 'plot');
  await page.selectOption('.dcn-fields [data-k="kind"]', 'bar');
  await page.selectOption('.dcn-fields [data-k="x"]', 'city'); await page.selectOption('.dcn-fields [data-k="y"]', 'mean_net');
  await page.click('.dcn-add');
  check((await page.locator('.dcn-log canvas').count()) === 1, 'data-check-notebook: bar plot step shows a chart');
  // markdown download
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.dcn-md')]);
  const md = await (await import('node:fs')).promises.readFile(await dl.path(), 'utf8');
  check(md.includes('### Step 1: Keep rows where sales is more than 100') && /`[0-9a-f]{64}`/.test(md) && md.includes('| Mumbai | 194 |'), 'data-check-notebook: Markdown log has steps, SHA-256 fingerprint and results');
  // empty data
  await page.fill('.dcn-in', '');
  check(!(await page.textContent('.dcn-log')).includes('NaN') && (await page.textContent('.dcn-info')).includes('Paste a table'), 'data-check-notebook: empty data gives a message');
};
