// #T1163 Sign-up sheet maker
export const path = '/documents/sign-up-sheet-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/sign-up-sheet-maker/`); await page.waitForTimeout(400);
  const rows = () => page.locator('.ssm .ssm-tbl tbody tr').count();
  check((await rows()) === 10 && (await page.textContent('.ssm .ssm-tbl tbody tr')).startsWith('09:00 to 09:15'), 'sign-up-sheet-maker: 09:00-11:00 by 15 min + 2 extra = 10 rows');
  check((await page.locator('.ssm .ssm-tbl th').allTextContents()).join('|') === 'Time|Name|Phone', 'sign-up-sheet-maker: columns Time, Name, Phone');
  await page.fill('.ssm [data-k="spots"]', '3'); await page.fill('.ssm [data-k="len"]', '30');
  check((await rows()) === 14, 'sign-up-sheet-maker: 4 slots x 3 spots + 2 = 14 rows');
  await page.check('.ssm [data-col="Email"]');
  check((await page.locator('.ssm .ssm-tbl th').count()) === 4, 'sign-up-sheet-maker: Email column added');
  await page.selectOption('.ssm [data-k="mode"]', 'items'); await page.fill('.ssm [data-k="spots"]', '1');
  check((await rows()) === 6 && (await page.textContent('.ssm .ssm-tbl th')) === 'Item', 'sign-up-sheet-maker: 4 items + 2 extra rows, first column Item');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ssm .ssm-pdf')]);
  check(dl.suggestedFilename() === 'sign-up-sheet.pdf', 'sign-up-sheet-maker: PDF downloads');
  await page.selectOption('.ssm [data-k="mode"]', 'slots'); await page.fill('.ssm [data-k="end"]', '08:00');
  check((await page.textContent('.ssm .ssm-msg')).includes('after the start') && !(await page.textContent('.ssm')).includes('NaN'), 'sign-up-sheet-maker: end before start gives a message');
};
