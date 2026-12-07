// #T1419 Screen Size
export const path = '/everyday/screen-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/screen-size-calculator/`); await page.waitForTimeout(300);
  check(/47\.9 x 27\.0 in/.test(await page.textContent('.scr .scr-main')), 'screen-size-calculator: 55 inch 16:9 is 47.9 x 27.0');
  check(/PPI/.test(await page.textContent('.scr .scr-a')), 'screen-size-calculator: shows PPI');
  await page.fill('.scr [data-k=a-diag]', '32'); await page.waitForTimeout(100);
  check(/32\.0"/.test(await page.textContent('.scr .scr-main')), 'screen-size-calculator: diagonal changes the result');
  check(/wider|narrower/.test(await page.textContent('.scr .scr-cmp')), 'screen-size-calculator: compares two screens');
  check(/16:9/.test(await page.textContent('.scr .scr-rat')), 'screen-size-calculator: 1366 x 768 near 16:9');
};
