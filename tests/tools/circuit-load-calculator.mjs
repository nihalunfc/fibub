// #T1214 Circuit load calculator
export const path = '/everyday/circuit-load-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/circuit-load-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.clc .${s}`)).trim();
  // Example: microwave 1200 W + LED 100 W continuous on 15 A at 120 V: (100*1.25+1200)/120 = 11.04 A
  check((await t('clc-out')) === 'OK: 1,300 W (10.8 A) on a 15 A breaker', 'circuit-load-calculator: example 1,300 W is OK on 15 A');
  check((await t('clc-head')).includes('Headroom: about 4 A') && (await t('clc-head')).includes('475 W') && (await t('clc-head')).includes('380 W'), 'circuit-load-calculator: headroom 475 W short-use, 380 W continuous');
  check((await t('clc-fit')).includes('Would trip the breaker: Space heater'), 'circuit-load-calculator: space heater would trip it');
  await page.locator('.clc-item').nth(1).locator('input[type=checkbox]').first().check();
  check((await t('clc-out')).startsWith('Too much: 2,800 W (23.3 A)'), 'circuit-load-calculator: heater on -> too much, 23.3 A');
  await page.selectOption('.clc [data-k="v"]', '230');
  check((await page.inputValue('.clc [data-k="b"]')) === '15' || (await page.inputValue('.clc [data-k="b"]')) === '16', 'circuit-load-calculator: 230 V offers 16 A');
  check((await t('clc-out')).startsWith('OK: 2,800 W (12.2 A) on a 16 A breaker'), 'circuit-load-calculator: 230 V, 16 A -> 12.2 A is OK');
  await page.selectOption('.clc [data-k="rule"]', 'full');
  check((await t('clc-work')).includes('× 1 +') && (await t('clc-out')).startsWith('OK'), 'circuit-load-calculator: 100% rule uses factor 1');
  await page.fill('.clc [data-k="cw"]', '-5'); await page.click('.clc .clc-add');
  check((await t('clc-out')).includes('above 0'), 'circuit-load-calculator: negative rating gives a message');
  await page.click('.clc .clc-clear');
  check((await t('clc-out')).includes('at least one') && !(await page.textContent('.clc')).includes('NaN'), 'circuit-load-calculator: empty list gives a message, no NaN');
};
