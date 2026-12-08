// #T1384 Stabilizer codes
export const path = '/science/stabilizer-codes/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/stabilizer-codes/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.scc ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  check((await t('.sc-big')).length > 10 && await page.isVisible('.scc .sc-f0'), 'stabilizer: a first shot is drawn');
  check((await t('.sc-facts')).includes('X-type'), 'stabilizer: facts for the shot');
  await page.waitForFunction(() => document.querySelector('.scc .sc-sweep') && !document.querySelector('.scc .sc-sweep').hidden, null, { timeout: 60000 });
  check((await t('.sc-sbig')).startsWith('Curves cross at'), 'stabilizer: the sweep shows threshold crossings');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.scc .sc-csv')]); const f = OUT + 'sc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 28 && r[0].startsWith('distance_or_n'), 'stabilizer: CSV of the sweep'); }
  await page.selectOption('.scc .sc-pre', '5'); await wait();
  check((await t('.sc-stabs')).includes('XIXIXIX') && (await t('.sc-big')).length > 5, 'stabilizer: Steane code preset lists its checks');
  check((await t('.sc-cfacts')).includes('XXX') || (await t('.sc-cfacts')).includes('Stabilizer'), 'stabilizer: circuit stabilizers shown');
  await page.click('.scc .sc-trun'); await wait(); check((await t('.sc-tout')).includes('agree'), 'stabilizer: tableau syndrome extraction agrees');
  await page.selectOption('.scc .sc-pre', '0'); await wait(); await page.fill('.scc .sc-size', '4'); await wait();
  check((await t('.sc-err')).includes('odd'), 'stabilizer: even distance gives a friendly message');
  await page.fill('.scc .sc-size', '3'); await page.selectOption('.scc .sc-code', 'rep'); await page.selectOption('.scc .sc-noise', 'dep'); await wait();
  check((await t('.sc-err')).includes('only protects against bit flips'), 'stabilizer: repetition with phase noise message');
  await page.fill('.scc .sc-circ', 'FOO 1'); await page.click('.scc .sc-crun'); await wait(300);
  check((await t('.sc-cerr')).includes('not a gate'), 'stabilizer: bad gate message');
};
