// #T1463 Emoji picker
export const path = '/everyday/emoji-picker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/emoji-picker/`); await page.waitForTimeout(600);
  check((await page.locator('.ep-grid button').count()) > 400, 'emoji-picker: list loads');
  await page.fill('.ep .ep-q', 'thumbs');
  check((await page.locator('.ep-grid button').first().textContent()) === '👍', 'emoji-picker: search finds thumbs up first');
  await page.selectOption('.ep .ep-tone', '3');
  await page.locator('.ep-grid button').first().click();
  check((await page.inputValue('.ep .ep-box')) === '👍\u{1F3FD}', 'emoji-picker: tone applied and added to box');
  check((await page.innerText('.ep .ep-code')).includes('U+1F44D U+1F3FD'), 'emoji-picker: code points shown');
  await page.click('.ep .ep-clear');
  check((await page.inputValue('.ep .ep-box')) === '', 'emoji-picker: clear box');
};
