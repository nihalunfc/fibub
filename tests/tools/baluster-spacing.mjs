// #T2197 Baluster spacing
export const path = '/everyday/baluster-spacing/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baluster-spacing/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.bs .${c}`)).trim();
  check((await t('bs-count')) === '13 balusters' && (await t('bs-gap')).includes('3 3/4 in'), 'baluster-spacing: 72 in, 1 1/2 in wide -> 13 balusters, 3 3/4 in gaps');
  check((await t('bs-oc')).includes('5 1/4 in') && (await t('bs-oc')).includes('4 1/2 in'), 'baluster-spacing: on centre 5 1/4 in, first centre 4 1/2 in');
  check((await page.locator('.bs .bs-tbl tbody tr').count()) === 13, 'baluster-spacing: 13 marks listed');
  await page.selectOption('.bs [data-k="extra"]', '1');
  check((await t('bs-count')) === '14 balusters' && (await t('bs-gap')).includes('3 3/8 in'), 'baluster-spacing: one extra -> 14 balusters, 3 3/8 in gaps');
  await page.selectOption('.bs [data-k="extra"]', '0');
  await page.selectOption('.bs [data-k="u"]', 'mm');
  check((await t('bs-count')) === '13 balusters' && (await page.inputValue('.bs [data-k="max"]')) === '101.6', 'baluster-spacing: switching to mm keeps 13 balusters');
  await page.fill('.bs [data-k="max"]', '100'); await page.fill('.bs [data-k="len"]', '1829'); await page.fill('.bs [data-k="w"]', '38');
  check((await t('bs-count')) === '13 balusters' && (await t('bs-gap')).includes('95.4 mm'), 'baluster-spacing: 1829 mm, 38 mm wide -> 13 balusters, 95.4 mm gaps');
  await page.fill('.bs [data-k="len"]', '-5');
  check((await t('bs-say')).includes('more than 0') && !(await page.textContent('.bs')).includes('NaN'), 'baluster-spacing: negative length gives a message, no NaN');
};
