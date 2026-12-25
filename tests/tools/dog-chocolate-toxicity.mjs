// #T1849 Dog chocolate toxicity
export const path = '/everyday/dog-chocolate-toxicity/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dog-chocolate-toxicity/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dct .${s}`)).trim();
  // milk 64 mg/oz: 50 g = 1.7637 oz x 64 = 112.9 mg / 10 kg = 11.3 mg/kg
  check((await t('dct-dose')) === 'About 11.3 mg per kg of your dog' && (await t('dct-band')) === 'Below the first reported level', 'dog-chocolate-toxicity: 50 g milk, 10 kg -> 11.3 mg/kg');
  check((await page.textContent('.dct-alert')).includes('Call your vet or a pet poison line now') && (await t('dct-text')).includes('Call your vet or a pet poison line now'), 'dog-chocolate-toxicity: call-the-vet box always shown');
  check(!/\bsafe\b/i.test((await t('dct-text')).replace('not a safe level', '')), 'dog-chocolate-toxicity: result never says safe');
  await page.selectOption('.dct [data-k="t"]', 'baking'); // 440: 50 g -> 776 mg / 10 = 77.6
  check((await t('dct-dose')) === 'About 77.6 mg per kg of your dog' && (await t('dct-band')) === 'Seizures possible', 'dog-chocolate-toxicity: baking chocolate 77.6 mg/kg, seizures band');
  await page.selectOption('.dct [data-k="wu"]', 'lb'); await page.fill('.dct [data-k="w"]', '22'); // 9.98 kg
  check((await t('dct-work')).includes('9.98') || (await t('dct-work')).includes('10 kg') || (await t('dct-work')).includes('10.0'), 'dog-chocolate-toxicity: pounds converted');
  await page.selectOption('.dct [data-k="t"]', 'dark'); await page.selectOption('.dct [data-k="wu"]', 'kg'); await page.fill('.dct [data-k="w"]', '10'); await page.selectOption('.dct [data-k="au"]', 'oz'); await page.fill('.dct [data-k="a"]', '1');
  // 160 mg / 10 kg = 16 -> below first level
  check((await t('dct-dose')) === 'About 16 mg per kg of your dog', 'dog-chocolate-toxicity: 1 oz dark, 10 kg -> 16 mg/kg');
  await page.fill('.dct [data-k="w"]', '0');
  check((await t('dct-text')).includes('more than 0') && !(await page.textContent('.dct')).includes('NaN'), 'dog-chocolate-toxicity: zero weight message');
  await page.fill('.dct [data-k="w"]', '10'); await page.fill('.dct [data-k="a"]', '0');
  check((await t('dct-dose')) === 'About 0 mg per kg of your dog' && (await t('dct-text')).includes('Call your vet'), 'dog-chocolate-toxicity: zero eaten still shows the call box');
};
