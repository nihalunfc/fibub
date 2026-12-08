// #T2234 Grow light calculator
export const path = '/everyday/grow-light-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/grow-light-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.glc .${s}`)).trim();
  // defaults: 250 umol for 14 h = 250 x 14 x 3600 / 1e6 = 12.6; lettuce target 14.5 needs 16.1 h or 288 umol
  check((await t('glc-big')) === 'DLI 12.6 mol/m²/day' && (await t('glc-out')).includes('too little light'), 'grow-light: default 250 umol x 14 h = DLI 12.6, too little for lettuce');
  check((await t('glc-need')).includes('16.1 hours') && (await t('glc-need')).includes('288 µmol'), 'grow-light: lettuce 14.5 needs 16.1 h or 288 umol');
  check((await t('glc-cost')).includes('1.4 kWh a day, 0.21 a day, 6.30 a month'), 'grow-light: 100 W x 14 h = 1.4 kWh, 0.21 a day');
  // worked example: 20,000 lux under white LED (0.015) = 300 umol, DLI 15.1, 13.4 h for 14.5
  await page.fill('.glc [data-k="value"]', '20000'); await page.selectOption('.glc [data-k="unit"]', 'lux');
  check((await t('glc-big')) === 'DLI 15.1 mol/m²/day' && (await t('glc-out')).includes('300 µmol') && (await t('glc-need')).includes('13.4 hours'), 'grow-light: 20,000 lux white LED = 300 umol, DLI 15.1, 13.4 h');
  // foot-candles under HPS: 1000 fc x 10.764 x 0.0122 = 131 umol; 24 h cannot reach 14.5
  await page.fill('.glc [data-k="value"]', '1000'); await page.selectOption('.glc [data-k="unit"]', 'fc'); await page.selectOption('.glc [data-k="light"]', 'hps');
  check((await t('glc-out')).includes('131 µmol') && (await t('glc-need')).includes('Even 24 hours'), 'grow-light: 1000 fc HPS = 131 umol, cannot reach target');
  await page.selectOption('.glc [data-k="plant"]', 'tomato');
  check((await page.inputValue('.glc [data-k="target"]')) === '25', 'grow-light: tomato sets target 25');
  await page.fill('.glc [data-k="hours"]', '30');
  check((await t('glc-out')).includes('24 or less') && !(await page.textContent('.glc')).includes('NaN'), 'grow-light: 30 hours gives a message, no NaN');
};
