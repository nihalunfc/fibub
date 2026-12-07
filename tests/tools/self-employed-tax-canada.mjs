// #T1182 self-employed-tax-canada
export const path = '/money/self-employed-tax-canada/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/self-employed-tax-canada/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check(a.includes('$22,126.47') && a.includes('$13,233.57') && a.includes('$8,892.90'), 'self-employed-tax-canada: Ontario 80k owes 22,126.47 = 13,233.57 tax + 8,892.90 CPP');
  check(a.includes('$5,531.62') && a.includes('15 September 2026'), 'self-employed-tax-canada: four instalments of 5,531.62 with dates');
  check(a.includes('$5,373.45'), 'self-employed-tax-canada: CPP deduction 5,373.45');
  await set('net', '3000');
  check((await all()).includes('No instalments needed') && !(await all()).includes('NaN'), 'self-employed-tax-canada: small income needs no instalments');
  await set('net', '-5');
  check((await line()).includes('Type your net business income'), 'self-employed-tax-canada: negative gives a message');
  await set('net', '200000'); await page.selectOption('.mc [data-k="prov"]', 'AB'); await page.waitForTimeout(80);
  check((await all()).includes('$9,292.90'), 'self-employed-tax-canada: maximum CPP and CPP2 is 9,292.90 at 200k');
};
