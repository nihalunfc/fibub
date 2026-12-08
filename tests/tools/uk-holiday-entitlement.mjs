// #T2031 UK holiday entitlement
import { regular, irregular, fractionFromMonths } from '../../src/lib/money/uk-holiday-entitlement.ts';
export const path = '/money/uk-holiday-entitlement/';
export default async ({ page, check, BASE }) => {
  check(regular({ daysPerWeek: 5 }).days === 28 && regular({ daysPerWeek: 3 }).days === 16.8 && regular({ daysPerWeek: 3 }).daysRounded === 17, 'uk-holiday-entitlement: 5 days = 28; 3 days = 16.8 (17 rounded up)');
  check(regular({ daysPerWeek: 6 }).days === 28 && regular({ daysPerWeek: 6 }).capped, 'uk-holiday-entitlement: 6 days a week is capped at 28');
  check(regular({ daysPerWeek: 5, fraction: fractionFromMonths(6) }).days === 14, 'uk-holiday-entitlement: 6 months of 5 days = 14');
  check(irregular({ hours: 1000 }).hours === 120.7 && irregular({ hours: -5 }).hours === 0, 'uk-holiday-entitlement: 1,000 hours at 12.07% = 120.7; negative gives 0');
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  check((await page.textContent('.uhe-big')).includes('28 days'), 'uk-holiday-entitlement: page shows 28 days');
  await page.selectOption('.uhe [data-k=mode]', 'irregular'); await page.waitForTimeout(100);
  check((await page.textContent('.uhe-big')).includes('120.7'), 'uk-holiday-entitlement: irregular 1,000 hours shows 120.7 hours');
};
