// #T1483 Week number
export const path = '/everyday/week-number/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/week-number/`); await page.waitForTimeout(300);
  check(/^\d{1,2}$/.test((await page.textContent('.wn .wn-now')).trim()), 'week-number: big week number shown');
  await page.fill('.wn .wn-date', '2020-12-31'); await page.waitForTimeout(100);
  const t = await page.innerText('.wn .wn-dateout');
  check(t.includes('ISO week 53') && t.includes('2020-W53'), 'week-number: 2020-12-31 is week 53');
  await page.fill('.wn .wn-date', '2021-01-03'); await page.waitForTimeout(100);
  check((await page.innerText('.wn .wn-dateout')).includes('2020-W53'), 'week-number: 2021-01-03 is 2020-W53');
  await page.fill('.wn .wn-y', '2026'); await page.fill('.wn .wn-w', '1'); await page.waitForTimeout(100);
  check((await page.innerText('.wn .wn-weekout')).includes('2025-12-29'), 'week-number: 2026-W01 starts 2025-12-29');
  check((await page.innerText('.wn .wn-yearout')).includes('53'), 'week-number: 2026 has 53 weeks');
};
