// #T1433 Battery pack calculator
export const path = '/everyday/battery-pack-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/battery-pack-calculator/`); await page.waitForTimeout(300);
  const o = async (k) => (await page.textContent(`.bp [data-o="${k}"]`)).trim();
  check((await o('name')) === '4S2P pack' && (await o('vnom')) === '12.8 V' && (await o('ah')) === '200 Ah', 'battery-pack-calculator: 4S2P LiFePO4 100 Ah = 12.8 V, 200 Ah');
  check((await o('wh')).includes('2.56 kWh') && (await o('vfull')) === '14.6 V', 'battery-pack-calculator: 2.56 kWh and 14.6 V full');
  check((await o('run')).includes('3 h 41 min'), 'battery-pack-calculator: 500 W for 3 h 41 min');
  await page.selectOption('.bp [data-k="chem"]', 'liion');
  check((await page.inputValue('.bp [data-k="vn"]')) === '3.6' && (await o('vnom')) === '14.4 V', 'battery-pack-calculator: choosing Li-ion changes the volts');
  await page.fill('.bp [data-k="s"]', '13'); await page.fill('.bp [data-k="p"]', '4'); await page.fill('.bp [data-k="ah"]', '3');
  check((await o('wh')).startsWith('561.6'), 'battery-pack-calculator: 13S4P of 3 Ah cells = 561.6 Wh');
};
