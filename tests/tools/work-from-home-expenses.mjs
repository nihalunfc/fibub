// #T1235 Work from home expenses
export const path = '/money/work-from-home-expenses/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/work-from-home-expenses/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.wfh .${s}`)).trim();
  check((await t('wfh-big')) === 'Deduction estimate: $400.00 CAD' && (await t('wfh-work')).includes('about $80.00'), 'work-from-home-expenses: Canada 10% of 2,500 + 150 supplies = $400, $80 saved at 20%');
  await page.uncheck('.wfh [data-k="ca-q"]');
  check((await t('wfh-warn')).includes('T2200'), 'work-from-home-expenses: no T2200 shows a warning');
  await page.fill('.wfh [data-k="ca-w"]', '2000');
  check((await t('wfh-say')).includes('cannot be bigger'), 'work-from-home-expenses: work space bigger than home gives a message');
  await page.selectOption('.wfh [data-k="cty"]', 'uk');
  check((await t('wfh-big')) === 'Tax relief estimate: £100.00' && (await t('wfh-work')).includes('£312.00') && (await t('wfh-work')).includes('£62.40') && (await t('wfh-warn')).includes('6 April 2026'), 'work-from-home-expenses: UK 52 weeks x £6 = £312, relief £62.40; actual 500 gives £100');
  await page.fill('.wfh [data-k="uk-a"]', '100');
  check((await t('wfh-work')).includes('flat rate gives more'), 'work-from-home-expenses: UK flat rate wins when actual costs are small');
  await page.selectOption('.wfh [data-k="cty"]', 'us');
  check((await t('wfh-big')).includes('$2,000.00') && (await t('wfh-big')).includes('regular'), 'work-from-home-expenses: US 10% of 20,000 = 2,000 beats simplified 1,000');
  await page.fill('.wfh [data-k="us-l"]', '1800');
  check((await t('wfh-big')).includes('$1,800.00'), 'work-from-home-expenses: US income limit caps at 1,800');
  await page.fill('.wfh [data-k="us-o"]', '400'); await page.fill('.wfh [data-k="us-l"]', '');
  await page.fill('.wfh [data-k="us-e"]', '5000');
  check((await t('wfh-big')).includes('$1,500.00') && (await t('wfh-work')).includes('300.00 sq ft'), 'work-from-home-expenses: US simplified caps at 300 sq ft = $1,500');
  await page.fill('.wfh [data-k="us-h"]', '0');
  check(!(await page.textContent('.wfh')).includes('NaN') && (await t('wfh-say')).includes('more than 0'), 'work-from-home-expenses: zero home area gives a message');
};
