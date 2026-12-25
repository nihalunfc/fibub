// #T2238 Bed size chart
export const path = '/everyday/bed-size-chart/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bed-size-chart/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bsc .${s}`)).trim();
  // US queen 60 x 80 in = 152.4 x 203.2 cm
  check((await t('bsc-big')) === 'Queen: 60 × 80 in (152 × 203 cm)', 'bed-size-chart: US queen 60 x 80 in = 152 x 203 cm');
  check((await t('bsc-near')).includes('UK and Ireland: King, 150 × 200 cm (59.1 × 78.7 in), 2 cm narrower and 3 cm shorter'), 'bed-size-chart: nearest UK bed to a US queen is a UK king, 2 cm narrower, 3 cm shorter');
  check((await t('bsc-near')).includes('India: Queen long, 60 × 78 in'), 'bed-size-chart: nearest Indian bed is queen long 60 x 78');
  // 10 in mattress: standard pocket; flat sheet 60 + 2(10+4) = 88 by 80 + 28 = 108; duvet 60 + 30 = 90 in
  check((await t('bsc-pocket')).includes('at least 10 in (25 cm), a standard pocket') && (await t('bsc-flat')).includes('88 × 108 in (224 × 274 cm)') && (await t('bsc-duvet')).includes('about 90 in (229 cm) wide'), 'bed-size-chart: queen 10 in deep -> standard pocket, flat 88 x 108, duvet 90 in');
  await page.fill('.bsc [data-k="depth"]', '14'); await page.fill('.bsc [data-k="topper"]', '2');
  check((await t('bsc-pocket')).includes('at least 16 in (41 cm), a deep pocket') && (await t('bsc-flat')).includes('100 × 120 in'), 'bed-size-chart: 14 in + 2 in topper -> 16 in deep pocket, flat 100 x 120');
  await page.fill('.bsc [data-k="depth"]', '20'); await page.fill('.bsc [data-k="topper"]', '0');
  check((await t('bsc-pocket')).includes('extra deep pocket'), 'bed-size-chart: 20 in -> extra deep pocket');
  // UK double, metric defaults
  await page.selectOption('.bsc [data-k="region"]', 'uk');
  check((await t('bsc-big')) === 'Double: 135 × 190 cm (53.1 × 74.8 in)' && (await page.inputValue('.bsc [data-k="depth"]')) === '25', 'bed-size-chart: UK double 135 x 190 cm, metric defaults');
  check((await t('bsc-duvet')).includes('usually 200 × 200 cm') && (await t('bsc-duvet')).includes('205 cm (80.7 in)') && (await t('bsc-near')).includes('US and Canada: Full (double), 54 × 75 in (137 × 191 cm), 2 cm wider'), 'bed-size-chart: UK double duvet 200 x 200, hang asks 205 cm, nearest US full is 2 cm wider');
  check((await page.locator('.bsc .bsc-tbl tbody tr').count()) === 6 && (await page.textContent('.bsc .bsc-tbl tr.now')).includes('Double'), 'bed-size-chart: UK table has 6 rows, double highlighted');
  await page.fill('.bsc [data-k="depth"]', '0');
  check((await t('bsc-pocket')).includes('more than 0') && !(await page.textContent('.bsc')).includes('NaN'), 'bed-size-chart: zero depth gives a message, no NaN');
};
