// #T2003 HELOC calculator
export const path = '/money/heloc-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/heloc-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.hc ${s}`)).trim();
  const set = (k, v) => page.fill(`.hc [data-k="${k}"]`, v);
  check((await t('.hc-big')) === 'You could borrow up to about 180,000', 'heloc-calculator: 600,000 x 80% - 300,000 = 180,000');
  check((await t('.hc-rows')).includes('1,200.00'), 'heloc-calculator: interest-only 180,000 x 8% / 12 = 1,200');
  await set('draw', '50000');
  check((await t('.hc-rows')).includes('333.33') && (await t('.hc-rows')).includes('50,000'), 'heloc-calculator: draw 50,000 -> 333.33 a month');
  await set('mort', '100000'); await page.selectOption('.hc [data-k="preset"]', 'ca');
  check((await t('.hc-big')).includes('380,000') && (await t('.hc-rows')).includes('Limit appliedcombined limit'), 'heloc-calculator: Canada, owing 100,000: 65% x 600,000 = 390,000 vs 380,000 combined');
  await set('value', '800000');
  check((await t('.hc-big')).includes('520,000') && (await t('.hc-rows')).includes('Limit appliedHELOC-only limit'), 'heloc-calculator: Canada 800,000 home owing 100,000: 65% cap 520,000 binds (combined 540,000)');
  await set('draw', '600000');
  check((await t('.hc-warn')).includes('more than the limit'), 'heloc-calculator: draw above limit warns');
  await set('mort', '700000'); await set('draw', '');
  check((await t('.hc-big')).includes('no room') && !(await t('')).includes('NaN'), 'heloc-calculator: mortgage above 80% leaves no room, no NaN');
  await set('value', '0');
  check((await t('.hc-warn')).includes('home value'), 'heloc-calculator: zero value gives a message');
};
