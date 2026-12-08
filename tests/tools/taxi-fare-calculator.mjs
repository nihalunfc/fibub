// #T2241 Taxi fare calculator
export const path = '/vehicles/taxi-fare-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/taxi-fare-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.tfc .${s}`)).trim();
  // 12 km, 25 min. Taxi: 3.50 + 12 x 1.80 + 25 x 0.20 = 30.10, +10% tip = 33.11. App: 2 + 14.40 + 7.50 = 23.90 + 2.50 = 26.40. Busy: 23.90 x 1.5 = 35.85 + 2.50 = 38.35
  check((await t('tfc-big')) === 'Ride app: $26.40', 'taxi-fare: ride app cheapest at 26.40');
  check((await t('tfc-sub')).includes('Metered taxi costs $6.71 more') && (await t('tfc-sub')).includes('Ride app at busy time costs $11.95 more'), 'taxi-fare: taxi 33.11 (+6.71), surge 38.35 (+11.95)');
  check((await page.textContent('.tfc .tfc-tbl tbody')).includes('$2.76') && (await page.locator('.tfc .tfc-tbl tbody tr').count()) === 3, 'taxi-fare: taxi 2.76 per km, 3 rows');
  check((await t('tfc-be')).includes('cost the same at about 3 km') && (await t('tfc-be')).includes('shorter than that, Metered taxi is cheaper'), 'taxi-fare: break-even about 3 km');
  await page.uncheck('.tfc [data-f="on"]');
  await page.fill('.tfc [data-k="people"]', '2');
  check((await page.locator('.tfc .tfc-tbl tbody tr').count()) === 2 && (await t('tfc-sub')).includes('$13.20 each for 2 people'), 'taxi-fare: option 3 off -> 2 rows; 2 people pay 13.20 each');
  // Short trip: 2 km, 5 min. Taxi 3.50 + 3.60 + 1.00 = 8.10 + 10% = 8.91; app hits the 8.00 minimum + 2.50 = 10.50
  await page.fill('.tfc [data-k="dist"]', '2'); await page.fill('.tfc [data-k="mins"]', '5');
  check((await t('tfc-big')) === 'Metered taxi: $8.91' && (await t('tfc-work')).includes('raised to the $8.00 minimum'), 'taxi-fare: short trip taxi 8.91 beats app minimum 10.50');
  await page.selectOption('.tfc [data-k="unit"]', 'mi');
  check((await page.textContent('.tfc .tfc-tbl thead')).includes('Per mile') && (await t('tfc-sub')).includes('2 mi'), 'taxi-fare: miles switch relabels');
  await page.fill('.tfc [data-k="dist"]', '0');
  check((await t('tfc-big')).includes('more than 0') && !(await page.textContent('.tfc')).includes('NaN'), 'taxi-fare: zero distance gives a message, no NaN');
};
