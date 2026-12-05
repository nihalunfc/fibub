// #T1212 Board foot calculator
export const path = '/everyday/board-foot-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/board-foot-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bf .${s}`)).trim();
  check((await t('bf-tot')) === '73.33 board feet', 'board-foot-calculator: 10 x (2x4x8)/12 + 4 x (1x6x10)/12 = 73.33 bf');
  check((await t('bf-m3')).startsWith('= 0.173 m³') && (await t('bf-buy')).includes('80.67 board feet'), 'board-foot-calculator: 0.173 m3; with 10% waste 80.67 bf');
  await page.selectOption('.bf [data-k="mode"]', 'a');
  check((await t('bf-tot')) === '48.75 board feet', 'board-foot-calculator: actual sizes -> 48.75 bf');
  await page.selectOption('.bf [data-k="mode"]', 'n');
  await page.fill('.bf .bf-list li:nth-child(1) .bf-p', '1.2'); await page.fill('.bf .bf-list li:nth-child(2) .bf-p', '2');
  await page.selectOption('.bf .bf-list li:nth-child(2) .bf-pty', 'lf');
  check((await t('bf-cost')) === 'Cost with waste: about 158.4', 'board-foot-calculator: (64 + 80) x 1.1 = 158.40');
  await page.selectOption('.bf [data-k="u"]', 'm');
  check((await page.inputValue('.bf .bf-list li:nth-child(1) .bf-t')) === '50.8' && (await t('bf-tot')) === '73.33 board feet', 'board-foot-calculator: metric keeps total (2 in = 50.8 mm)');
  await page.fill('.bf .bf-list li:nth-child(1) .bf-q', '0');
  check((await t('bf-say')).includes('more than 0') && !(await page.textContent('.bf')).includes('NaN'), 'board-foot-calculator: zero quantity gives a message');
};
