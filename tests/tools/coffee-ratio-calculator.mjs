// #T1231 Coffee ratio calculator
import { calc, strength } from '../../src/lib/everyday/coffee-ratio-calculator.ts';
export const path = '/everyday/coffee-ratio-calculator/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Batali et al. (2022) cold brew at 1:5 (blog: cold-brew-coffee-1-to-5-extraction-yield-19-6-percent-brew-ratio-check)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const c5 = calc({ method: 'cold', ratio: 5, mode: 'coffee', value: 100, cupMl: 240 });
  check(c5.water === 500 && c5.perL === 200 && c5.strength.startsWith('stronger than the SCA Golden Cup (200 g'), 'coffee-ratio-calculator: 100 g at 1:5 -> 500 ml, 200 g per litre, stronger than SCA');
  const pe = (tds) => (tds / (1 - tds)) * 5 * 100; // the paper's Equation (1), TDS as a fraction
  check(near(pe(0.0427), 22.28, 0.03) && near(pe(0.0398), 20.74, 0.03) && near(pe(0.0376), 19.55, 0.03), 'coffee-ratio-calculator: Equation (1) on TDS 4.27/3.98/3.76 % at ratio 5 gives the printed extractions 22.28/20.74/19.55 % within rounding');
  check(strength(17.6).startsWith('within 10% of the SCA Golden Cup (57 g') && strength(15.4).startsWith('stronger than the SCA Golden Cup (65 g'), 'coffee-ratio-calculator: hot brew diluted to 1.25 % TDS (1:17.6) is within 10 % of SCA, fridge brew (1:15.4) stronger');
  if (!page) return;
  await page.goto(`${BASE}/everyday/coffee-ratio-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cof .${s}`)).trim();
  check((await t('cof-big')) === '20 g coffee + 320 ml water' && (await t('cof-str')).includes('stronger than the SCA Golden Cup (63 g per litre'), 'coffee-ratio-calculator: pour-over 1:16, 20 g -> 320 ml, 63 g/L is stronger than SCA 55');
  await page.selectOption('.cof [data-k="mode"]', 'cups'); await page.fill('.cof [data-k="v"]', '2');
  check((await t('cof-big')) === '30 g coffee + 480 ml water', 'coffee-ratio-calculator: 2 cups of 240 ml at 1:16 -> 30 g + 480 ml');
  await page.selectOption('.cof [data-k="m"]', 'espresso'); await page.selectOption('.cof [data-k="mode"]', 'coffee'); await page.fill('.cof [data-k="v"]', '18');
  check((await t('cof-big')) === '18 g coffee + 36 ml water' && (await t('cof-str')).includes('classic espresso') && (await t('cof-time')).includes('25 to 35'), 'coffee-ratio-calculator: espresso 18 g at 1:2 -> 36 ml, classic, 25-35 s');
  await page.selectOption('.cof [data-k="m"]', 'cold');
  check((await page.inputValue('.cof [data-k="r"]')) === '8' && (await t('cof-big')).includes('144 ml'), 'coffee-ratio-calculator: cold brew sets 1:8 -> 144 ml');
  await page.fill('.cof [data-k="r"]', '18.18'); await page.selectOption('.cof [data-k="m"]', 'pour'); await page.fill('.cof [data-k="r"]', '18.18');
  check((await t('cof-str')).includes('within 10% of the SCA Golden Cup (55 g'), 'coffee-ratio-calculator: 1:18.18 matches SCA 55 g/L');
  await page.fill('.cof [data-k="v"]', '0');
  check((await t('cof-say')).includes('more than 0') && !(await page.textContent('.cof')).includes('NaN'), 'coffee-ratio-calculator: zero gives a message, no NaN');
};
