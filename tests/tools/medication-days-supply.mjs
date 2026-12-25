// #T1931 Medication supply
export const path = '/everyday/medication-days-supply/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/medication-days-supply/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.mds .${c}`)).trim();
  await page.evaluate(() => document.querySelectorAll('.mds details').forEach((d) => (d.open = true)));
  await page.fill('.mds [data-k="start"]', '2026-12-08');
  // 60 tablets, 1 dose twice a day = 30 days; last day 6 Jan 2027, refill 7 days early = 30 Dec
  check((await t('mds-say')).includes('about 30 days'), 'medication-days-supply: 60 tablets at 2 a day = 30 days');
  const L = (await page.locator('.mds .mds-list li').allTextContents()).map((s) => s.trim());
  check(L[1].includes('Wed, 6 Jan 2027') && L[2].includes('Thu, 7 Jan 2027') && L[3].includes('Wed, 30 Dec 2026'), 'medication-days-supply: last day 6 Jan, runs out 7 Jan, refill by 30 Dec');
  // insulin pen: 300 units, 20 units + 2 priming, twice a day = 13 doses = 6.5 days -> 6
  await page.selectOption('.mds [data-k="kind"]', 'pen');
  check((await t('mds-say')).includes('about 6 days') && (await t('mds-work')).includes('13 doses'), 'medication-days-supply: pen 300 units, 22 per dose twice a day = 6 days');
  await page.fill('.mds [data-k="total"]', '3000'); await page.fill('.mds [data-k="per"]', '1');
  check((await t('mds-say')).includes('about 28 days') && (await t('mds-say')).includes('throw-away limit'), 'medication-days-supply: 28-day opened limit comes first');
  await page.selectOption('.mds [data-k="kind"]', 'inh'); await page.fill('.mds [data-k="per"]', '4'); await page.fill('.mds [data-k="used"]', '8');
  // 200 - 8 = 192 puffs / 2 = 96 doses / 4 = 24 days
  check((await t('mds-say')).includes('about 24 days'), 'medication-days-supply: inhaler 192 puffs left, 2 puffs 4 times a day = 24 days');
  await page.fill('.mds [data-k="dose"]', '300');
  check((await t('mds-say')).includes('less than one full dose'), 'medication-days-supply: dose bigger than supply gives a message');
  await page.fill('.mds [data-k="per"]', '0');
  check((await t('mds-say')).includes('doses a day') && !(await page.textContent('.mds')).includes('NaN'), 'medication-days-supply: zero doses gives a message, no NaN');
};
