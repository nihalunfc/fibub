// #T1461 Notepad
export const path = '/documents/online-notepad/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/online-notepad/`); await page.waitForTimeout(300);
  await page.fill('.np .np-text', 'Hello big world\nsecond line');
  const stats = await page.innerText('.np .np-stats');
  check(stats.includes('5 words') && stats.includes('27 characters') && stats.includes('2 lines'), 'notepad: counts for the worked example');
  check((await page.innerText('.np .np-list')).includes('Hello big world'), 'notepad: title in list');
  await page.fill('.np .np-q', 'big');
  check((await page.innerText('.np .np-fcount')).includes('Match 1 of 1'), 'notepad: find works');
  await page.click('.np .np-new');
  check((await page.inputValue('.np .np-text')) === '' && (await page.locator('.np .np-list li').count()) === 2, 'notepad: new note');
  check(!(await page.isChecked('.np .np-keepbox')), 'notepad: keep box off by default');
  const saved = await page.evaluate(() => localStorage.getItem('fibub-notepad-v1'));
  check(saved === null, 'notepad: nothing stored until ticked');
};
