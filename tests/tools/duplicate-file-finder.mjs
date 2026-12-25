// #T1577 Duplicate file finder
export const path = '/documents/duplicate-file-finder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/duplicate-file-finder/`); await page.waitForTimeout(300);
  await page.setInputFiles('.df .df-files', [
    { name: 'one.txt', mimeType: 'text/plain', buffer: Buffer.from('same content here') },
    { name: 'two.txt', mimeType: 'text/plain', buffer: Buffer.from('same content here') },
    { name: 'three.txt', mimeType: 'text/plain', buffer: Buffer.from('other content here') },
  ]);
  await page.waitForTimeout(800);
  const g = await page.innerText('.df .df-groups');
  check(g.includes('Group 1') && g.includes('one.txt') && g.includes('two.txt') && !g.includes('three.txt'), 'dupes: one.txt and two.txt grouped, three.txt left out');
  check((await page.innerText('.df .df-wasted')).includes('1 group'), 'dupes: wasted line mentions 1 group');
  check(!(await page.isDisabled('.df .df-csv')), 'dupes: CSV button enabled');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.df .df-csv')]);
  check(dl.suggestedFilename() === 'duplicate-files.csv', 'dupes: CSV downloads');
};
