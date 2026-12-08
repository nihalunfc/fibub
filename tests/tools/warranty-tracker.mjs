// #T1555 Warranty tracker
import { readFileSync } from 'node:fs';
export const path = '/everyday/warranty-tracker/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/everyday/warranty-tracker/`); await page.waitForTimeout(400);
  const R = '.wt ';
  const rows = R + '.wt-rows tr';
  // Sample is relative to today: laptop 12 months bought 10 months ago (ends in 2 months), washer 24 months bought 30 months ago (expired), headphones 24 months bought 3 months ago.
  check((await page.locator(rows).count()) === 3 && (await page.getAttribute(rows + ':first-child', 'data-state')) === 'expired', 'warranty: 3 items, washing machine (expired) first');
  check((await page.getAttribute(rows + ':nth-child(2)', 'data-state')) === 'soon' || (await page.getAttribute(rows + ':nth-child(2)', 'data-state')) === 'active', 'warranty: laptop second');
  check((await page.textContent(R + '.wt-expired')).includes('Washing machine'), 'warranty: expired list names the washing machine');
  // Month-end clamp: 31 Jan 2024 + 1 month = 29 Feb 2024
  await page.click(R + '.wt-add');
  await page.fill(R + '.wt-item:last-child [data-f=name]', 'Kettle'); await page.fill(R + '.wt-item:last-child [data-f=bought]', '2024-01-31'); await page.fill(R + '.wt-item:last-child [data-f=months]', '1'); await page.waitForTimeout(100);
  check((await page.locator(rows + '[data-end="2024-02-29"]').count()) === 1, 'warranty: 31 Jan 2024 + 1 month ends 29 Feb 2024');
  await page.fill(R + '.wt-item:last-child [data-f=bought]', '2023-03-15'); await page.fill(R + '.wt-item:last-child [data-f=months]', '36'); await page.waitForTimeout(100);
  check((await page.locator(rows + '[data-end="2026-03-15"]').count()) === 1, 'warranty: 15 Mar 2023 + 36 months ends 15 Mar 2026');
  await page.fill(R + '.wt-item:last-child [data-f=months]', '0'); await page.waitForTimeout(100);
  check((await page.locator(rows).count()) === 3 && (await page.textContent(R + '.wt-say')).includes('left out') && !(await page.textContent(R)).includes('NaN'), 'warranty: 0 months is left out with a message');
  check((await page.evaluate(() => localStorage.getItem('fibub-warranty-v1'))) === null, 'warranty: nothing stored by default');
  await page.check(R + '.wt-remember'); await page.waitForTimeout(50);
  check((await page.evaluate(() => localStorage.getItem('fibub-warranty-v1'))) !== null, 'warranty: ticking remember stores');
  await page.click(R + '.wt-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-warranty-v1'))) === null, 'warranty: Clear removes it');
  if (OUT) {
    const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.wt-ics')]); const f = OUT + 'warranty.ics'; await d.saveAs(f); const t = readFileSync(f, 'utf8');
    check(t.startsWith('BEGIN:VCALENDAR') && t.split('BEGIN:VEVENT').length === 3 && t.includes('TRIGGER:-P30D') && t.includes('SUMMARY:Laptop warranty ends'), 'warranty: .ics has the 2 running warranties with 30-day alarms');
  }
};
