// #T1928 Sugar substitute
export const path = '/everyday/sugar-substitute-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sugar-substitute-converter/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.ss .${c}`)).trim();
  check((await t('ss-big')) === '3/4 cup of honey' && (await t('ss-liq')).includes('3 tbsp'), 'sugar-substitute: 1 cup sugar -> 3/4 cup honey, cut 3 tbsp liquid');
  check((await t('ss-g')).includes('255 g') && (await t('ss-oven')).includes('25 °F (15 °C)'), 'sugar-substitute: honey 255 g, oven 25 F lower');
  await page.selectOption('.ss [data-k="sw"]', 'erythritol');
  check((await t('ss-big')) === '1 1/3 cups of erythritol' && (await t('ss-oven')) === '', 'sugar-substitute: erythritol 1 1/3 cups, no oven change');
  await page.selectOption('.ss [data-k="sw"]', 'honey'); await page.selectOption('.ss [data-k="unit"]', 'g'); await page.fill('.ss [data-k="amt"]', '150');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.selectOption('.ss [data-k="ou"]', 'C'); await page.fill('.ss [data-k="oven"]', '180');
  check((await t('ss-big')) === '9 tbsp of honey' && (await t('ss-oven')).includes('165 °C'), 'sugar-substitute: 150 g -> 9 tbsp honey, 180 C -> 165 C');
  check((await page.locator('.ss .ss-tbl tbody tr').count()) === 9, 'sugar-substitute: table lists 9 sweeteners');
  await page.fill('.ss [data-k="amt"]', '-2');
  check((await t('ss-say')).includes('more than 0') && !(await page.textContent('.ss')).includes('NaN'), 'sugar-substitute: negative gives a message, no NaN');
  await page.fill('.ss [data-k="amt"]', '');
  check((await t('ss-say')).includes('Type how much'), 'sugar-substitute: blank gives a message');
};
