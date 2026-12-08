// #T1889 FRAP analyser
export const path = '/science/frap-analyser/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/frap-analyser/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.fr ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  check((await t('.fr-verdict')).includes('Mobile fraction 85') && (await t('.fr-verdict')).includes('D = 0.59'), 'frap: the example gives mobile fraction 85% and D 0.59 um2/s');
  check((await page.locator('.fr .fr-mod tbody tr').count()) === 3 && (await t('.fr-mod')).includes('Soumpasis'), 'frap: three models compared');
  await page.fill('.fr .fr-w', '3'); await wait(900);
  check((await t('.fr-verdict')).includes('D = 2.3') || (await t('.fr-verdict')).includes('D = 2.4'), 'frap: doubling the radius quadruples D (about 2.37)');
  await page.check('.fr .fr-full'); await wait(900);
  check((await t('.fr-note')).includes('full-scale'), 'frap: full-scale normalisation is applied');
  await page.fill('.fr .fr-npre', '200'); await wait(900);
  check((await t('.fr-err')).includes('pre-bleach frames'), 'frap: too many pre-bleach frames is explained');
  await page.fill('.fr .fr-in', 'hello'); await wait(900);
  check((await t('.fr-err')).length > 5 || (await page.isHidden('.fr .fr-res')), 'frap: text gives a friendly message or no result');
  await page.click('.fr .fr-ex'); await wait(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fr .fr-dcsv')]); const f = OUT + 'frap.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 71 && r[0].includes('time_s'), 'frap: curve CSV has 70 post-bleach rows'); }
};
