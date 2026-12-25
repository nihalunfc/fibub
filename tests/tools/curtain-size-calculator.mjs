// #T1791 Curtain size calculator
export const path = '/everyday/curtain-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/curtain-size-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ct .${s}`)).trim();
  check((await t('ct-rodw')) === 'Rod width 60 in', 'curtain-size-calculator: 48 in window + 6 in each side -> 60 in rod');
  check((await t('ct-panels')).startsWith('4 panels of 50 in (120 in of fabric across)'), 'curtain-size-calculator: 2x fullness = 120 in -> 3 panels -> 4 as a pair');
  check((await t('ct-drop')) === 'Drop 89.5 in from the rod', 'curtain-size-calculator: floor drop 6 + 54 + 30 - 0.5 = 89.5 in');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  check((await t('ct-sew')).includes('4 widths of 54 in') && (await t('ct-sew')).includes('103.5 in long') && (await t('ct-sew')).includes('11.5 yd'), 'curtain-size-calculator: sewing 4 widths x 103.5 in = 414 in = 11.5 yd');
  await page.selectOption('.ct [data-k="len"]', 'sill');
  check((await t('ct-drop')) === 'Drop 59.5 in from the rod', 'curtain-size-calculator: sill drop 6 + 54 - 0.5 = 59.5 in');
  await page.uncheck('.ct [data-k="pair"]');
  check((await t('ct-panels')).startsWith('3 panels'), 'curtain-size-calculator: without pairs 3 panels');
  await page.selectOption('.ct [data-k="units"]', 'cm');
  check((await page.inputValue('.ct [data-k="ww"]')) === '122' && (await t('ct-rodw')) === 'Rod width 152 cm', 'curtain-size-calculator: centimetres convert 48 in to 122 cm, rod 152 cm');
  await page.selectOption('.ct [data-k="units"]', 'in');
  await page.fill('.ct [data-k="ww"]', '');
  check((await t('ct-say')).includes('more than 0') && !(await page.textContent('.ct')).includes('NaN'), 'curtain-size-calculator: blank width gives a message, no NaN');
};
