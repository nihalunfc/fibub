// #T1976 Towing capacity calculator
export const path = '/vehicles/towing-capacity-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/towing-capacity-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.tw2 ${s}`)).trim();
  check((await t('.out-head')) === 'Within the ratings you entered', 'towing: default is within the ratings entered');
  const L = await t('.out-list');
  check(L.includes('450 lb left') && L.includes('10,450 lb') && L.includes('2,050 lb to spare') && L.includes('2,500 lb to spare'), 'towing: payload left 450, combined 10,450, 2,050 spare, 2,500 under tow rating');
  check((await t('.out-max')).includes('7,050 lb') && (await t('.out-max')).includes('GCWR'), 'towing: heaviest trailer 7,050 lb limited by GCWR');
  await page.fill('.tw2 [data-k="t"]', '7400');
  check((await t('.out-head')) === 'Over a rating you entered' && (await t('.out-list')).includes('12,850 lb'), 'towing: 7,400 lb trailer is over (combined 12,850)');
  await page.fill('.tw2 [data-k="t"]', '5000'); await page.fill('.tw2 [data-k="pay"]', '900');
  check((await t('.out-list')).includes('150 lb over') && (await t('.out-max')).includes('payload'), 'towing: payload 900 -> 150 lb over, payload is the limit');
  await page.fill('.tw2 [data-k="t"]', '');
  check((await t('.out-head')).includes('Fill in') && !(await page.textContent('.tw2')).includes('NaN'), 'towing: blank trailer gives a message');
};
