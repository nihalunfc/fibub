// #T2146 hCG calculator
export const path = '/everyday/hcg-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hcg-calculator/`); await page.waitForTimeout(300);
  const say = async () => (await page.textContent('.hc .hc-say')).trim();
  check((await say()).includes('about 45.3 hours'), 'hcg-calculator: 1200 -> 2500 in 48 h doubles in 45.3 h');
  check((await page.textContent('.hc .hc-out')).includes('up 108.3% in 48 hours'), 'hcg-calculator: 108.3% rise');
  await page.fill('.hc [data-k="h"]', '36');
  check((await page.textContent('.hc .hc-out')).includes('166.1%'), 'hcg-calculator: 36 h gap worked out to 48 h is 166.1%');
  await page.fill('.hc [data-k="b"]', '600');
  check((await say()).includes('lower: down 50%') && (await say()).includes('halving time'), 'hcg-calculator: a fall shows halving time');
  await page.fill('.hc [data-k="a"]', '0');
  check((await say()).includes('above 0') && !(await page.textContent('.hc')).includes('NaN'), 'hcg-calculator: first result 0 gives a message, no NaN');
};
