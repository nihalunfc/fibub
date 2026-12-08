// #T2037 home-loan-eligibility
export const path = '/money/home-loan-eligibility/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/home-loan-eligibility/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  check(a.includes('₹46.09 lakh') && a.includes('₹40,000'), 'home-loan-eligibility: 1,00,000 income, 10,000 EMIs, FOIR 50%, 8.5%, 20 years gives EMI 40,000 and 46.09 lakh');
  await set('co', '50,000');
  check((await all()).includes('₹65,000') && (await all()).includes('Without the co-applicant'), 'home-loan-eligibility: co-applicant raises the EMI room to 65,000');
  await set('co', '0'); await set('existing', '60,000');
  check((await all()).includes('no room'), 'home-loan-eligibility: EMIs above FOIR leave no room');
  await set('existing', '10,000'); await set('price', '50,00,000'); await set('ltv', '80');
  check((await all()).includes('₹40 lakh') || (await all()).includes('only ₹40 lakh'), 'home-loan-eligibility: price 50 lakh at 80% caps the loan at 40 lakh');
  await set('foir', '0');
  check((await all()).includes('between 1 and 100') && !(await all()).includes('NaN'), 'home-loan-eligibility: FOIR 0 gives a message');
  await set('foir', '50'); await set('income', '');
  check((await all()).includes('Type your monthly') && !(await all()).includes('NaN'), 'home-loan-eligibility: blank income gives a message');
};
