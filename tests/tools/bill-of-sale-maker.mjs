// #T1845 Bill of sale maker
export const path = '/documents/bill-of-sale-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/bill-of-sale-maker/`); await page.waitForTimeout(500);
  const k = (s) => `.bos [data-k="${s}"]`;
  const doc = () => page.textContent('.bos .bos-doc');
  check((await page.textContent('.bos .bos-say')).includes('Type the price'), 'bos: blank form lists what is missing');
  await page.fill(k('seller.name'), 'Asha Rao'); await page.fill(k('buyer.name'), 'Ben Cole');
  await page.fill(k('year'), '2019'); await page.fill(k('make'), 'Honda'); await page.fill(k('model'), 'Civic');
  await page.fill(k('vin'), '1M8GDM9AXKP042788'); await page.fill(k('price'), '4500.50'); await page.fill(k('odo'), '81,200');
  await page.waitForTimeout(100);
  check((await page.textContent('.bos .bos-vin')).includes('check digit matches'), 'bos: valid VIN check digit matches');
  const d = await doc();
  check(d.includes('$4,500.50') && d.includes('Four Thousand Five Hundred Dollars and 50/100'), `bos: price and words (${d.slice(d.indexOf('Price'), d.indexOf('Price') + 120)})`);
  check(d.includes('2019 Honda Civic') && d.includes('81,200 miles') && d.includes('"as is"'), 'bos: vehicle details, odometer and as-is clause');
  check((await page.textContent('.bos .bos-say')).trim() === '', 'bos: no missing-field warnings when complete');
  await page.fill(k('vin'), '1M8GDM9A1KP042788'); await page.waitForTimeout(80);
  check((await page.textContent('.bos .bos-vin')).includes('should be X'), 'bos: wrong check digit explained');
  await page.fill(k('deposit'), '500'); await page.waitForTimeout(80);
  check((await doc()).includes('Balance paid at handover:') && (await doc()).includes('$4,000.50'), 'bos: deposit leaves balance 4,000.50');
  await page.fill(k('deposit'), '9000'); await page.waitForTimeout(80);
  check((await page.textContent('.bos .bos-say')).includes('deposit'), 'bos: deposit above price warns');
  await page.uncheck(k('asIs')); await page.check(k('witness')); await page.waitForTimeout(80);
  check(!(await doc()).includes('"as is"') && (await doc()).includes('Witness:'), 'bos: untick as-is, add witness line');
  await page.selectOption(k('kind'), 'item'); await page.fill(k('desc'), 'Oak dining table'); await page.waitForTimeout(80);
  check((await doc()).includes('Oak dining table') && !(await doc()).includes('VIN'), 'bos: item mode hides VIN');
  check(await page.isVisible('.bos .bos-dl'), 'bos: download buttons shown');
};
