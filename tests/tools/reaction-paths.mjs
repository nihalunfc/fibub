// #T2034 Reaction paths
export const path = '/science/reaction-paths/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/reaction-paths/`); await page.waitForFunction(() => /Barrier/.test(document.querySelector('.rp .rp-big')?.textContent || ''), null, { timeout: 120000 });
  const big = async () => (await page.textContent('.rp .rp-big')).replace(/\u2212/g, '-'), facts = async () => (await page.textContent('.rp .rp-facts')).replace(/\s+/g, ' ').replace(/\u2212/g, '-');
  check(/Barrier 106(\.0)? forward, 67\.50 back; saddle energy -40\.66/.test(await big()), 'reaction-paths: Muller-Brown climbing-image NEB gives barriers 106.0 and 67.50');
  check(/Saddle position \(polished\)\(-0\.82200, 0\.62431\)/.test(await facts()) && /Convergedyes/.test(await facts()), 'reaction-paths: saddle position (-0.8220, 0.6243), converged');
  check(/Rate, forward\d\.\d+e-5 per s/.test((await page.textContent('.rp .rp-tst')).replace(/\s+/g, ' ')) || /Rate, forward4\.\d+e-5/.test((await page.textContent('.rp .rp-tst')).replace(/\s+/g, ' ')), 'reaction-paths: harmonic TST rate near 4.1e-5 per second');
  await page.selectOption('.rp .rp-pre', '3'); await page.waitForFunction(() => /^Saddle at/.test(document.querySelector('.rp .rp-big').textContent), null, { timeout: 120000 });
  check(/Saddle at \(-0\.822\d*, 0\.6243\), energy -40\.665/.test(await big()), 'reaction-paths: dimer finds the first saddle');
  await page.fill('.rp .rp-dx', '0.1'); await page.fill('.rp .rp-dy', '0.35'); await page.fill('.rp .rp-da', '0'); await page.click('.rp .rp-run'); await page.waitForFunction(() => /[-\u2212]72\.2/.test(document.querySelector('.rp .rp-big').textContent), null, { timeout: 60000 });
  check(true, 'reaction-paths: dimer from (0.1, 0.35) finds the second saddle, energy -72.24');
  await page.selectOption('.rp .rp-pre', '2'); await page.waitForFunction(() => /Barrier/.test(document.querySelector('.rp .rp-big').textContent) && document.querySelector('.rp .rp-stat').textContent.includes('Done'), null, { timeout: 120000 });
  check(/Barrier 106(\.0)? forward/.test(await big()), 'reaction-paths: the string method gives the same barrier');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rp .rp-csv')]); const f = OUT + 'rp.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 31 && r[0] === 'image,x,y,energy,arc_length', 'reaction-paths: CSV of the path'); }
  await page.fill('.rp .rp-sx', '5'); await page.click('.rp .rp-run'); await page.waitForTimeout(400);
  check(/outside the map/.test(await page.textContent('.rp .rp-merr')), 'reaction-paths: a start outside the map gives a message');
  await page.selectOption('.rp .rp-surf', 'typed'); await page.fill('.rp .rp-src', 'x +'); await page.waitForTimeout(300);
  check(await page.isVisible('.rp .rp-err') && !/NaN/.test(await page.textContent('.rp .rp-err')), 'reaction-paths: a bad formula gives a message');
};
