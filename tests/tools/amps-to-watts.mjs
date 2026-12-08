// #T1781 Amps to watts
export const path = '/everyday/amps-to-watts/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/amps-to-watts/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.atw .${s}`)).trim();
  check((await t('atw-out')) === '2,300 W (2.3 kW)', 'amps-to-watts: 10 A at 230 V, PF 1 = 2,300 W');
  await page.fill('.atw [data-k="pf"]', '0.9');
  check((await t('atw-out')) === '2,070 W (2.07 kW)' && (await t('atw-more')).includes('2.3 kVA'), 'amps-to-watts: PF 0.9 = 2,070 W, 2.3 kVA');
  await page.selectOption('.atw [data-k="sys"]', 'ac3');
  check((await page.inputValue('.atw [data-k="v"]')) === '400', 'amps-to-watts: three-phase sets 400 V');
  await page.fill('.atw [data-k="pf"]', '0.8'); await page.fill('.atw [data-k="val"]', '20');
  check((await t('atw-out')) === '11,085.1 W (11.085 kW)' && (await t('atw-more')).includes('13.856 kVA'), 'amps-to-watts: 3-phase 400 V 20 A PF 0.8 = 11,085 W, 13.856 kVA');
  await page.selectOption('.atw [data-k="sys"]', 'dc'); await page.fill('.atw [data-k="v"]', '12');
  await page.selectOption('.atw [data-k="known"]', 'watts'); await page.fill('.atw [data-k="val"]', '100');
  check((await t('atw-out')) === '8.333 A' && (await t('atw-more')).includes('no kVA for DC'), 'amps-to-watts: DC 100 W at 12 V = 8.333 A');
  await page.fill('.atw [data-k="v"]', '0');
  check((await t('atw-say')).includes('voltage') && !(await page.textContent('.atw')).includes('NaN'), 'amps-to-watts: 0 V gives a message, no NaN');
};
