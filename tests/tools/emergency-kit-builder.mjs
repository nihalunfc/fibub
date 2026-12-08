// #T2244 Emergency kit builder
export const path = '/everyday/emergency-kit-builder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/emergency-kit-builder/`); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => { d.open = true; }));
  const t = async (s) => (await page.textContent(`.ek .${s}`)).trim();
  // Canada: 3 people x 4 L x 3 days = 36 L; 3 x 3 x 3 = 27 meals
  check((await t('ek-big')) === '36 litres of water and 27 meals' && (await t('ek-mean')).includes('9.5 US gallons') && (await t('ek-mean')).includes('24 bottles'), 'emergency-kit: Canada 2 adults + 1 child, 3 days = 36 L, 27 meals');
  check((await t('ek-rule')).includes('4 litres') && (await t('ek-rule')).includes('Check the official source'), 'emergency-kit: shows the rule and check the official source');
  await page.selectOption('.ek [data-k="region"]', 'uk');
  check((await t('ek-big')).startsWith('27 litres'), 'emergency-kit: UK 3 L x 3 x 3 = 27 L');
  await page.selectOption('.ek [data-k="region"]', 'us');
  await page.fill('.ek [data-k="infants"]', '1'); await page.fill('.ek [data-k="pets"]', '1');
  check((await t('ek-big')).startsWith('48.4 litres') && (await page.textContent('.ek .ek-list')).includes('Nappies (diapers): 24'), 'emergency-kit: US with baby and dog = 48.4 L, 24 nappies');
  check((await page.textContent('.ek .ek-list')).includes('Pet food: 3 pet-days'), 'emergency-kit: pet food added');
  await page.fill('.ek [data-k="days"]', '0');
  check((await t('ek-big')).includes('from 1 to 30') && !(await page.textContent('.ek')).includes('NaN'), 'emergency-kit: 0 days gives a message');
  await page.fill('.ek [data-k="days"]', '3');
  await page.click('.ek .ek-list li >> nth=0 >> input');
  check((await t('ek-prog')).startsWith('1 of '), 'emergency-kit: ticking counts as packed');
  check((await page.evaluate(() => localStorage.getItem('fibub-emergency-kit-v1'))) === null, 'emergency-kit: nothing stored until the box is ticked');
  await page.check('.ek [data-k="keep"]');
  await page.reload(); await page.waitForTimeout(400);
  check((await page.inputValue('.ek [data-k="region"]')) === 'us' && (await t('ek-prog')).startsWith('1 of '), 'emergency-kit: kept household and tick are back after reload');
  await page.click('.ek .ek-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-emergency-kit-v1'))) === null && (await t('ek-big')).startsWith('36 litres'), 'emergency-kit: Clear removes it');
};
