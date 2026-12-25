// #T1785 Video file size
export const path = '/everyday/video-file-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-file-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.vfs .${s}`)).trim();
  check((await t('vfs-big')) === 'About 621.8 MB', 'video-file-size: 8 Mbps + 128 kbps, 10 min, 2% = 621.8 MB');
  check((await t('vfs-sub')).includes('Too big for the 25 MB limit'), 'video-file-size: says it is too big for 25 MB');
  await page.fill('.vfs [data-k="oh"]', '0');
  check((await t('vfs-big')) === 'About 609.6 MB', 'video-file-size: no overhead = 609.6 MB');
  await page.fill('.vfs [data-k="oh"]', '2');
  await page.click('.vfs-tabs button[data-m="rate"]');
  await page.fill('.vfs [data-k="mm"]', '2');
  check((await t('vfs-big')).includes('1,506 kbps'), 'video-file-size: 25 MB, 2 min, 128 kbps audio = 1,506 kbps video');
  await page.fill('.vfs [data-k="lim"]', '1');
  check((await t('vfs-say')).includes('audio alone'), 'video-file-size: tiny limit says audio alone is too big');
  await page.fill('.vfs [data-k="lim"]', '25');
  await page.click('.vfs-tabs button[data-m="len"]');
  await page.fill('.vfs [data-k="vb"]', '2');
  check((await t('vfs-big')) === 'About 1 min 32 s fits', 'video-file-size: 2 Mbps in 25 MB fits 1 min 32 s');
  await page.click('.vfs-tabs button[data-m="size"]');
  await page.fill('.vfs [data-k="mm"]', '0');
  check((await t('vfs-say')).includes('length') && !(await page.textContent('.vfs')).includes('NaN'), 'video-file-size: zero length gives a message, no NaN');
};
