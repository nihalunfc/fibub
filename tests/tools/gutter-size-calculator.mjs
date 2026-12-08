// #T2154 Gutter size
export const path = '/everyday/gutter-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/gutter-size-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.gsc .${s}`)).trim();
  check((await t('gsc-need')) === '5 inch K-style gutter, 3 downspouts', 'gutter-size-calculator: 1,000 sq ft, 6/12, 3 in/hr -> 5 inch K-style, 3 downspouts');
  check((await t('gsc-conv')).includes('1,100 sq ft') && (await t('gsc-conv')).includes('3,300'), 'gutter-size-calculator: effective area 1,100, load 3,300');
  check((await t('gsc-list')).includes('5 inch K-style: handles 1,840 sq ft at 3 in/hr (enough)'), 'gutter-size-calculator: 5,520 / 3 = 1,840');
  await page.selectOption('.gsc [data-k="shape"]', 'h');
  check((await t('gsc-need')).startsWith('6 inch half-round'), 'gutter-size-calculator: half-round needs 6 inch');
  await page.selectOption('.gsc [data-k="shape"]', 'k');
  await page.fill('.gsc [data-k="area"]', '2000'); await page.fill('.gsc [data-k="pitch"]', '12'); await page.fill('.gsc [data-k="rain"]', '4');
  check((await t('gsc-need')).startsWith('Bigger than a standard gutter'), 'gutter-size-calculator: huge load -> bigger than standard');
  await page.fill('.gsc [data-k="area"]', '-5');
  check((await t('gsc-say')).includes('more than 0') && !(await page.textContent('.gsc')).includes('NaN'), 'gutter-size-calculator: negative area gives a message, no NaN');
};
