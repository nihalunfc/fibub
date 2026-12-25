// #T1741 Floquet systems
export const path = '/science/floquet-systems/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/floquet-systems/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.fsy ' + c);
  const wait = async (ms = 30000) => { await page.waitForFunction(() => !document.querySelector('.fsy .fs-run').disabled && document.querySelector('.fsy .fs-big').textContent.length > 0, null, { timeout: ms }); await page.waitForTimeout(500); };
  await wait();
  check((await t('.fs-big')).startsWith('Quasienergies −0.4') && (await t('.fs-facts')).includes('Rotating-wave splitting0.2'), `floquet: default Rabi example shows quasienergies and RWA splitting (${await t('.fs-big')})`);
  check(await page.isVisible('.fsy .fs-f1') && await page.isVisible('.fsy .fs-f2') && (await t('.fs-tab')).includes('van Vleck'), 'floquet: sweep, evolution and effective-Hamiltonian table show');
  await page.selectOption('.fsy .fs-pre', '2'); await wait();
  check((await t('.fs-facts')).includes('Exact (rotating frame)') && (await t('.fs-note')).includes('known exactly'), 'floquet: circular drive example shows the exact result');
  await page.selectOption('.fsy .fs-pre', '4'); await wait();
  { const f = await t('.fs-facts'); check((await t('.fs-big')).startsWith('Single-band chain') && f.includes('4 J |J0(A/omega)|') && await page.isVisible('.fsy .fs-f3'), 'floquet: driven chain shows bands and J0 width'); }
  await page.waitForFunction(() => document.querySelector('.fsy .fs-f4') && document.querySelector('.fsy .fs-f4h').textContent.length > 0, null, { timeout: 30000 });
  check(await page.isVisible('.fsy .fs-f5'), 'floquet: dynamic localisation figures show');
  await page.selectOption('.fsy .fs-pre', '5'); await wait();
  check((await t('.fs-big')).startsWith('SSH chain') && (await t('.fs-facts')).includes('2 sites'), 'floquet: SSH with staggered drive');
  await page.selectOption('.fsy .fs-pre', '0'); await wait();
  await page.fill('.fsy .t-omega', '0'); await page.click('.fsy .fs-run'); await page.waitForTimeout(600);
  check((await t('.fs-err')).includes('omega must be above 0'), 'floquet: zero frequency gives a friendly message');
  await page.fill('.fsy .t-omega', 'abc'); await page.click('.fsy .fs-run'); await page.waitForTimeout(600);
  check((await t('.fs-err')).includes('Type a number'), 'floquet: bad number gives a message');
  await page.selectOption('.fsy .fs-pre', '0'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fsy .fs-csv')]); const f = OUT + 'fl.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'quantity,x,y' && r.length > 100, 'floquet: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fsy .fs-svg')]); check((await d.suggestedFilename()).endsWith('.svg'), 'floquet: SVG download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fsy .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'floquet-systems.pdf', 'floquet: PDF report'); }
};
