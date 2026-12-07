// #T1430 Power calculator
export const path = '/everyday/power-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/power-calculator/`); await page.waitForTimeout(300);
  const r = async (k) => (await page.textContent(`.pc [data-r="${k}"]`)).trim();
  check((await r('kVA')) === '34.64' && (await r('kW')) === '27.71' && (await r('kVAR')) === '20.78', 'power-calculator: 400 V, 50 A, pf 0.8 three-phase = 34.64 kVA, 27.71 kW, 20.78 kVAR');
  await page.selectOption('.pc [data-k="ph"]', '1');
  check((await r('kVA')) === '20', 'power-calculator: single-phase 400 V x 50 A = 20 kVA');
  await page.fill('.pc [data-k="V"]', ''); await page.fill('.pc [data-k="A"]', ''); await page.fill('.pc [data-k="pf"]', ''); await page.fill('.pc [data-k="kW"]', '30'); await page.fill('.pc [data-k="kVA"]', '50');
  check((await r('pf')) === '0.6' && (await r('kVAR')) === '40', 'power-calculator: 30 kW and 50 kVA give pf 0.6 and 40 kVAR');
  check((await page.textContent('.pc .pc-mres')).includes('14.07 A'), 'power-calculator: 10 hp motor at 400 V three-phase draws about 14.07 A');
  check((await page.textContent('.pc .pc-cres')).includes('42.13 kVAR'), 'power-calculator: 100 kW from 0.80 to 0.95 needs 42.13 kVAR');
};
