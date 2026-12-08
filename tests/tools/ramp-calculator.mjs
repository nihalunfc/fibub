// #T1933 Ramp calculator
export const path = '/everyday/ramp-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ramp-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rc .${s}`)).trim();
  // 24 in at 1:12 = 288 in = 24 ft, 1 run, no landing between
  check((await t('rc-big')).startsWith('24 ft 0 in (288 in) of ramp') && (await t('rc-runs')) === '1', 'ramp-calculator: 24 in rise at 1:12 = 24 ft, 1 run');
  check((await t('rc-grade')) === '1:12 = 8.33% = 4.76°' && (await t('rc-surf')).includes('289'), 'ramp-calculator: 8.33%, 4.76 degrees, surface 289 in');
  await page.fill('.rc [data-k="rise"]', '40');
  check((await t('rc-runs')).startsWith('2') && (await t('rc-foot')).startsWith('45 ft 0 in (540 in)') && (await t('rc-land')).startsWith('1 between'), 'ramp-calculator: 40 in rise = 2 runs, 1 landing, 540 in along the floor');
  await page.fill('.rc [data-k="avail"]', '500');
  check((await t('rc-checks')).includes('steepest slope that fits is 1:11'), 'ramp-calculator: 500 in space too short, steepest slope 1:11');
  await page.selectOption('.rc [data-k="slope"]', '16');
  check((await t('rc-grade')).startsWith('1:16 = 6.25%'), 'ramp-calculator: 1:16 slope');
  await page.selectOption('.rc [data-k="slope"]', '8');
  check((await t('rc-checks')).includes('steeper than 1:12'), 'ramp-calculator: 1:8 flagged steeper than 1:12');
  await page.fill('.rc [data-k="rise"]', '4');
  await page.selectOption('.rc [data-k="slope"]', '12'); await page.fill('.rc [data-k="avail"]', '');
  check((await t('rc-checks')).includes('not required'), 'ramp-calculator: rise 4 in needs no handrail');
  await page.fill('.rc [data-k="rise"]', '-3');
  check((await t('rc-checks')).includes('more than 0') && !(await page.textContent('.rc')).includes('NaN'), 'ramp-calculator: negative rise gives a message, no NaN');
  await page.click('.rc-units button[data-u="m"]'); await page.fill('.rc [data-k="rise"]', '600');
  check((await t('rc-big')).startsWith('7.2 m of ramp'), 'ramp-calculator: metric 600 mm = 7.2 m');
};
