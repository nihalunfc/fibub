// #T1789 Ceiling fan size
export const path = '/everyday/ceiling-fan-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ceiling-fan-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cf .${s}`)).trim();
  check((await t('cf-span')) === 'Blade span 44 in to 50 in', 'ceiling-fan-size: 14 x 12 ft = 168 sq ft -> 44 to 50 in');
  check((await t('cf-rod')) === 'Downrod of 6 in' && (await t('cf-rod2')).includes('blades 102 in above the floor'), 'ceiling-fan-size: 10 ft ceiling, 8.5 ft blades, 12 in body -> 6 in downrod, blades at 102 in');
  check((await t('cf-fit')).includes('biggest fan that fits the shorter side is 108 in'), 'ceiling-fan-size: shorter side 144 in minus 2 x 18 in = 108 in');
  await page.fill('.cf [data-k="h"]', '9');
  check((await t('cf-rod')).startsWith('No downrod') && (await t('cf-rod2')).includes('96 in'), 'ceiling-fan-size: 9 ft ceiling -> flush mount, blades at 96 in');
  await page.fill('.cf [data-k="h"]', '12');
  check((await t('cf-rod')) === 'Downrod of 36 in', 'ceiling-fan-size: 12 ft ceiling -> 30 in needed, 36 in rod');
  await page.fill('.cf [data-k="len"]', '25'); await page.fill('.cf [data-k="wid"]', '20'); await page.fill('.cf [data-k="h"]', '10');
  check((await t('cf-span')).includes('54 in or more, or two fans'), 'ceiling-fan-size: 500 sq ft -> 54 in or more, or two fans');
  await page.fill('.cf [data-k="len"]', '0');
  check((await t('cf-say')).includes('more than 0') && !(await page.textContent('.cf')).includes('NaN'), 'ceiling-fan-size: zero length gives a message, no NaN');
};
