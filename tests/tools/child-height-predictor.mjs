// #T1589 Child height predictor
export const path = '/everyday/child-height-predictor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/child-height-predictor/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.innerText(`.chp .${c}`)).trim();
  check((await t('chp-big')).startsWith('179.0 cm'), 'child-height: boy 180 + 165 gives 179.0 cm');
  check((await t('chp-range')).includes('170.5 cm') && (await t('chp-range')).includes('187.5 cm'), 'child-height: range 170.5 to 187.5');
  await page.selectOption('.chp .chp-sex', 'girl');
  check((await t('chp-big')).startsWith('166.0 cm'), 'child-height: girl gives 166.0 cm');
  await page.fill('.chp .chp-c-cm', '87');
  check((await t('chp-dbl')).includes('174.0 cm'), 'child-height: doubling 87 cm gives 174.0 cm');
  await page.selectOption('.chp .chp-unit', 'ft');
  check((await t('chp-big')).includes('ft') && (await t('chp-big')).includes('cm'), 'child-height: feet and inches shown');
};
