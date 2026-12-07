// #T1207 Caffeine calculator
export const path = '/everyday/caffeine-calculator/';
// The decay line from Tool.astro (calc), copied unchanged so it can be checked without a browser.
const atFn = (rows, hl) => (h) => rows.reduce((s, r) => (r.t <= h ? s + r.mg * Math.pow(0.5, (h - r.t) / hl) : s), 0);
export default async ({ page, check, BASE }) => {
  // the maths on its own: Gardiner et al. (2023) cut-offs (blog: caffeine-before-bed-8-8-hours-107-mg-coffee-half-life-check)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  check(near(atFn([{ mg: 107, t: 0 }], 5)(8.8), 31.6, 0.05) && near(atFn([{ mg: 217.5, t: 0 }], 5)(13.2), 34.9, 0.05), 'caffeine-calculator: 107 mg after 8.8 h -> 31.6 mg, 217.5 mg after 13.2 h -> 34.9 mg (half-life 5 h)');
  const hl = 4.4 / Math.log2(217.5 / 107);
  check(near(hl, 4.30, 0.005) && near(atFn([{ mg: 107, t: 0 }], hl)(8.8), 25.9, 0.05) && near(atFn([{ mg: 217.5, t: 0 }], hl)(13.2), 25.9, 0.05), 'caffeine-calculator: both cut-offs leave 25.9 mg at a 4.30 h half-life');
  if (!page) return;
  await page.goto(`${BASE}/everyday/caffeine-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cf .${s}`)).trim();
  check((await t('cf-bedl')).includes('about 36 mg left'), 'caffeine-calculator: 2 coffees 08:00 and 13:00, 5 h half-life -> 36 mg at 23:00');
  check((await t('cf-tot')).startsWith('Daily total: 190 mg, 48% of the 400 mg guide'), 'caffeine-calculator: 190 mg = 48% of 400');
  await page.check('.cf [data-k="preg"]');
  check((await t('cf-tot')).includes('95% of the 200 mg') , 'caffeine-calculator: pregnancy limit 200 mg -> 95%');
  await page.fill('.cf [data-k="hl"]', '3');
  check((await t('cf-bedl')).includes('about 12 mg left'), 'caffeine-calculator: half-life 3 h -> 12 mg (95*2^-5 + 95*2^-3.33)');
  await page.click('.cf .cf-add'); await page.selectOption('.cf .cf-list li:nth-child(3) select', '5');
  check((await page.inputValue('.cf .cf-list li:nth-child(3) .cf-mg')) === '80' && (await t('cf-tot')).includes('270 mg'), 'caffeine-calculator: added energy drink 80 mg -> 270 mg total');
  await page.fill('.cf [data-k="hl"]', '5'); await page.fill('.cf .cf-list li:nth-child(3) .cf-t', '00:30'); await page.fill('.cf [data-k="bed"]', '01:00');
  check((await t('cf-bedl')).includes('about 102 mg left'), 'caffeine-calculator: bedtime 01:00, energy drink at 00:30 counts as 30 min before bed (80*2^-0.1 + 95*2^-3.4 + 95*2^-2.4 = 102 mg)');
  await page.fill('.cf [data-k="bed"]', '23:00'); await page.fill('.cf [data-k="hl"]', '3');
  await page.fill('.cf .cf-list li:nth-child(3) .cf-mg', '-5');
  check((await t('cf-say')).includes('0 or more') && !(await page.textContent('.cf')).includes('NaN'), 'caffeine-calculator: negative mg gives a message, no NaN');
  await page.fill('.cf [data-k="hl"]', '0');
  check((await t('cf-say')).includes('0 or more') || (await t('cf-say')).includes('half-life'), 'caffeine-calculator: bad half-life message');
  // Gardiner et al. (2023): one coffee of 107 mg 8.8 h before a 23:00 bedtime
  await page.click('.cf .cf-reset'); await page.click('.cf .cf-list li:nth-child(2) button');
  await page.fill('.cf .cf-list li:nth-child(1) .cf-mg', '107'); await page.fill('.cf .cf-list li:nth-child(1) .cf-t', '14:12');
  check((await t('cf-bedl')).includes('about 32 mg left'), 'caffeine-calculator: 107 mg at 14:12, bed 23:00, half-life 5 h -> about 32 mg left');
};
