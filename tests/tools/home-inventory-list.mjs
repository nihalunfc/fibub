// #T1554 Home inventory list
import { readFileSync } from 'node:fs';
export const path = '/money/home-inventory-list/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/money/home-inventory-list/`); await page.waitForTimeout(400);
  const R = '.hl ';
  await page.selectOption(R + '.hl-currency', 'USD'); await page.waitForTimeout(100);
  const room = (n) => R + `.hl-rooms tr[data-room="${n}"]`;
  check((await page.textContent(room('Living room') + ' td:nth-child(3)')) === '$2,000.00' && (await page.textContent(room('Living room') + ' td:nth-child(2)')) === '2', 'home-inventory-list: living room 800 + 1200 = $2,000.00, 2 items');
  check((await page.textContent(R + '.hl-grand')) === '$2,900.00', 'home-inventory-list: grand total 2,900');
  check((await page.textContent(R + '.hl-rooms tr:first-child td:first-child')) === 'Living room', 'home-inventory-list: biggest room listed first');
  await page.click(R + '.hl-add'); await page.waitForTimeout(100);
  await page.fill(R + '.hl-item:last-child [data-f=name]', 'Laptop'); await page.fill(R + '.hl-item:last-child [data-f=room]', 'study'); await page.fill(R + '.hl-item:last-child [data-f=value]', '1,050.50');
  check((await page.textContent(R + '.hl-grand')) === '$3,950.50' && (await page.locator(R + '.hl-rooms tr').count()) === 3, 'home-inventory-list: add laptop 1,050.50 -> 3,950.50 in 3 rooms');
  await page.fill(R + '.hl-item:last-child [data-f=value]', '-5');
  check((await page.textContent(R + '.hl-grand')) === '$2,900.00' && !(await page.textContent(R)).includes('NaN'), 'home-inventory-list: a negative value counts as 0, no NaN');
  await page.fill(R + '.hl-item:last-child [data-f=value]', 'abc');
  check((await page.textContent(R + '.hl-say')).includes('no value yet'), 'home-inventory-list: blank value is flagged');
  check((await page.evaluate(() => localStorage.getItem('fibub-home-inventory-v1'))) === null, 'home-inventory-list: nothing stored by default');
  await page.check(R + '.hl-remember'); await page.waitForTimeout(50);
  check((await page.evaluate(() => localStorage.getItem('fibub-home-inventory-v1'))) !== null, 'home-inventory-list: ticking remember stores');
  await page.click(R + '.hl-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-home-inventory-v1'))) === null, 'home-inventory-list: Clear removes it');
  if (OUT) {
    await page.fill(R + '.hl-item:last-child [data-f=serial]', '=SUM(1)');
    const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.hl-csv')]); const f = OUT + 'inv.csv'; await d.saveAs(f); const t = readFileSync(f, 'utf8');
    check(t.startsWith('Room,Item,Purchase date,Value,Serial number,Notes') && t.includes("'=SUM(1)") && t.includes('Living room,Sofa,2022-05-10,1200'), 'home-inventory-list: CSV has the columns and guards formulas');
  }
};
