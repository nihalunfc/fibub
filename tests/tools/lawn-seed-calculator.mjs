// #T1223 Lawn seed calculator
import { productFor, seedNeeded, LB_1000_TO_KG_100M2, SQFT_PER_M2 } from '../../src/lib/everyday/lawn-seed-calculator.ts';
export const path = '/everyday/lawn-seed-calculator/';
export default async ({ page, check, BASE }) => {
  check(seedNeeded(2000, 2.5) === 5 && productFor(2, 1, 20) === 10, 'lawn-seed-calculator: maths 2000 sq ft x 2.5 = 5 lb; 2 lb N at 20% = 10 lb');
  check(0.5 / LB_1000_TO_KG_100M2 > 1, 'lawn-seed-calculator: 0.5 kg N per 100 m2 is just over 1 lb per 1000 sq ft, so metric warns on kg, not on the converted lb');
  // Moran et al. (2025) groundcover trial, one hectare in metric as the page converts it (blog: groundcover-seed-rate-22-4-kg-ha-dap-potash-fertiliser-check)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const seedKg = (m2, kg100) => seedNeeded(m2 * SQFT_PER_M2, kg100 / LB_1000_TO_KG_100M2) * 0.45359237;
  const prodKg = (m2, kgN100, nP) => productFor((m2 * SQFT_PER_M2) / 1000, kgN100 / LB_1000_TO_KG_100M2, nP) * 0.45359237;
  check(near(seedKg(10000, 0.224), 22.4, 0.001), 'lawn-seed-calculator: 0.224 kg per 100 m2 over 10,000 m2 = 22.4 kg of seed');
  check(near(prodKg(10000, 0.263, 18), 146.11, 0.005) && near(prodKg(10000, 0.263, 18) * 0.46, 67.2, 0.05) && near(prodKg(10000, 0.437, 18), 242.78, 0.005) && near(prodKg(10000, 0.437, 18) * 0.46, 112, 0.5), 'lawn-seed-calculator: DAP 18-46-0 for 26.3 / 43.7 kg N per ha = 146.11 / 242.78 kg, carrying the paper\'s 67.2 / 112 kg P2O5');
  check(near(prodKg(10000, 0.28, 46), 60.87, 0.005), 'lawn-seed-calculator: 28 kg N per ha as urea 46-0-0 = 60.87 kg');
  if (!page) return;
  await page.goto(`${BASE}/everyday/lawn-seed-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.lw .${c}`)).trim();
  check((await t('lw-seed')) === 'Seed: about 5 lb' && (await t('lw-work')).includes('1 bag of 5 lb'), 'lawn-seed-calculator: 2000 sq ft bluegrass new = 5 lb, 1 bag');
  check((await t('lw-fert')) === 'Fertiliser: about 10 lb' && (await t('lw-fwork')).includes('1 bag of 20 lb'), 'lawn-seed-calculator: 20-5-10 at 1 lb N = 10 lb product');
  await page.selectOption('.lw [data-k="grass"]', 'tall-fescue');
  check((await t('lw-seed')) === 'Seed: about 14 lb' && (await t('lw-work')).includes('3 bags'), 'lawn-seed-calculator: tall fescue 7 lb/1000 = 14 lb, 3 bags');
  await page.selectOption('.lw [data-k="job"]', 'over');
  check((await t('lw-seed')) === 'Seed: about 10 lb', 'lawn-seed-calculator: overseed tall fescue 5 lb/1000 = 10 lb');
  await page.fill('.lw [data-k="tn"]', '2');
  check((await t('lw-fwarn')).includes('more than 1 lb'), 'lawn-seed-calculator: 2 lb N warns');
  await page.selectOption('.lw [data-k="units"]', 'm');
  check((await t('lw-fwarn')) === '', 'lawn-seed-calculator: metric default 0.5 kg N per 100 m2 gives no over-limit warning');
  await page.fill('.lw [data-k="area"]', '100'); await page.fill('.lw [data-k="rate"]', '2'); await page.fill('.lw [data-k="tn"]', '1');
  check((await t('lw-seed')) === 'Seed: about 2 kg' && (await t('lw-fert')) === 'Fertiliser: about 5 kg' && (await t('lw-fwarn')).includes('more than 1 lb'), 'lawn-seed-calculator: metric 100 m2 at 2 kg/100 m2 = 2 kg; 1 kg N at 20% = 5 kg');
  await page.fill('.lw [data-k="area"]', '0');
  check((await t('lw-seed')).includes('more than 0') && !(await page.textContent('.lw')).includes('NaN'), 'lawn-seed-calculator: zero area gives a message, no NaN');
};
