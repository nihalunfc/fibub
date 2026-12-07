// #T1213 Insulation calculator
export const path = '/everyday/insulation-calculator/';
export default async ({ page, check, BASE }) => {
  // Pure maths, no browser (copied from Tool.astro: RSI, R per inch x thickness / 25.4, U = RSI / R). New with the article
  // insulated-concrete-block-bahrain-r-value-plaster-adds-more-than-series-sum (Modi et al. 2024, doi:10.3390/buildings14072012).
  const RSI = 5.678263, IN = 25.4, rOf = (m, t) => (m[2] !== null ? m[2] : (m[1] * t) / IN);
  const block = ['block', 0, 0.9124 * RSI], plaster = ['plaster', (IN / 1000 / 0.08) * RSI, null];
  const Rb = rOf(block, 0), Rp = rOf(plaster, 25) + rOf(plaster, 25);
  check(Math.abs(RSI / Rb - 1.096) < 0.0005 && Math.abs(Rp / RSI - 0.625) < 1e-9 && Math.abs((Rb + Rp) / RSI - 1.5374) < 1e-4, 'insulation-calculator: block R 0.9124 -> U 1.096; 2 x 25 mm at k 0.08 adds 0.625 -> 1.537');
  await page.goto(`${BASE}/everyday/insulation-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.in .${s}`)).trim();
  check((await t('in-r')) === 'R 13.11 (RSI 2.31)' && (await t('in-u')).startsWith('U-value: 0.433 W/m²K'), 'insulation-calculator: wall layers sum to R 13.11, RSI 2.31, U 0.433');
  check((await t('in-new')).startsWith('With the added insulation: R 22.96 (RSI 4.04), U 0.247') , 'insulation-calculator: +50 mm XPS adds R 9.84 -> 22.96');
  check((await t('in-loss')).includes('1,559 kWh a year now, 890 kWh') && (await t('in-save')).includes('668 kWh of heat = 89 in fuel'), 'insulation-calculator: 1,559 -> 890 kWh, saving 668 kWh = 89');
  await page.selectOption('.in [data-k="zone"]', '6');
  check((await t('in-rec')).includes('R49 to R60'), 'insulation-calculator: zone 6 target R49 to R60');
  await page.selectOption('.in [data-k="pre"]', 'attic');
  check((await t('in-r')).startsWith('R 2'), 'insulation-calculator: attic preset (150 mm cellulose) gives R above 20');
  await page.selectOption('.in [data-k="u"]', 'i');
  check((await page.inputValue('.in [data-k="area"]')) === '538.2' && (await t('in-r')).startsWith('R 2'), 'insulation-calculator: imperial converts 50 m2 to 538.2 sq ft, same R');
  await page.fill('.in [data-k="area"]', '0');
  check((await t('in-say')).includes('area more than 0') && !(await page.textContent('.in')).includes('NaN'), 'insulation-calculator: zero area gives a message');
  await page.selectOption('.in [data-k="pre"]', 'blank');
  check((await t('in-say')).includes('at least one layer'), 'insulation-calculator: empty list gives a message');
};
