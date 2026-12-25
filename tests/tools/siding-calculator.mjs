// #T2156 Siding calculator
export const path = '/everyday/siding-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/siding-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sdc .${s}`)).trim();
  check((await t('sdc-big')) === '11.7 squares, 147 pieces', 'siding-calculator: example -> 11.7 squares, 147 pieces');
  check((await t('sdc-list')).includes('1,080 sq ft + gables 120 sq ft − openings 136 sq ft = 1,064 sq ft'), 'siding-calculator: 1,080 + 120 - 136 = 1,064');
  check((await t('sdc-list')).includes('corner posts: 3') && (await t('sdc-list')).includes('trim around doors and windows: 12'), 'siding-calculator: 3 corner posts, 12 J-channel');
  await page.selectOption('.sdc [data-k="mat"]', 'fibre');
  check((await page.inputValue('.sdc [data-k="coverage"]')) === '6.25' && (await t('sdc-big')).includes('188 pieces'), 'siding-calculator: fibre cement 6.25 sq ft per piece -> 188');
  await page.fill('.sdc [data-k="gables"]', '0'); await page.fill('.sdc [data-k="waste"]', '0');
  check((await t('sdc-conv')).includes('Order area 944'), 'siding-calculator: no gables or waste -> 1,080 - 136 = 944');
  await page.fill('.sdc [data-k="windows"]', '2000');
  check(!(await page.textContent('.sdc')).includes('NaN') && (await t('sdc-say')).includes('whole numbers'), 'siding-calculator: huge window count gives a message, no NaN');
};
