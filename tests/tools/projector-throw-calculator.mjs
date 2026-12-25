// #T1783 Projector throw
export const path = '/everyday/projector-throw-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/projector-throw-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ptc .${s}`)).trim();
  check((await t('ptc-big')).includes('90 inches') && (await t('ptc-size')).includes('2 m wide by 1.13 m high'), 'projector-throw-calculator: 3 m at 1.5 gives 2 m wide, about 90 in');
  await page.selectOption('.ptc [data-k="mode"]', 's');
  check((await t('ptc-big')).includes('3.32 m'), 'projector-throw-calculator: 100 in 16:9 needs 3.32 m');
  await page.fill('.ptc [data-k="tr2"]', '1.7'); 
  check((await t('ptc-zoom')).includes('2.55') === false && (await t('ptc-zoom')).includes('3.32 to 3.76 m'), 'projector-throw-calculator: zoom 1.5-1.7 gives 3.32 to 3.76 m');
  await page.selectOption('.ptc [data-k="unit"]', 'ft');
  check((await t('ptc-big')).includes('10.89 ft'), 'projector-throw-calculator: feet shown (3.32 m = 10.89 ft)');
  await page.selectOption('.ptc [data-k="ar"]', '4:3');
  check((await t('ptc-size')).includes('4:3') && (await t('ptc-big')).includes('ft from'), 'projector-throw-calculator: 4:3 changes the size');
  await page.fill('.ptc [data-k="tr"]', '0');
  check((await t('ptc-say')).includes('throw ratio') && !(await page.textContent('.ptc')).includes('NaN'), 'projector-throw-calculator: zero ratio gives a message, no NaN');
};
