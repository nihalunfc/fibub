// #T1935 Microwave time
export const path = '/everyday/microwave-time-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/microwave-time-converter/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.mw .${c}`)).trim();
  check((await t('mw-big')) === '4:49 at 800 W' && (await t('mw-steps')).includes('3:30 × 1100 W ÷ 800 W = 4:49'), 'microwave: 3:30 at 1100 W -> 4:49 at 800 W');
  check((await t('mw-steps')).includes('38% longer'), 'microwave: 38% longer');
  await page.click('.mw .mw-chip-list button[data-w="1000"]');
  check((await t('mw-big')) === '3:51 at 1000 W' && (await page.textContent('.mw .mw-tbl tr.now')).includes('1000 W'), 'microwave: chip 1000 W -> 3:51, row highlighted');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.mw [data-k="stand"]', '2');
  check((await t('mw-stand')).includes('stand for 2 min'), 'microwave: standing time shown');
  await page.fill('.mw [data-k="yw"]', '400');
  check((await t('mw-warn')).includes('500 watts'), 'microwave: under 500 W warns');
  await page.fill('.mw [data-k="yw"]', '0');
  check((await t('mw-say')).includes('more than 0') && !(await page.textContent('.mw')).includes('NaN'), 'microwave: 0 W gives a message, no NaN');
};
