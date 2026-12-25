// #T1267 EV charging calculator
export const path = '/vehicles/ev-charging-calculator/';
import { ev, fmtTime } from '../../src/lib/everyday/ev-charging-calculator.ts';
export default async ({ page, check, BASE }) => {
  // Pure maths, no browser. New with the article ev-ac-charging-losses-kia-e-niro-vw-e-up-single-vs-three-phase
  // (Reick et al. 2021, doi:10.3390/vehicles3040043): Kia e-Niro 64 kWh, 16.9 kWh/100 km, 12.79 % (11 kW) and 20.42 % (2.3 kW) losses.
  const kia = ev({ battery: 64, start: 10, target: 80, kw: 11, loss: 12.79, taper: false, home: 1, pub: 1, eff: 16.9, petrolPrice: 0, lPer100: 0 });
  const kia1 = ev({ battery: 64, start: 10, target: 80, kw: 2.3, loss: 20.42, taper: false, home: 1, pub: 1, eff: 16.9, petrolPrice: 0, lPer100: 0 });
  const full = ev({ battery: 64, start: 0, target: 100, kw: 11, loss: 12.79, taper: false, home: 1, pub: 1, eff: 16.9, petrolPrice: 0, lPer100: 0 });
  check(Math.abs(kia.evHome100 - 19.379) < 0.001 && Math.abs(full.rangeKm - 378.7) < 0.05, 'ev-charging-calculator: Kia 16.9 kWh/100 km with 12.79 % losses -> 19.38 from the grid, 378.7 km range');
  check(fmtTime(kia.hours) === '4 h 40 min' && fmtTime(kia1.hours) === '24 h 29 min' && Math.abs(kia1.grid - 56.30) < 0.005, 'ev-charging-calculator: 10-80 % of 64 kWh: 4 h 40 min at 11 kW, 24 h 29 min and 56.30 kWh at 2.3 kW');
  await page.goto(`${BASE}/vehicles/ev-charging-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.evc .evc-${s}`)).trim();
  check((await t('main')).startsWith('About 5 h 24 min') && (await t('energy')).includes('36.0 kWh') && (await t('energy')).includes('40.0 kWh'), 'ev-charging-calculator: 60 kWh 20-80% at 7.4 kW, 10% losses -> 5 h 24 min, 36 kWh, 40 kWh grid');
  check((await t('cost')).includes('6.00 at home') && (await t('cost')).includes('18.00 at a public'), 'ev-charging-calculator: 6.00 home, 18.00 public');
  check((await t('per')).includes('2.67 electric at home') && (await t('per')).includes('8.00 electric public') && (await t('per')).includes('10.50 petrol'), 'ev-charging-calculator: per 100 km 2.67 / 8.00 / 10.50');
  check((await t('energy')).includes('225 km'), 'ev-charging-calculator: 36 kWh at 16 kWh/100 km = 225 km');
  await page.selectOption('.evc [data-k="ch"]', '150|1'); await page.fill('.evc [data-k="t"]', '100');
  check((await t('main')).startsWith('About 32 min'), 'ev-charging-calculator: DC 150 kW 20-100% with taper -> 32 min');
  await page.fill('.evc [data-k="t"]', '10');
  check((await t('main')).includes('higher than the start') && !(await page.textContent('.evc')).includes('NaN'), 'ev-charging-calculator: target below start gives a message');
  await page.fill('.evc [data-k="t"]', '80'); await page.fill('.evc [data-k="kw"]', '0');
  check((await t('main')).includes('charger power'), 'ev-charging-calculator: zero power gives a message');
};
