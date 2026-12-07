// #T1124 Chmod calculator
export const path = '/everyday/chmod-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/chmod-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cm .${s}`)).trim();
  check((await t('cm-ls')) === '-rwxr-xr-x' && (await t('cm-cmd1')) === 'chmod 755 file.txt', 'chmod: 755 = rwxr-xr-x, command chmod 755 file.txt');
  await page.click('.cm [data-b="suid"]');
  check((await page.inputValue('.cm [data-k="oct"]')) === '4755' && (await page.inputValue('.cm [data-k="sym"]')) === 'rwsr-xr-x', 'chmod: setuid -> 4755 and rwsr-xr-x');
  await page.click('.cm [data-o="644"]');
  check((await page.inputValue('.cm [data-k="sym"]')) === 'rw-r--r--' && (await page.isChecked('.cm [data-b="ur"]')) && !(await page.isChecked('.cm [data-b="ux"]')), 'chmod: preset 644 sets rw-r--r-- and the boxes');
  await page.fill('.cm [data-k="sym"]', 'rwxrwxrwt');
  check((await page.inputValue('.cm [data-k="oct"]')) === '1777' && (await page.isChecked('.cm [data-b="sticky"]')), 'chmod: symbolic rwxrwxrwt -> 1777, sticky ticked');
  await page.fill('.cm [data-k="oct"]', '78');
  check((await t('cm-err')).includes('3 or 4 digits'), 'chmod: invalid octal 78 gives a message');
  await page.fill('.cm [data-k="oct"]', '640'); await page.selectOption('.cm [data-k="kind"]', 'dir'); await page.check('.cm [data-k="rec"]');
  check((await t('cm-cmd1')) === 'chmod -R 640 file.txt' && (await t('cm-ls')) === 'd' + 'rw-r-----', 'chmod: folder with -R -> chmod -R 640, drw-r-----');
  check((await t('cm-um')).includes('644') && (await t('cm-um')).includes('755'), 'chmod: umask 022 -> files 644, folders 755');
  await page.fill('.cm [data-k="want"]', '750');
  check((await page.inputValue('.cm [data-k="um"]')) === '027' && (await t('cm-um')).includes('640'), 'chmod: want folders 750 -> umask 027, files 640');
  await page.fill('.cm [data-k="want"]', '070');
  check((await t('cm-um')).includes('new files 060'), 'chmod: want folders 070 -> files shown as 060 (three digits)');
};
