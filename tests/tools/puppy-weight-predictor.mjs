// #T1848 Puppy weight predictor
export const path = '/everyday/puppy-weight-predictor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/puppy-weight-predictor/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pwp .${s}`)).trim();
  // medium, 12 weeks = 28%: 15 / 0.28 = 53.6
  check((await t('pwp-adult')) === 'Adult weight about 54 lb' && (await t('pwp-range')).includes('46 to 62 lb'), 'puppy-weight-predictor: 15 lb at 12 weeks, medium -> 54 lb, 46 to 62');
  await page.selectOption('.pwp [data-k="c"]', 'toy'); // 12 weeks 45%: 15/0.45 = 33.3
  check((await t('pwp-adult')) === 'Adult weight about 33 lb', 'puppy-weight-predictor: toy class changes the answer');
  check((await t('pwp-sizeword')).includes('medium class'), 'puppy-weight-predictor: warns that estimate is in another class');
  await page.selectOption('.pwp [data-k="c"]', 'large'); await page.selectOption('.pwp [data-k="u"]', 'kg'); await page.fill('.pwp [data-k="w"]', '10'); await page.fill('.pwp [data-k="wk"]', '16');
  // large 16 weeks = 36%: 10/.36 = 27.8 kg
  check((await t('pwp-adult')) === 'Adult weight about 28 kg', 'puppy-weight-predictor: kg, large, 16 weeks -> 28 kg');
  await page.fill('.pwp [data-k="wk"]', '18'); // between .36 and .48 at 20: .36 + .5*.12 = .42 ; 10/.42=23.8
  check((await t('pwp-adult')) === 'Adult weight about 24 kg', 'puppy-weight-predictor: interpolates between table ages');
  check((await page.locator('.pwp-svg circle').count()) === 1, 'puppy-weight-predictor: curve with a dot');
  await page.fill('.pwp [data-k="wk"]', '4');
  check((await t('pwp-range')).includes('8 weeks old') && !(await page.textContent('.pwp')).includes('NaN'), 'puppy-weight-predictor: under 8 weeks gives a message');
  await page.fill('.pwp [data-k="w"]', '0');
  check((await t('pwp-range')).includes('more than 0'), 'puppy-weight-predictor: zero weight message');
};
