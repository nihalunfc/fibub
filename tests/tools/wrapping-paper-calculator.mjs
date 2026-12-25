// #T2198 Wrapping paper
export const path = '/everyday/wrapping-paper-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/wrapping-paper-calculator/`); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => { d.open = true; }));
  const t = async (c) => (await page.textContent(`.wpc .${c}`)).trim();
  // Box 30 x 20 x 10 cm: round = 2 x (20 + 10) + 3 = 63; ends = 30 + 20 = 50
  check((await t('wpc-size')) === 'Cut a sheet 63 × 50 cm', 'wrapping-paper-calculator: 30x20x10 box -> 63 x 50 cm');
  check((await t('wpc-roll')).startsWith('One roll wraps 6 of these gifts'), 'wrapping-paper-calculator: 300 cm roll / 50 cm = 6 gifts');
  check((await t('wpc-ribbon')).includes('about 170 cm') , 'wrapping-paper-calculator: ribbon 2x(30+10) + 2x(20+10) + 30 = 170');
  await page.fill('.wpc [data-k="ov"]', '5');
  check((await t('wpc-size')) === 'Cut a sheet 65 × 50 cm', 'wrapping-paper-calculator: overlap 5 -> 65 cm');
  await page.fill('.wpc [data-k="ov"]', '3');
  await page.selectOption('.wpc [data-k="shape"]', 'cylinder');
  check((await t('wpc-size')) === 'Cut a sheet 28.1 × 33 cm', 'wrapping-paper-calculator: tube 25 high x 8 across -> 28.1 x 33 cm');
  // Edge: roll too narrow, and blank size
  await page.fill('.wpc [data-k="rw"]', '20');
  check((await t('wpc-roll')).includes('Neither side'), 'wrapping-paper-calculator: 20 cm roll is too narrow');
  await page.fill('.wpc [data-k="b"]', '');
  check((await t('wpc-say')).includes('more than 0') && !(await page.textContent('.wpc')).includes('NaN'), 'wrapping-paper-calculator: blank size gives a message, no NaN');
};
