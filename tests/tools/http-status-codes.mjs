// #T1125 HTTP status codes
export const path = '/everyday/http-status-codes/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/http-status-codes/`); await page.waitForTimeout(300);
  const n = () => page.locator('.hs .hs-card').count();
  const total = await n();
  check(total >= 60, `http-status-codes: lists ${total} codes`);
  await page.fill('.hs .hs-q', '404');
  check((await n()) === 1 && (await page.textContent('.hs .hs-card h3')).includes('Not Found'), 'http-status-codes: 404 -> Not Found');
  await page.fill('.hs .hs-q', '30');
  check((await n()) === 8, 'http-status-codes: prefix 30 -> 300, 301, 302, 303, 304, 305, 307, 308');
  await page.fill('.hs .hs-q', 'teapot');
  check((await n()) === 1 && (await page.textContent('.hs .hs-card h3')).includes('418'), 'http-status-codes: teapot -> 418');
  await page.fill('.hs .hs-q', 'timeout');
  check((await n()) >= 4, 'http-status-codes: "timeout" finds 408, 499, 504, 524');
  await page.fill('.hs .hs-q', ''); await page.click('.hs [data-c="5"]');
  const heads = await page.locator('.hs .hs-card h3').allTextContents();
  check(heads.length > 5 && heads.every((h) => h.startsWith('5')), 'http-status-codes: 5xx chip shows only 5xx');
  await page.fill('.hs .hs-q', 'zzzz');
  check((await n()) === 0 && (await page.textContent('.hs .hs-count')).includes('No status code'), 'http-status-codes: no match gives a friendly message');
};
