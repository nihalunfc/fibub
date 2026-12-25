// #T2019 UK ISA calculator
export const path = '/money/uk-isa-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/uk-isa-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.isa .${s}`)).trim();
  const k = (n, v) => page.fill(`.isa [data-k="${n}"]`, v);
  check((await t('isa-big')) === '£194,453 after 10 years', 'uk-isa-calculator: defaults -> £194,453 after 10 years');
  check((await t('isa-notes')).includes('£140,000') && (await t('isa-notes')).includes('£10,000 of Lifetime ISA bonus'), 'uk-isa-calculator: paid in 140,000, bonus 10,000');
  await k('cashYear', '0'); await k('stocksYear', '0'); await k('cashRate', '0'); await k('lisaRate', '0'); await k('lisaYear', '4000');
  check((await t('isa-big')) === '£50,000 after 10 years' && (await t('isa-notes')).includes('£37,500'), 'uk-isa-calculator: 4,000 a year for 10 years at 0% -> 50,000, 37,500 after the 25% charge');
  await k('lisaYear', '5000');
  check((await t('isa-big')) === '£50,000 after 10 years' && (await t('isa-notes')).includes('limit is GBP 4,000'), 'uk-isa-calculator: Lifetime ISA over 4,000 is capped and warned');
  await k('lisaYear', '4000'); await k('stocksYear', '18000');
  check((await t('isa-notes')).includes('over the GBP 20,000 ISA allowance'), 'uk-isa-calculator: over 20,000 allowance warns');
  await k('age', '45'); await k('stocksYear', '0');
  check((await t('isa-notes')).includes('stop at 50') && (await t('isa-big')) === '£25,000 after 10 years', 'uk-isa-calculator: age 45 -> Lifetime ISA payments stop at 50 (5 years = 25,000)');
  await k('years', '0');
  check((await t('isa-say')).includes('how many years') && !(await page.textContent('.isa')).includes('NaN'), 'uk-isa-calculator: 0 years gives a message, no NaN');
  await k('years', '10'); await k('cashYear', '-5');
  check((await t('isa-say')).includes('cannot be negative'), 'uk-isa-calculator: negative amount gives a message');
};
