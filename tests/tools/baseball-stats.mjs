// #T1536 Baseball stats
export const path = '/everyday/baseball-stats/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baseball-stats/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bs ${s}`)).replace(/\s+/g, ' ').trim();
  const r1 = await t('.bs-r1');
  check(r1.includes('.300') && r1.includes('.377') && r1.includes('.500') && r1.includes('.877'), 'baseball-stats: AVG .300, OBP .377, SLG .500, OPS .877');
  check((await t('.bs-say1')).includes('95 singles, 250 total bases'), 'baseball-stats: 95 singles, 250 total bases');
  const r2 = await t('.bs-r2');
  check(r2.includes('2.99') && r2.includes('1.08') && (await t('.bs-say2')).includes('541 outs'), 'baseball-stats: 180.1 IP = 541 outs, ERA 2.99, WHIP 1.08');
  await page.fill('.bs [data-k="ip"]', '6.2'); await page.fill('.bs [data-k="er"]', '2');
  check((await t('.bs-r2')).includes('2.70'), 'baseball-stats: 6.2 IP and 2 ER -> ERA 2.70 (2 x 9 / 6.667)');
  await page.fill('.bs [data-k="ip"]', '6.3');
  check((await t('.bs-say2')).includes('.1 and .2'), 'baseball-stats: 6.3 innings rejected');
  await page.fill('.bs [data-k="ip"]', '0');
  check((await t('.bs-say2')).includes('at least one out') && !(await page.textContent('.bs')).includes('NaN'), 'baseball-stats: 0 innings gives a message, no NaN');
  await page.fill('.bs [data-k="ab"]', '0');
  check((await t('.bs-say1')).includes('at least 1 at-bat'), 'baseball-stats: 0 at-bats gives a message');
  await page.fill('.bs [data-k="ab"]', '500'); await page.fill('.bs [data-k="d"]', '200');
  check((await t('.bs-say1')).includes('cannot be more than the hits'), 'baseball-stats: extra-base hits above hits rejected');
};
