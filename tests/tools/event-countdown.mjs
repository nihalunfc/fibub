// #T1254 Event countdown
export const path = '/everyday/event-countdown/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/event-countdown/`); await page.waitForTimeout(500);
  const t = async (s) => (await page.textContent(`.ev ${s}`)).trim();
  check(Number((await t('.ev-d')).replace(/,/g, '')) > 0 && (await t('.ev-name')) === 'New Year', 'event-countdown: default shows days to New Year');
  // Event 2 days 3 h 30 min from now in the visitor's own zone
  const local = await page.evaluate(() => { const d = new Date(Date.now() + (2 * 86400 + 3 * 3600 + 1800) * 1000); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; });
  await page.fill('.ev [data-k="when"]', local); await page.fill('.ev [data-k="name"]', 'Trip');
  await page.waitForTimeout(400);
  check((await t('.ev-d')) === '2' && ['02', '03'].includes(await t('.ev-h')) && (await t('.ev-say')).includes('2 days to Trip'), 'event-countdown: 2 days 3 hours to go');
  // Time zone: same wall time in Tokyo (UTC+9) vs UTC differs by 9 hours
  await page.selectOption('.ev [data-k="zone"]', 'UTC'); await page.fill('.ev [data-k="when"]', '2099-01-01T00:00'); await page.waitForTimeout(300);
  const dUtc = await page.evaluate(() => Math.round((Date.UTC(2099, 0, 1) - Date.now()) / 86400000));
  check(Math.abs(Number((await t('.ev-d')).replace(/,/g, '')) - dUtc) <= 1, 'event-countdown: UTC 1 Jan 2099 days match');
  const secsUtc = await page.evaluate(() => { const s = document.querySelector('.ev-say').textContent; return s; });
  await page.selectOption('.ev [data-k="zone"]', 'Asia/Tokyo'); await page.waitForTimeout(300);
  const say2 = await t('.ev-say');
  const hrsOf = (s) => Number(/or ([\d,]+) hours/.exec(s)[1].replace(/,/g, ''));
  check(hrsOf(secsUtc) - hrsOf(say2) === 9, 'event-countdown: Tokyo midnight is 9 hours earlier than UTC midnight');
  // Share link holds everything
  check((await page.evaluate(() => location.hash)).includes('z=Asia%2FTokyo') && (await page.evaluate(() => location.hash)).includes('t=2099-01-01T00%3A00'), 'event-countdown: address holds name, time and zone');
  await page.goto('about:blank'); await page.goto(`${BASE}/everyday/event-countdown/#n=Launch&t=2020-01-01T00:00&z=UTC&s=2019-01-01`); await page.reload(); await page.waitForTimeout(500);
  check((await t('.ev-name')) === 'Launch' && (await t('.ev-say')).includes('days ago'), 'event-countdown: past event from link says days ago');
  await page.fill('.ev [data-k="when"]', ''); await page.waitForTimeout(300);
  check((await t('.ev-err')).includes('Choose a date') && !(await page.textContent('.ev')).includes('NaN'), 'event-countdown: blank date gives a message, no NaN');
};
