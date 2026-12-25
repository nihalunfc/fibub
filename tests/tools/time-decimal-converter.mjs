// #T1422 Hours Converter
export const path = '/everyday/time-decimal-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/time-decimal-converter/`); await page.waitForTimeout(300);
  check(/8:45 = 8\.75 hours/.test(await page.textContent('.tdc .tdc-conv')), 'time-decimal-converter: 8:45 is 8.75 hours');
  await page.fill('.tdc [data-k=dec]', '7.4'); await page.waitForTimeout(100);
  check(await page.inputValue('.tdc [data-k=hm]') === '7:24', 'time-decimal-converter: 7.4 is 7:24');
  check(/Total 23:05/.test(await page.textContent('.tdc .tdc-sum')), 'time-decimal-converter: list adds to 23:05');
  check(/next day/.test(await page.textContent('.tdc .tdc-span')) && /8:00/.test(await page.textContent('.tdc .tdc-span')), 'time-decimal-converter: night shift over midnight');
  await page.fill('.tdc [data-k=done]', '60'); await page.waitForTimeout(100);
  check(/finishes around 12:00/.test(await page.textContent('.tdc .tdc-eta')), 'time-decimal-converter: ETA changes with progress');
};
