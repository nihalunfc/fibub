// #T1587 Token counter
export const path = '/everyday/token-counter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/token-counter/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.innerText(`.tkc .${c}`)).trim();
  await page.fill('.tkc .tkc-in', 'hello world'); await page.waitForTimeout(1200);
  check((await t('tkc-tokens')) === '2' && (await t('tkc-words')) === '2' && (await t('tkc-chars')) === '11', 'token-counter: "hello world" is 2 tokens, 2 words, 11 characters');
  check((await t('tkc-tpw')) === '1.00', 'token-counter: 1.00 tokens per word');
  await page.selectOption('.tkc .tkc-enc', 'cl100k_base'); await page.waitForTimeout(800);
  check((await t('tkc-tokens')) === '2', 'token-counter: cl100k_base also gives 2');
  await page.fill('.tkc .tkc-price', '3');
  check((await t('tkc-cost')).includes('About'), 'token-counter: a typed price shows a cost');
  await page.fill('.tkc .tkc-win', '1');
  check((await t('tkc-fits')).includes('Too long by 1 token'), 'token-counter: a 1-token window is too small');
  check((await page.locator('.tkc .tkc-view span').count()) === 2, 'token-counter: two coloured token blocks');
};
