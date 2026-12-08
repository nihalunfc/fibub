// #T2230 Yarn calculator
export const path = '/everyday/yarn-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/yarn-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.yc .${s}`)).trim();
  // default: adult M sweater 40x25 body + 2 sleeves (13+8)/2 x 19 = 1,399 sq in x 0.9 = 1,259.1 yd + 10% = 1,385 yd (1,266 m), 6.93 -> 7 skeins of 200 yd
  check((await t('yc-big')) === '7 skeins: about 1,385 yards (1,266 m)', 'yarn: adult M worsted sweater = 1,385 yd, 7 skeins');
  check((await t('yc-sub')).includes('about 693 g'), 'yarn: 6.93 skeins x 100 g = 693 g');
  await page.selectOption('.yc [data-k="craft"]', 'crochet');
  check((await t('yc-big')).startsWith('10 skeins: about 1,801 yards'), 'yarn: crochet x1.3 = 1,801 yd, 10 skeins');
  await page.selectOption('.yc [data-k="craft"]', 'knit');
  await page.selectOption('.yc [data-k="project"]', 'socks');
  await page.selectOption('.yc [data-k="weight"]', 'superfine');
  // socks pair: 2 x 8 x (9.5 + 7) = 264 sq in x 1.5 = 396 + 10% = 435.6 yd; 400 yd skeins -> 2
  check((await page.inputValue('.yc [data-k="perIn2"]')) === '1.5' && (await t('yc-big')) === '2 skeins: about 436 yards (398 m)', 'yarn: fingering socks = 436 yd, 2 skeins of 400 yd');
  await page.selectOption('.yc [data-k="unit"]', 'cm');
  check((await page.inputValue('.yc [data-dim="c"]')) === '20.3' && (await t('yc-big')).startsWith('2 skeins: about 435'), 'yarn: switching to cm converts sizes (rounded to 0.1 cm), 435 yd');
  await page.fill('.yc [data-dim="c"]', '0');
  check((await t('yc-msg')).includes('more than 0') && !(await page.textContent('.yc')).includes('NaN'), 'yarn: zero size gives a message, no NaN');
};
