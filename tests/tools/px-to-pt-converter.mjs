// #T2029 PX to pt converter
export const path = '/documents/px-to-pt-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/px-to-pt-converter/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.pxc .${s}`)).trim();
  check((await t('pxc-big')) === '16 px = 12 pt = 16 px', 'px-to-pt-converter: 16 px = 12 pt');
  await page.selectOption('.pxc [data-k="u"]', 'pt'); await page.fill('.pxc [data-k="v"]', '12');
  const g = await t('pxc-grid');
  check(g.includes('px16') && g.includes('in0.1667') && g.includes('mm4.2333') && g.includes('rem1'), 'px-to-pt-converter: 12 pt = 16 px, 0.1667 in, 4.2333 mm, 1 rem');
  await page.selectOption('.pxc [data-k="u"]', 'px'); await page.fill('.pxc [data-k="v"]', '24');
  await page.evaluate(() => document.querySelectorAll('.pxc details').forEach((d) => (d.open = true)));
  await page.fill('.pxc [data-k="parent"]', '20');
  const g2 = await t('pxc-grid');
  check(g2.includes('pt18') && g2.includes('em1.2') && g2.includes('rem1.5') && g2.includes('%120'), 'px-to-pt-converter: 24 px, parent 20 -> 18 pt, 1.2 em, 1.5 rem, 120%');
  await page.fill('.pxc [data-k="dpi"]', '72');
  check((await t('pxc-big')).includes('= 24 pt'), 'px-to-pt-converter: at 72 DPI px = pt');
  await page.selectOption('.pxc [data-k="u"]', 'in'); await page.fill('.pxc [data-k="v"]', '1'); await page.fill('.pxc [data-k="dpi"]', '300');
  check((await t('pxc-big')) === '1 in = 72 pt = 300 px', 'px-to-pt-converter: 1 in at 300 DPI = 300 px, 72 pt');
  check((await page.locator('.pxc-tbl tbody tr').count()) === 12, 'px-to-pt-converter: table of 12 common sizes');
  await page.fill('.pxc [data-k="dpi"]', '0');
  check((await t('pxc-say')).includes('more than 0') && !(await page.textContent('.pxc')).includes('NaN'), 'px-to-pt-converter: DPI 0 gives a message, no NaN');
};
