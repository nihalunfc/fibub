// #T1118 Heating BTU
export const path = '/everyday/heating-btu-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/heating-btu-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.hb .${s}`)).trim();
  check((await t('hb-need')) === 'About 67,500 BTU/h' && (await t('hb-conv')).includes('19.78 kW') && (await t('hb-conv')).includes('5.63 tons'), 'heating-btu: 1,500 sq ft zone 4 -> 67,500 BTU/h, 19.78 kW, 5.63 tons');
  check((await t('hb-furn')).includes('71,053') && (await t('hb-furn')).includes('80,000'), 'heating-btu: 95% AFUE -> 71,053 input, next size 80,000');
  await page.selectOption('.hb [data-k="ins"]', 'poor');
  check((await t('hb-need')) === 'About 84,375 BTU/h', 'heating-btu: poor insulation x1.25 -> 84,375');
  await page.selectOption('.hb [data-k="ins"]', 'avg');
  await page.selectOption('.hb [data-k="mode"]', 'temp');
  check((await t('hb-need')) === 'About 50,400 BTU/h', 'heating-btu: design temperature 10F/70F -> 50,400');
  await page.selectOption('.hb [data-k="mode"]', 'zone');
  await page.fill('.hb [data-k="h"]', '10');
  check((await t('hb-need')) === 'About 84,375 BTU/h', 'heating-btu: 10 ft ceiling x1.25 -> 84,375');
  await page.fill('.hb [data-k="h"]', '8');
  await page.click('.hb .hb-add');
  check((await page.locator('.hb .hb-per li').count()) === 2 && (await t('hb-need')) === 'About 74,250 BTU/h', 'heating-btu: second 150 sq ft room adds 6,750 -> 74,250');
  await page.fill('.hb .hb-ra >> nth=0', '-5');
  check((await t('hb-say')).includes('more than 0') && !(await page.textContent('.hb')).includes('NaN'), 'heating-btu: negative area gives a message, no NaN');
};
