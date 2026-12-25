// #T1854 Car seat stage
export const path = '/everyday/car-seat-stage/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/car-seat-stage/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cs .${s}`)).trim();
  const set = async (y, m, kg, cm) => { await page.fill('.cs [data-k="y"]', y); await page.fill('.cs [data-k="m"]', m); await page.fill('.cs [data-k="kg"]', kg); await page.fill('.cs [data-k="cm"]', cm); };
  check((await t('cs-stage')) === 'Forward-facing seat with harness' && (await t('cs-src')).includes('Transport Canada'), 'car-seat-stage: Canada 2.5 years 13 kg -> forward-facing, Transport Canada source');
  await page.selectOption('.cs [data-k="country"]', 'us');
  check((await t('cs-stage')) === 'Rear-facing seat' && (await t('cs-src')).includes('NHTSA'), 'car-seat-stage: US 2.5 years -> rear-facing (NHTSA)');
  await page.selectOption('.cs [data-k="country"]', 'uk'); await set('5', '0', '20', '110');
  check((await t('cs-stage')) === 'Booster seat' && (await t('cs-rule')).includes('135 cm'), 'car-seat-stage: UK 5 years 20 kg -> booster, 135 cm rule');
  await set('0', '10', '9', '72');
  check((await t('cs-stage')) === 'Rear-facing seat', 'car-seat-stage: UK 10 months -> rear-facing');
  await set('12', '0', '45', '150');
  check((await t('cs-stage')) === 'Adult seat belt', 'car-seat-stage: UK 12 years -> seat belt');
  await page.selectOption('.cs [data-k="country"]', 'in');
  check((await t('cs-src')).includes('not re-opened') && (await page.textContent('.cs-fine')).includes('check local law'), 'car-seat-stage: India shows not re-opened; local law warning');
  await set('-1', '0', '0', '0');
  check((await t('cs-stage')) === 'Check the numbers' && !(await page.textContent('.cs')).includes('NaN'), 'car-seat-stage: bad numbers give a message, no NaN');
  await page.selectOption('.cs [data-k="country"]', 'ca'); await set('2', '6', '13', '90'); await page.selectOption('.cs [data-k="units"]', 'imp');
  check((await page.inputValue('.cs [data-k="kg"]')) === '28.7' && (await t('cs-stage')) === 'Forward-facing seat with harness', 'car-seat-stage: 13 kg shows 28.7 lb, same answer');
};
