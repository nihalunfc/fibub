// #T1412 UTM Builder
export const path = '/everyday/utm-builder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/utm-builder/`); await page.waitForTimeout(300);
  const out = async () => await page.inputValue('.ub .ub-out');
  check((await out()) === 'https://example.com/shop?utm_source=newsletter&utm_medium=email&utm_campaign=spring%20sale', 'utm-builder: worked example link');
  await page.fill('.ub [data-k="url"]', 'example.com/a?x=1#top');
  check((await out()) === 'https://example.com/a?x=1&utm_source=newsletter&utm_medium=email&utm_campaign=spring%20sale#top', 'utm-builder: keeps query and hash');
  await page.check('.ub [data-k="bulk"]'); await page.fill('.ub [data-k="lines"]', 'a.com\nb.com');
  check((await out()).split('\n').length === 2, 'utm-builder: bulk gives one link per line');
  await page.fill('.ub [data-k="read"]', 'https://e.com/p?a=1&utm_source=x#h');
  check((await page.textContent('.ub .ub-parts')).includes('utm_source') && (await page.textContent('.ub .ub-parts')).includes('#h'), 'utm-builder: reader splits a tracked link');
};
