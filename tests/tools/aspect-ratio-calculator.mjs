// #T1784 Aspect ratio
export const path = '/everyday/aspect-ratio-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/aspect-ratio-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.arc .${s}`)).trim();
  check((await t('arc-ratio')) === '16:9', 'aspect-ratio-calculator: 1920 x 1080 is 16:9');
  check((await page.inputValue('.arc [data-k="nh"]')) === '720', 'aspect-ratio-calculator: width 1280 at 16:9 gives height 720');
  check((await t('arc-bars')).includes('Letterbox') && (await t('arc-bars')).includes('1,920 x 803') && (await t('arc-bars')).includes('138.3'), 'aspect-ratio-calculator: 2.39:1 on 1920 x 1080 has 138.3 px bars');
  await page.fill('.arc [data-k="nh"]', '540');
  check((await page.inputValue('.arc [data-k="nw"]')) === '960', 'aspect-ratio-calculator: height 540 gives width 960');
  await page.fill('.arc [data-k="w"]', '1366'); await page.fill('.arc [data-k="h"]', '768');
  check((await t('arc-ratio')) === 'About 16:9', 'aspect-ratio-calculator: 1366 x 768 is about 16:9');
  await page.click('.arc-chips button[data-r="9:16"]');
  check((await t('arc-bars')).includes('Pillarbox'), 'aspect-ratio-calculator: 9:16 on a 16:9 screen is a pillarbox');
  await page.fill('.arc [data-k="h"]', '0');
  check((await t('arc-dec')).includes('more than 0') && !(await page.textContent('.arc')).includes('NaN'), 'aspect-ratio-calculator: zero height gives a message, no NaN');
};
