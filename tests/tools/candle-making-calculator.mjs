// #T1794 Candle making calculator
import { candle, cylinderMl } from '../../src/lib/everyday/candle-making-calculator.ts';
export const path = '/everyday/candle-making-calculator/';
export default async ({ page, check, BASE }) => {
  const c = candle({ ml: 250, fillPct: 90, dens: 0.86, foPct: 8, count: 6, wastePct: 10 });
  check(Math.abs(c.blendG - 193.5) < 1e-9 && Math.abs(c.totalWaxG - 1182.5) < 1e-6 && Math.abs(c.totalFoG - 94.6) < 1e-6, 'candle-making-calculator: 6 x 250 ml, 90%, soy, 8% -> 1,182.5 g wax, 94.6 g fragrance');
  check(Math.abs(c.waxG + c.foG - c.blendG) < 1e-9 && Math.abs(c.foG / c.waxG - 0.08) < 1e-12, 'candle-making-calculator: wax + fragrance = blend, fragrance is 8% of wax');
  check(Math.abs(cylinderMl(8, 8) - 402.12) < 0.01, 'candle-making-calculator: 8 cm wide x 8 cm = 402.1 ml');
  check(candle({ ml: 0, fillPct: 90, dens: 0.86, foPct: 8, count: 1, wastePct: 0 }) === null && candle({ ml: 100, fillPct: 120, dens: 0.86, foPct: 8, count: 1, wastePct: 0 }) === null, 'candle-making-calculator: zero volume and 120% fill give no answer');
  await page.goto(`${BASE}/everyday/candle-making-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cmc .${s}`)).trim();
  check((await t('cmc-wax')).includes('1,183 g') && (await t('cmc-fo')).includes('94.6 g'), 'candle-making-calculator: page shows 1,183 g wax and 94.6 g fragrance');
  await page.selectOption('.cmc [data-k="wax"]', 'beeswax');
  check((await page.inputValue('.cmc [data-k="dens"]')) === '0.96' && (await t('cmc-wax')).includes('1,320 g'), 'candle-making-calculator: beeswax sets density 0.96 and 1,320 g');
  await page.selectOption('.cmc [data-k="mode"]', 'dim'); await page.fill('.cmc [data-k="count"]', '1');
  check((await t('cmc-wick')).includes('8 cm'), 'candle-making-calculator: round container shows its width for the wick');
  await page.fill('.cmc [data-k="ht"]', '-2');
  check((await t('cmc-say')).includes('more than 0') && !(await page.textContent('.cmc')).includes('NaN'), 'candle-making-calculator: negative height gives a message, no NaN');
};
