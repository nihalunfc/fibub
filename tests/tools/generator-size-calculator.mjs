// #T1780 Generator size
export const path = '/everyday/generator-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/generator-size-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.gen .${s}`)).trim();
  check((await t('gen-tot')).startsWith('Running total 1,275 W · biggest surge adds 1,600 W · peak 2,875 W'), 'generator-size-calculator: default 1,275 W running, 1,600 surge, 2,875 peak');
  check((await t('gen-rec')).includes('at least 2,875 W') && (await t('gen-rec')).includes('3,000 W'), 'generator-size-calculator: needs 2,875 W, next size 3,000 W');
  check((await t('gen-fuel')).includes('0.77 litres an hour'), 'generator-size-calculator: fuel 0.77 L/h on a 3,000 W set');
  await page.uncheck('.gen [data-id="sump"] [data-f="on"]');
  check((await t('gen-tot')).startsWith('Running total 475 W · biggest surge adds 400 W · peak 875 W'), 'generator-size-calculator: without the pump running total 475 W');
  check((await t('gen-rec')).includes('at least 875 W') && (await t('gen-rec')).includes('1,000 W'), 'generator-size-calculator: peak 875 W beats 475/0.8 = 594; next size 1,000 W');
  await page.fill('.gen [data-id="fridge"] [data-f="qty"]', '0');
  await page.fill('.gen [data-id="lights"] [data-f="qty"]', '0');
  await page.uncheck('.gen [data-id="tv"] [data-f="on"]'); await page.uncheck('.gen [data-id="router"] [data-f="on"]'); await page.uncheck('.gen [data-id="fridge"] [data-f="on"]'); await page.uncheck('.gen [data-id="lights"] [data-f="on"]');
  check((await t('gen-say')).includes('Tick at least one') && !(await page.textContent('.gen')).includes('NaN'), 'generator-size-calculator: nothing ticked gives a message, no NaN');
};
