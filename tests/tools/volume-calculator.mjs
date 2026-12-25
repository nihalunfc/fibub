// #T1873 Volume calculator
export const path = '/everyday/volume-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/volume-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.vc .${s}`)).trim();
  check((await t('vc-main')).startsWith('Volume: 24,000 litres (24 m³)'), 'volume-calculator: 2 x 3 x 4 box = 24 m3 = 24,000 L');
  check((await page.textContent('.vc .vc-list')).includes('847.6'), 'volume-calculator: 24 m3 = 847.6 ft3');
  await page.selectOption('.vc [data-k="shape"]', 'cylinder');
  await page.fill('.vc [data-k="a"]', '0.5'); await page.fill('.vc [data-k="c"]', '1');
  check((await t('vc-main')).includes('196.3 litres') && (await page.textContent('.vc .vc-list')).includes('51.9'), 'volume-calculator: cylinder 0.5 x 1 m = 196.3 L = 51.9 US gal');
  await page.selectOption('.vc [data-k="shape"]', 'sphere'); await page.fill('.vc [data-k="a"]', '1');
  check((await t('vc-main')).includes('523.6 litres'), 'volume-calculator: sphere 1 m across = 523.6 L');
  await page.selectOption('.vc [data-k="shape"]', 'tank');
  await page.fill('.vc [data-k="a"]', '2'); await page.fill('.vc [data-k="b"]', '5'); await page.fill('.vc [data-k="c"]', '0.5');
  check((await t('vc-main')).includes('3,071 litres') && (await t('vc-fill')).includes('19.6% full'), 'volume-calculator: tank 2 x 5 m, 0.5 m deep = 3,071 L, 19.6% full');
  await page.fill('.vc [data-k="pct"]', '50');
  check((await page.inputValue('.vc [data-k="c"]')) === '1' && (await t('vc-fill')).includes('50% full'), 'volume-calculator: 50% full = depth 1 m');
  await page.fill('.vc [data-k="c"]', '9');
  check((await t('vc-say')).includes('counted as full') && (await t('vc-fill')).includes('100% full'), 'volume-calculator: depth above the tank is counted as full');
  await page.selectOption('.vc [data-k="shape"]', 'box'); await page.fill('.vc [data-k="a"]', '-2');
  check((await t('vc-say')).includes('more than 0') && !(await page.textContent('.vc')).includes('NaN'), 'volume-calculator: negative size gives a message, no NaN');
  await page.selectOption('.vc [data-k="unit"]', 'ft'); await page.fill('.vc [data-k="a"]', '1'); await page.fill('.vc [data-k="b"]', '1'); await page.fill('.vc [data-k="c"]', '1');
  check((await t('vc-main')).includes('28.3 litres'), 'volume-calculator: 1 ft cube = 28.32 L');
};
