// #T1867 Drain pipe slope
export const path = '/everyday/drain-pipe-slope/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/drain-pipe-slope/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dp .${s}`)).trim();
  check((await t('dp-main')) === 'Drop 5 in (127 mm) over 20 ft', 'drain-pipe-slope: 20 ft at 1/4 in per ft = 5 in (127 mm)');
  check((await t('dp-sub1')).includes('2.08%') && (await t('dp-sub1')).includes('1 in 48'), 'drain-pipe-slope: 1/4 in per ft = 2.08% = 1 in 48');
  check((await t('dp-verdict')).includes('Meets the minimum for 3 in pipe (1/8 in per ft, 1.04%)'), 'drain-pipe-slope: IPC 3 in pipe minimum is 1/8 in per ft');
  await page.selectOption('.dp [data-k="slk"]', 'pct'); await page.fill('.dp [data-k="sl"]', '1');
  check((await t('dp-main')).startsWith('Drop 2 3/8 in (61 mm)'), 'drain-pipe-slope: 1% over 20 ft = 2 3/8 in');
  await page.selectOption('.dp [data-k="size"]', '2');
  check((await t('dp-verdict')).includes('Too flat for 2 in pipe') && (await t('dp-verdict')).includes('at least 5 in'), 'drain-pipe-slope: 1% is too flat for 2 in pipe, needs 5 in over 20 ft');
  await page.selectOption('.dp [data-k="mode"]', 'slope');
  check((await t('dp-main')).startsWith('Slope 0.15 in per ft = 1.25%') && (await t('dp-sub1')).includes('1 in 80'), 'drain-pipe-slope: 3 in drop over 20 ft = 0.15 in per ft = 1.25% = 1 in 80');
  await page.selectOption('.dp [data-k="region"]', 'npc'); await page.selectOption('.dp [data-k="size"]', '4');
  check((await t('dp-verdict')).includes('Meets the minimum for 4 in pipe') && (await t('dp-verdict')).includes('1%'), 'drain-pipe-slope: Canada 4 in pipe needs 1%, 1.25% passes');
  await page.fill('.dp [data-k="drop"]', '0');
  check((await t('dp-say')).includes('more than 0') && !(await page.textContent('.dp')).includes('NaN'), 'drain-pipe-slope: zero drop gives a message, no NaN');
};
