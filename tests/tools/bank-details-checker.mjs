// #T1411 bank-details-checker

export const path = '/money/bank-details-checker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/bank-details-checker/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.bd ${s}`)).replace(/\s+/g, ' ');
  const fill = (k, v) => page.fill(`.bd [data-k="${k}"]`, v);
  const sel = (v) => page.selectOption('.bd [data-k="type"]', v);
  check((await txt('.bd-main')).includes('Format looks valid'), 'bank-details-checker: GB82 IBAN is valid');
  await fill('a', 'GB82 WEST 1234 5698 7654 33');
  check((await txt('.bd-main')).includes('Not valid'), 'bank-details-checker: changed digit fails');
  await sel('aba'); await fill('a', '011000015');
  check((await txt('.bd-main')).includes('Format looks valid'), 'bank-details-checker: ABA 011000015 valid');
  await sel('card'); await fill('a', '4111 1111 1111 1111');
  check((await txt('.bd-rows')).includes('Visa') && (await txt('.bd-main')).includes('valid'), 'bank-details-checker: Visa test card');
};
