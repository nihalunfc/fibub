// #T1932 Picture frame mat
export const path = '/everyday/picture-frame-mat/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/picture-frame-mat/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pm .${s}`)).trim();
  // 11 x 14 frame, 8 x 10 print, 1/4 overlap: window 7.5 x 9.5, sides 1.75, top/bottom 2.25
  check((await t('pm-win')).startsWith('7.5 in') && (await t('pm-win')).includes('9.5 in'), 'picture-frame-mat: 8x10 print in 11x14 -> window 7.5 x 9.5');
  check((await t('pm-side')).startsWith('1.75 in') && (await t('pm-top')).startsWith('2.25 in') && (await t('pm-bot')).startsWith('2.25 in'), 'picture-frame-mat: borders 1.75 sides, 2.25 top and bottom');
  await page.selectOption('.pm [data-k="style"]', 'weighted');
  check((await t('pm-top')).startsWith('2.143 in') && (await t('pm-bot')).startsWith('2.357 in'), 'picture-frame-mat: bottom-weighted 10% -> top 2.143, bottom 2.357');
  await page.fill('.pm [data-k="pw"]', '12');
  check((await t('pm-msg')).includes('not smaller') && !(await page.textContent('.pm')).includes('NaN'), 'picture-frame-mat: print bigger than frame gives a message');
  await page.fill('.pm [data-k="pw"]', '8'); await page.fill('.pm [data-k="ov"]', '-1');
  check((await t('pm-msg')).includes('0 or more'), 'picture-frame-mat: negative overlap gives a message');
  await page.fill('.pm [data-k="ov"]', '0.25');
  await page.click('.pm-chips button:has-text("16 × 20")');
  check((await t('pm-side')).startsWith('4.25 in'), 'picture-frame-mat: 16x20 chip -> sides 4.25');
  await page.click('.pm-seg button[data-u="cm"]');
  check((await t('pm-win')).includes('cm'), 'picture-frame-mat: centimetres switch');
};
