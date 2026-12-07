// #T1470 Annuity or lump sum
export const path = '/money/annuity-vs-lump-sum/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/annuity-vs-lump-sum/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.innerText(`.al .${c}`)).trim();
  check((await t('al-pv')).includes('152,943'), 'annuity-vs-lump-sum: PV 152,943');
  check((await t('al-verdict')).includes('annuity looks better'), 'annuity-vs-lump-sum: annuity better at 150,000');
  check((await t('al-last')).includes('19.4 years') && (await t('al-be')).includes('84.4'), 'annuity-vs-lump-sum: lasts 19.4 years, break-even age 84.4');
  await page.fill('.al .al-lump', '170000');
  check((await t('al-verdict')).includes('lump sum looks better'), 'annuity-vs-lump-sum: bigger lump sum wins');
  await page.fill('.al .al-pay', '0');
  check((await t('al-verdict')).includes('Enter the monthly payment'), 'annuity-vs-lump-sum: asks for a payment');
  check(!(await page.textContent('.al')).includes('NaN'), 'annuity-vs-lump-sum: no NaN');
};
