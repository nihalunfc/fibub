// #T1750 Dark matter detection
export const path = '/science/dark-matter-detection/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/dark-matter-detection/`); await page.waitForTimeout(1000);
  const t = (c) => page.textContent('.dm ' + c), wait = () => page.waitForTimeout(900);
  check((await t('.dm-big')).startsWith('198') && (await t('.dm-facts')).includes('344.2 keV') && await page.isVisible('.dm .dm-f3'), 'dm: default xenon example shows 198 events and a 344 keV maximum recoil');
  check((await t('.dm-facts')).includes('1.17 × 10⁻⁴⁷') || (await t('.dm-facts')).includes('1.175'), 'dm: 90% limit for no events is 1.2e-47 cm2');
  await page.selectOption('.dm .dm-t', 'Ar'); await wait();
  check(!(await t('.dm-big')).startsWith('198') && (await t('.dm-big')).includes('signal events'), 'dm: changing the target changes the count');
  await page.selectOption('.dm .dm-t', 'NaI'); await wait();
  check((await t('.dm-facts')).includes('Share from Na') && (await t('.dm-facts')).includes('Share from I'), 'dm: sodium iodide lists both nuclei');
  await page.selectOption('.dm .dm-pre', 'ge5'); await wait();
  check((await t('.dm-big')).includes('signal events') && !(await t('.dm-big')).includes('NaN'), 'dm: light WIMP on germanium example');
  await page.fill('.dm .dm-m', '-4'); await wait(); check((await t('.dm-err')).includes('WIMP mass'), 'dm: friendly message for a bad mass');
  await page.fill('.dm .dm-m', '100'); await page.fill('.dm .dm-s', '1e-45'); await page.fill('.dm .dm-e2', '1'); await page.fill('.dm .dm-e1', '2'); await wait(); check((await t('.dm-err')).includes('Recoil window'), 'dm: friendly message for a bad window');
  await page.selectOption('.dm .dm-pre', 'xe100'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.dm .dm-csv')]); const f = OUT + 'dm.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('E_keV,') && r.length > 100, 'dm: spectrum CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.dm .dl button[data-f=png]')]); check((await d.suggestedFilename()) === 'dark-matter-detection.png', 'dm: image report'); }
};
