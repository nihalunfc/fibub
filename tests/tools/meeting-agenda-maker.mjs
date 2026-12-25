// #T1613 Meeting agenda maker
export const path = '/documents/meeting-agenda-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/meeting-agenda-maker/`); await page.waitForTimeout(300);
  const verdict = async () => (await page.textContent('.ag .ag-verdict')).trim();
  await page.fill('.ag [data-k="start"]', '09:30'); await page.fill('.ag [data-k="length"]', '60');
  await page.locator('.ag [data-f="mins"]').nth(0).fill('5');
  await page.locator('.ag [data-f="topic"]').nth(1).fill('Budget'); await page.locator('.ag [data-f="mins"]').nth(1).fill('25');
  await page.click('.ag .ag-add'); await page.locator('.ag [data-f="topic"]').nth(2).fill('Hiring'); await page.locator('.ag [data-f="mins"]').nth(2).fill('20');
  await page.click('.ag .ag-add'); await page.locator('.ag [data-f="topic"]').nth(3).fill('AOB'); await page.locator('.ag [data-f="mins"]').nth(3).fill('15');
  check((await verdict()).startsWith('Total 1 h 5 min, ends 10:35') && (await verdict()).includes('5 min over a 1 h meeting'), 'meeting-agenda-maker: 65 min in a 60 min meeting is 5 over, ends 10:35');
  const doc = await page.textContent('.ag .ag-doc');
  check(doc.includes('09:35-10:00') && doc.includes('10:00-10:20') && doc.includes('10:20-10:35'), 'meeting-agenda-maker: running clock 09:35-10:00, 10:00-10:20, 10:20-10:35');
  await page.fill('.ag [data-k="length"]', '90');
  check((await verdict()).includes('25 min spare in a 1 h 30 min meeting'), 'meeting-agenda-maker: 90 min meeting has 25 min spare');
  await page.locator('.ag [data-up="3"]').click();
  check((await page.locator('.ag [data-f="topic"]').nth(2).inputValue()) === 'AOB', 'meeting-agenda-maker: Move up swaps items');
  await page.fill('.ag [data-k="start"]', '');
  check((await page.textContent('.ag .ag-doc')).includes('<') === false && !(await page.textContent('.ag')).includes('NaN') && !(await page.textContent('.ag .ag-doc')).includes('09:'), 'meeting-agenda-maker: blank start time shows dashes, no NaN');
  await page.fill('.ag [data-k="length"]', '-5');
  check((await page.textContent('.ag .ag-say')).includes('negative'), 'meeting-agenda-maker: negative length gives a message');
};
