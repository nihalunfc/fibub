// #T1439 Text extractor
export const path = '/documents/text-extractor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/text-extractor/`); await page.waitForTimeout(300);
  await page.fill('.te .te-in', 'Mail a@x.io, B@y.io and a@x.io. Call 416-555-0100. Meet 2026-12-07 at 10.0.0.1. #fun @sam');
  const out = async (k) => await page.inputValue(`.te [data-kind="${k}"] .te-out`);
  check((await out('emails')) === 'a@x.io\nB@y.io', 'extractor: unique emails');
  check((await page.textContent('.te [data-kind="emails"] .te-n')).includes('2 unique of 3'), 'extractor: counts 2 unique of 3');
  check((await out('phones')) === '416-555-0100' && (await out('dates')) === '2026-12-07' && (await out('ips')) === '10.0.0.1', 'extractor: phone, date and IP found');
  check((await out('hashtags')) === '#fun' && (await out('mentions')) === '@sam', 'extractor: hashtag and mention');
  await page.uncheck('.te .te-unique');
  check((await out('emails')).split('\n').length === 3, 'extractor: repeats kept when unticked');
};
