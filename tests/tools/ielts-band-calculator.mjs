// #T1842 IELTS band calculator
export const path = '/everyday/ielts-band-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ielts-band-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.ib .${s}`)).trim();
  check((await t('ib-overall')) === 'Overall band 6.5' && (await t('ib-work')).includes('= 6.25'), 'ielts-band-calculator: 6.5/6.5/6/6 -> average 6.25 -> 6.5');
  await page.fill('.ib [data-k="l"]', '5'); await page.fill('.ib [data-k="r"]', '6'); await page.fill('.ib [data-k="w"]', '5.5'); await page.fill('.ib [data-k="s"]', '6');
  check((await t('ib-overall')) === 'Overall band 5.5', 'ielts-band-calculator: 5/6/5.5/6 -> 5.625 -> 5.5');
  await page.fill('.ib [data-k="l"]', '7'); await page.fill('.ib [data-k="r"]', '7'); await page.fill('.ib [data-k="w"]', '6.5'); await page.fill('.ib [data-k="s"]', '6.5');
  check((await t('ib-overall')) === 'Overall band 7', 'ielts-band-calculator: .75 rounds up to the whole band (6.75 -> 7)');
  await page.fill('.ib [data-k="s"]', '6.4');
  check((await t('ib-say')).includes('steps of 0.5') && !(await page.textContent('.ib')).includes('NaN'), 'ielts-band-calculator: 6.4 gives a message');
  check((await t('ib-raw')).includes('Listening: 30 correct is about band 7') && (await t('ib-raw')).includes('Reading: 27 correct is about band 6.5'), 'ielts-band-calculator: 30 listening -> 7, 27 academic reading -> 6.5');
  await page.selectOption('.ib [data-k="kind"]', 'general');
  check((await t('ib-raw')).includes('Reading: 27 correct is about band 5.5'), 'ielts-band-calculator: 27 general reading -> 5.5');
  await page.fill('.ib [data-k="rl"]', '5');
  check((await t('ib-raw')).includes('3.5 or lower'), 'ielts-band-calculator: 5 correct is band 3.5 or lower');
  await page.fill('.ib [data-k="rl"]', '41');
  check((await t('ib-raw')).includes('0 to 40'), 'ielts-band-calculator: 41 correct is rejected');
};
