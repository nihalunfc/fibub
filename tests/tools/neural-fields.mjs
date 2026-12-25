// #T1335 Neural fields
export const path = '/science/neural-fields/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/neural-fields/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.nf ${s}`)).trim();
  const pick = async (label) => { await page.selectOption('.nf .nf-ex', { label }); await page.waitForTimeout(600); };
  const run = async (k) => { await page.evaluate((k) => { window.__nf.playing = false; window.__nf.step(k); }, k); };
  // Default: Gray-Scott mitosis starts, numbers show
  check((await txt('.nf-facts')).includes('Spots and stripes') && !(await page.textContent('.nf')).includes('NaN'), 'neural-fields: default shows numbers and no NaN');
  await run(800);
  const b = await page.evaluate(() => window.__nf.gs.blobs());
  check(b >= 6, 'neural-fields: Gray-Scott mitosis spots multiply (' + b + ')');
  await pick('Mitosis on a sphere'); await run(300);
  check(await page.evaluate(() => window.__nf.gs.S.name === 'Sphere' && !window.__nf.gs.blown), 'neural-fields: sphere surface runs');
  const ink = await page.evaluate(() => { const c = document.querySelector('.nf-main'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== d[0] || d[i + 1] !== d[1]) k++; return k; });
  check(ink > 2000, 'neural-fields: the sphere is drawn (' + ink + ' coloured pixels)');
  await pick('Broken: time step above the stable limit (blows up)'); await run(300);
  check((await txt('.nf-status')).includes('Blew up') && (await txt('.nf-why')).length > 20, 'neural-fields: too big a time step is flagged and explained');
  await pick('Broken: kill rate too high (everything dies)'); await run(900);
  check((await txt('.nf-status')).includes('Died'), 'neural-fields: kill rate too high dies');
  await page.click('.nf-model[data-m=lenia]'); await page.waitForTimeout(500); await run(300);
  check((await txt('.nf-status')).includes('Alive'), 'neural-fields: Lenia creature is alive');
  await pick('Broken: μ too high (dies out)'); await run(300);
  check((await txt('.nf-status')).includes('Died'), 'neural-fields: Lenia with mu 0.4 dies out');
  await page.click('.nf-model[data-m=amari]'); await page.waitForTimeout(500); await run(3000);
  const w = await page.evaluate(() => window.__nf.amari.bumpWidth());
  check(Math.abs(w - 2.97) < 0.4, 'neural-fields: bump width near Amari theory 2.97 (' + w + ')');
  check((await txt('.nf-facts')).includes('Theory'), 'neural-fields: theory line shown');
  await pick('Broken: runaway (the whole field fires)'); await run(3000);
  check((await txt('.nf-status')).includes('Runaway'), 'neural-fields: runaway is flagged');
};
