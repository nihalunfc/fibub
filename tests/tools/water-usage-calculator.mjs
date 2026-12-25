// #T1983 Water usage
import * as m from '../../src/lib/everyday/water-usage-calculator.ts';
export const path = '/everyday/water-usage-calculator/';
export default async ({ page, check, BASE }) => {
  const f = m.L_GAL;
  const i = { ...m.DEFAULT, showerLpm: 2.1 * f, bathL: 30 * f, flushL: 1.6 * f, tapLpm: 1.5 * f, laundryL: 25 * f, dishL: 6 * f, otherLPerPerson: 4 * f };
  const o = m.usage(i);
  check(Math.abs(o.total / f - 167.34) < 0.01 && Math.abs(o.perPerson / f - 41.84) < 0.01, 'water-usage-calculator: default home 167.3 gal a day, 41.8 per person');
  check(Math.abs(m.usage({ ...i, gardenM2: 1000 * m.M2_SQFT, gardenMmWeek: 25.4 }).parts.at(-1).lPerDay / f - 89.05) < 0.01, 'water-usage-calculator: 1,000 sq ft x 1 in a week = 89 gal a day');
  check(Math.abs(m.showerSaving(i, 2) / f - 16.8) < 0.01 && Math.abs(m.vsEpa(o.total) - 0.5578) < 0.001, 'water-usage-calculator: 2 minutes shorter saves 16.8 gal; 56% of EPA 300');
  check(m.usage({ ...i, people: 0 }).perPerson !== m.usage({ ...i, people: 0 }).perPerson && m.usage({ ...i, showersPerPerson: -3 }).parts[0].lPerDay === 0, 'water-usage-calculator: zero people and negative values never give NaN totals');
  await page.goto(`${BASE}/everyday/water-usage-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.wuc .${s}`)).replace(/\s+/g, ' ');
  check((await t('wuc-out')).includes('About 167 gal a day') && (await t('wuc-sum')).includes('42 gal per person'), 'water-usage-calculator: default shows 167 gal a day, 42 per person');
  await page.fill('.wuc [data-k="smin"]', '6');
  check((await t('wuc-out')).includes('About 151 gal a day'), 'water-usage-calculator: 6 minute showers gives 151 gal');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.wuc [data-k="price"]', '10');
  check((await t('wuc-cost')).includes('a month'), 'water-usage-calculator: price gives a monthly cost');
  await page.selectOption('.wuc [data-k="units"]', 'm');
  check((await t('wuc-out')).includes(' L a day'), 'water-usage-calculator: litres mode');
  await page.fill('.wuc [data-k="people"]', '0');
  check((await t('wuc-say')).includes('1 or more') && !(await page.textContent('.wuc')).includes('NaN'), 'water-usage-calculator: 0 people gives a message');
};
