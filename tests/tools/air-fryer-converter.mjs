// #T1934 Air fryer converter
export const path = '/everyday/air-fryer-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/air-fryer-converter/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.af .${c}`)).trim();
  check((await t('af-big')) === 'Air fryer: 180 °C for 24 min' && (await t('af-chk')).includes('after 18 min'), 'air-fryer: 200 C 30 min -> 180 C 24 min, check at 18');
  await page.selectOption('.af [data-k="u"]', 'F'); await page.fill('.af [data-k="t"]', '425'); await page.fill('.af [data-k="m"]', '25'); await page.selectOption('.af [data-k="food"]', 'frozen');
  check((await t('af-big')) === 'Air fryer: 400 °F for 19 min', 'air-fryer: frozen 425 F 25 min -> 400 F 19 min');
  await page.selectOption('.af [data-k="food"]', 'general'); await page.fill('.af [data-k="t"]', '350'); await page.fill('.af [data-k="m"]', '30'); await page.check('.af [data-k="fan"]');
  check((await t('af-big')) === 'Air fryer: 340 °F for 24 min', 'air-fryer: fan-oven recipe drops only 10 F');
  await page.uncheck('.af [data-k="fan"]'); await page.fill('.af [data-k="t"]', '475');
  check((await t('af-warn')).includes('top out'), 'air-fryer: 475 F -> 450 F warns about the maximum');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.af [data-k="t"]', '350'); await page.fill('.af [data-k="drop"]', '50'); await page.fill('.af [data-k="cut"]', '50');
  check((await t('af-big')) === 'Air fryer: 300 °F for 15 min', 'air-fryer: own drop 50 and cut 50% -> 300 F 15 min');
  await page.fill('.af [data-k="t"]', '-5');
  check((await t('af-say')).includes('more than 0') && !(await page.textContent('.af')).includes('NaN'), 'air-fryer: negative gives a message, no NaN');
};
