// #T1442 Placeholder image
export const path = '/everyday/placeholder-image/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/placeholder-image/`); await page.waitForTimeout(300);
  const info = async () => (await page.textContent('.pi .pi-info')).trim();
  check((await info()).includes('800 x 600') && (await info()).includes('font 128'), 'placeholder: default 800 x 600 with font 128');
  await page.selectOption('.pi [data-k="preset"]', '728x90');
  check((await page.inputValue('.pi [data-k="w"]')) === '728' && (await info()).includes('font 52'), 'placeholder: leaderboard preset sets size and font 52');
  await page.fill('.pi [data-k="bg"]', '#dddddd'); await page.fill('.pi [data-k="fg"]', '#e0e0e0');
  check((await page.textContent('.pi .pi-warn')).includes('hard to read'), 'placeholder: close colours warn');
  await page.fill('.pi [data-k="w"]', '0');
  check((await page.textContent('.pi .pi-warn')).includes('from 1 to 8000'), 'placeholder: zero width gives a message');
};
