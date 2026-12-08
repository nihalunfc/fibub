// #T1364 Persistent homology
export const path = '/science/persistent-homology/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/persistent-homology/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.ph ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  await page.waitForFunction(() => document.querySelector('.ph .ph-big')?.textContent.startsWith('Longest H1'), null, { timeout: 60000 });
  check((await t('.ph-big')).includes('Longest H1 bar: born') && await page.isVisible('.ph .ph-f1') && await page.isVisible('.ph .ph-f2') && await page.isVisible('.ph .ph-f3'), 'ph: circle example shows a long H1 bar, diagram, barcode and Betti curves');
  check((await t('.ph-betti')).includes('β0 = 1') && (await t('.ph-betti')).includes('β1 = 1'), 'ph: Betti numbers inside the long bar are (1, 1)');
  await page.click('.ph .ph-bars tr[data-i="0"]'); await wait(1200);
  check((await t('.ph-cloudnote')).includes('representative loop'), 'ph: clicking the bar draws a representative loop');
  await page.selectOption('.ph .ph-src', 'clusters'); await wait(1500);
  check((await t('.ph-facts')).includes('infinite'), 'ph: three clusters give H0 bars');
  await page.selectOption('.ph .ph-src', 'flat-torus'); await page.fill('.ph .ph-n', '6'); await page.selectOption('.ph .ph-dim', '2'); await page.dispatchEvent('.ph .ph-n', 'change'); await wait(3000);
  await page.evaluate(() => { const e = document.querySelector('.ph .ph-eps'); e.value = '1'; e.dispatchEvent(new Event('input')); }); await wait();
  { const v = await t('.ph-betti'); check(v.includes('β0 = 1') && v.includes('β1 = 2') && v.includes('β2 = 1'), 'ph: flat torus at scale 1 has Betti numbers (1, 2, 1): ' + v); }
  await page.selectOption('.ph .ph-s2', 'circle'); await wait(3000);
  check((await t('.ph-dist')).includes('Bottleneck') && (await t('.ph-dist')).includes('H1'), 'ph: bottleneck and Wasserstein table appears');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ph .ph-csv')]); const f = OUT + 'ph.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('dimension,birth,death'), 'ph: CSV download'); }
  await page.selectOption('.ph .ph-src', 'paste'); await page.fill('.ph .ph-text', '1 2\n3'); await wait(1500);
  check((await t('.ph-err')).includes('numbers'), 'ph: ragged text gives a friendly message');
  await page.fill('.ph .ph-text', '0 0\n1 0\n1 1\n0 1\n0.5 0.5'); await wait(1500);
  check((await t('.ph-err')) === '' && (await t('.ph-facts')).includes('5 points'), 'ph: pasted points work');
  // H3 and graph input (added 2026-12-08)
  await page.selectOption('.ph .ph-src', 'paste'); await page.fill('.ph .ph-text', '1 0 0 0\n-1 0 0 0\n0 1 0 0\n0 -1 0 0\n0 0 1 0\n0 0 -1 0\n0 0 0 1\n0 0 0 -1'); await page.selectOption('.ph .ph-dim', '3'); await page.dispatchEvent('.ph .ph-text', 'input'); await wait(2500);
  await page.evaluate(() => { const e = document.querySelector('.ph .ph-eps'); e.value = '1.6'; e.dispatchEvent(new Event('input')); }); await wait();
  { const v = await t('.ph-betti'); check(v.includes('β3 = 1') && (await t('.ph-facts')).includes('H3 bars'), 'ph: cross-polytope (8 points in 4D) has a 3-sphere (H3) at scale 1.6: ' + v); }
  await page.selectOption('.ph .ph-src', 'graph'); await page.fill('.ph .ph-text', 'a b\nb c\nc d\nd e\ne f\nf a'); await page.selectOption('.ph .ph-dim', '1'); await page.dispatchEvent('.ph .ph-text', 'input'); await wait(2000);
  await page.evaluate(() => { const e = document.querySelector('.ph .ph-eps'); e.value = '1'; e.dispatchEvent(new Event('input')); }); await wait();
  check((await t('.ph-facts')).includes('graph with 6 vertices and 6 edges') && (await t('.ph-betti')).includes('β1 = 1'), 'ph: a 6-cycle edge list has one loop at scale 1');
  await page.fill('.ph .ph-text', 'a b\nb'); await wait(1500);
  check((await t('.ph-err')).includes('edge'), 'ph: a bad edge list gives a friendly message');
};
