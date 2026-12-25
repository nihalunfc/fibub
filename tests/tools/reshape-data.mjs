// #T1341 Reshape data
export const path = '/science/reshape-data/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/reshape-data/`); await page.waitForTimeout(500);
  const big = async () => (await page.textContent('.rd .rd-big')).trim();
  const cells = async () => page.$$eval('.rd .rd-prev tbody tr', (rs) => rs.map((r) => [...r.children].map((c) => c.textContent)));
  check((await big()).startsWith('9 rows, 3 columns'), 'reshape-data: example melts to 9 rows, 3 columns');
  check(JSON.stringify((await cells())[0]) === '["A","mass_2022","12.1"]', 'reshape-data: first long row is A, mass_2022, 12.1');
  await page.check('.rd .rd-drop');
  check((await big()).startsWith('8 rows'), 'reshape-data: leaving out empty values gives 8 rows');
  await page.fill('.rd .rd-namesto', 'variable, year'); await page.fill('.rd .rd-sep', '_');
  check(JSON.stringify((await cells())[0]) === '["A","mass","2022","12.1"]', 'reshape-data: names split at underscore');
  await page.click('.rd .rd-mode [data-m=t]');
  check((await big()).startsWith('3 rows, 4 columns'), 'reshape-data: transpose of 4x4 cells gives 4x4 cells (header plus 3 rows)');
  await page.fill('.rd .rd-in', 'id,k,v\na,x,1\na,y,2\nb,x,3\nb,y,4\nb,y,6'); await page.click('.rd .rd-mode [data-m=wide]'); await page.waitForTimeout(500);
  check(JSON.stringify(await cells()) === '[["a","1","2"],["b","3","5"]]' && (await page.textContent('.rd .rd-warn')).includes('1 cell had more than one row'), 'reshape-data: long to wide averages the duplicate to 5 and warns');
  await page.fill('.rd .rd-in', 'only one row'); await page.waitForTimeout(500);
  check((await page.textContent('.rd .rd-err')).includes('at least one row of data') && !(await page.textContent('.rd')).includes('NaN'), 'reshape-data: one-row input gives a friendly message');
  await page.fill('.rd .rd-in', 'id,k,v\na,x,1'); await page.waitForTimeout(400);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rd .dh-csv')]);
  check(d.suggestedFilename() === 'reshaped.csv', 'reshape-data: CSV download');
};
