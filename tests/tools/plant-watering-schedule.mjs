// #T1553 Plant watering schedule
import { readFileSync } from 'node:fs';
export const path = '/everyday/plant-watering-schedule/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/everyday/plant-watering-schedule/`); await page.waitForTimeout(400);
  const R = '.pw ';
  // Sample: Monstera every 7 d, watered 5 d ago -> in 2 days; Cactus 21 d, 10 d ago -> in 11 days; Basil 3 d, 4 d ago -> 1 day overdue.
  const rows = R + '.pw-rows tr';
  check((await page.locator(rows).count()) === 3 && (await page.getAttribute(rows + ':first-child', 'data-state')) === 'overdue', 'plant-watering: sample has 3 plants, basil first and overdue');
  check((await page.textContent(rows + ':first-child td:last-child')).includes('1 day overdue'), 'plant-watering: basil 3 d, last 4 d ago -> 1 day overdue');
  check((await page.textContent(rows + ':nth-child(2) td:last-child')).includes('in 2 days') && (await page.textContent(rows + ':nth-child(3) td:last-child')).includes('in 11 days'), 'plant-watering: monstera in 2 days, cactus in 11');
  check((await page.locator(R + '.pw-list li').count()) === 1, 'plant-watering: one plant in the water-first list');
  await page.click(R + '.pw-item:first-child .pw-wet'); await page.waitForTimeout(100);
  check((await page.locator(R + '.pw-list li').count()) === 0 && (await page.textContent(R + '.pw-say')).includes('Nothing to water today'), 'plant-watering: Watered today clears the overdue list');
  check((await page.textContent(rows + ':first-child td:first-child')) === 'Monstera' && (await page.textContent(rows + ':nth-child(2) td:last-child')).includes('in 3 days'), 'plant-watering: after watering, Monstera (in 2 days) is first and basil is in 3 days');
  await page.fill(R + '.pw-item:first-child [data-f=every]', '0');
  check((await page.textContent(R + '.pw-say')).includes('left out') && !(await page.textContent(R)).includes('NaN'), 'plant-watering: interval 0 leaves the plant out with a message, no NaN');
  check((await page.evaluate(() => localStorage.getItem('fibub-plants-v1'))) === null, 'plant-watering: nothing stored by default');
  await page.check(R + '.pw-remember'); await page.waitForTimeout(50);
  check((await page.evaluate(() => localStorage.getItem('fibub-plants-v1'))) !== null, 'plant-watering: ticking remember stores');
  await page.click(R + '.pw-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-plants-v1'))) === null, 'plant-watering: Clear removes it');
  if (OUT) {
    await page.fill(R + '.pw-item:first-child [data-f=every]', '3');
    const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.pw-ics')]); const f = OUT + 'plants.ics'; await d.saveAs(f); const t = readFileSync(f, 'utf8');
    check(t.startsWith('BEGIN:VCALENDAR') && t.split('BEGIN:VEVENT').length === 4 && t.includes('RRULE:FREQ=DAILY;INTERVAL=21') && t.includes('SUMMARY:Water Monstera'), 'plant-watering: .ics has 3 repeating events');
  }
};
