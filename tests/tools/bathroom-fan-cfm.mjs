// #T2152 Bathroom fan CFM
export const path = '/everyday/bathroom-fan-cfm/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bathroom-fan-cfm/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bfc .${s}`)).trim();
  check((await t('bfc-need')) === 'Fan: at least 60 CFM, so buy 70 CFM' && (await t('bfc-how')).includes('1 CFM per sq ft'), 'bathroom-fan-cfm: 60 sq ft -> 60 CFM, buy 70');
  check((await t('bfc-duct')).includes('Duct: use 5 in.'), 'bathroom-fan-cfm: 70 CFM at 700 fpm -> 5 in duct');
  check((await t('bfc-hood')).includes('at least 600 CFM') && (await t('bfc-hsay')).includes('250 CFM from width') && (await t('bfc-hsay')).includes('make-up air'), 'bathroom-fan-cfm: 30 in gas 60,000 BTU/h -> 600 CFM');
  await page.fill('.bfc [data-k="area"]', '120'); await page.fill('.bfc [data-k="tub"]', '1');
  check((await t('bfc-need')).startsWith('Fan: at least 150 CFM') && (await t('bfc-how')).includes('fixtures'), 'bathroom-fan-cfm: 120 sq ft + toilet, shower, tub -> 150 CFM');
  await page.fill('.bfc [data-k="area"]', '60'); await page.fill('.bfc [data-k="tub"]', '0'); await page.fill('.bfc [data-k="h"]', '10');
  check((await t('bfc-need')).startsWith('Fan: at least 80 CFM'), 'bathroom-fan-cfm: 10 ft ceiling uses 8 ACH -> 80 CFM');
  await page.selectOption('.bfc [data-k="kind"]', 'electric'); await page.fill('.bfc [data-k="wid"]', '36');
  check((await t('bfc-hood')).includes('at least 300 CFM'), 'bathroom-fan-cfm: 36 in electric -> 300 CFM');
  await page.fill('.bfc [data-k="area"]', '-4');
  check((await t('bfc-say')).includes('Type the floor area') && !(await page.textContent('.bfc')).includes('NaN'), 'bathroom-fan-cfm: negative area gives a message');
};
