// #T1474 Click speed test
export const path = '/everyday/click-speed-test/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/click-speed-test/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cst .${s}`)).trim();
  await page.click('.cst [data-s="1"]');
  for (let i = 0; i < 4; i++) await page.click('.cst .cst-pad');
  check((await t('cst-clicks')) === '4', 'click-speed: four clicks counted');
  await page.waitForTimeout(1300);
  check((await t('cst-result')).includes('(4 in 1 s)') && (await t('cst-best')).includes('4.00'), 'click-speed: 4 clicks in 1 s gives 4.00 CPS and a best score');
  await page.click('.cst [data-mode="space"]'); await page.click('.cst [data-s="5"]');
  await page.keyboard.press('Space'); await page.keyboard.press('Space');
  check((await t('cst-clicks')) === '2', 'click-speed: space bar mode counts presses');
  await page.keyboard.down('Space'); await page.keyboard.down('Space'); await page.keyboard.down('Space'); await page.keyboard.up('Space');
  check((await t('cst-clicks')) === '3', 'click-speed: held key counts once (auto-repeat ignored)');
};
