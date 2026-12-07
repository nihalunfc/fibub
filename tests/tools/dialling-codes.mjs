// #T1446 Calling codes
export const path = '/everyday/dialling-codes/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dialling-codes/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dc .${s}`)).trim();
  check((await t('dc-plus')) === '+919876543210' && (await t('dc-dial')) === '00919876543210', 'calling codes: UK to India drops the 0, +919876543210 and 00919876543210');
  await page.selectOption('.dc [data-k="from"]', 'US'); await page.selectOption('.dc [data-k="to"]', 'GB'); await page.fill('.dc [data-k="num"]', '07911 123456');
  check((await t('dc-dial')) === '011447911123456', 'calling codes: US to UK uses 011 and 44');
  await page.fill('.dc [data-k="q"]', 'jamaica');
  check((await page.textContent('.dc .dc-tbl tbody')).includes('+1 876') && (await t('dc-count')).includes('1 found'), 'calling codes: search finds Jamaica with +1 876');
  await page.fill('.dc [data-k="q"]', '');
  check(parseInt(await t('dc-count')) >= 240, 'calling codes: lists at least 240 countries');
  await page.fill('.dc [data-k="num"]', '');
  check((await t('dc-plus')) === '-', 'calling codes: empty number shows a dash');
};
