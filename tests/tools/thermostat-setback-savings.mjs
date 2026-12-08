// #T2196 Thermostat setback
export const path = '/everyday/thermostat-setback-savings/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/thermostat-setback-savings/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.ts .${c}`)).trim();
  check((await t('ts-save')) === 'About 84 saved a year' && (await t('ts-pct')).startsWith('7% of the heating bill'), 'thermostat-setback: 7 F x 8 h on 1200 -> 7%, 84 a year');
  check((await t('ts-new')).includes('1,116'), 'thermostat-setback: new bill 1,116');
  await page.fill('.ts [data-k="d2"]', '5'); await page.fill('.ts [data-k="h2"]', '9');
  check((await t('ts-pct')).startsWith('12.6% ') && (await t('ts-say')).includes('101 degree-hours'), 'thermostat-setback: adding 5 F x 9 h -> 101 degree-hours, 12.6%');
  await page.fill('.ts [data-k="h2"]', '20');
  check((await t('ts-say')).includes('more than 24'), 'thermostat-setback: over 24 hours gives a message');
  await page.fill('.ts [data-k="d2"]', '0'); await page.fill('.ts [data-k="h2"]', '0');
  await page.selectOption('.ts [data-k="u"]', 'C');
  check((await page.inputValue('.ts [data-k="d1"]')) === '3.89' && (await page.inputValue('.ts [data-k="k"]')) === '1.8', 'thermostat-setback: switching to C converts degrees and the rule');
  await page.fill('.ts [data-k="d1"]', '4');
  check((await t('ts-pct')).startsWith('7.2% '), 'thermostat-setback: 4 C x 8 h at 1.8%/C -> 7.2%');
  await page.fill('.ts [data-k="bill"]', '-1');
  check((await t('ts-say')).includes('0 or more') && !(await page.textContent('.ts')).includes('NaN'), 'thermostat-setback: negative bill gives a message, no NaN');
};
