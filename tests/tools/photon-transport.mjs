// #T1505 Photon transport
export const path = '/science/photon-transport/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/photon-transport/`);
  const t = (c) => page.textContent('.ptc ' + c);
  await page.waitForSelector('.ptc .pt-out:not([hidden]) .pt-facts div', { timeout: 60000 }); await page.waitForFunction(() => !document.querySelector('.ptc .pt-stop') || document.querySelector('.ptc .pt-stop').hidden, null, { timeout: 60000 });
  const rd = Number((await t('.pt-big')).match(/Reflectance ([0-9.]+)/)[1]);
  check(Math.abs(rd - 0.4009) < 0.006, `photon: default half-space reflectance ${rd} (0.4009 from the independent run)`);
  check(await page.isVisible('.ptc .pt-f2') && await page.isVisible('.ptc .pt-f3') && (await t('.pt-dnote')).includes('Diffusion theory total reflectance'), 'photon: fluence map and diffusion comparison');
  await page.selectOption('.ptc .pt-pre', '4'); await page.waitForFunction(() => document.querySelector('.ptc .pt-big').textContent.includes('transmittance 0.36'), null, { timeout: 60000 });
  check((await t('.pt-big')).includes('transmittance 0.36'), 'photon: no-scatter preset gives exp(-1) transmittance');
  await page.waitForFunction(() => document.querySelector('.ptc .pt-stop').hidden, null, { timeout: 60000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ptc .pt-csv')]); const f = OUT + 'pt.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('depth_cm'), 'photon: CSV download'); }
  await page.fill('.ptc .pt-layers', '1.0, 1, abc, 0.9, inf'); await page.click('.ptc .pt-run'); await page.waitForTimeout(400);
  check((await t('.pt-err')).includes('not a number') && !(await t('.pt-err')).includes('NaN'), 'photon: bad layer gives a friendly message');
  await page.click('.ptc .pt-m-gamma'); await page.click('.ptc .pt-run'); await page.waitForSelector('.ptc .pt-gammafigs:not([hidden]) .pt-t td', { timeout: 60000 });
  await page.waitForFunction(() => document.querySelector('.ptc .pt-stop').hidden, null, { timeout: 60000 });
  check((await t('.pt-big')).includes('build-up 3.') && (await t('.pt-facts')).includes('0.1198'), 'photon: water-like gamma slab (exp(-2.121) = 0.1198, build-up above 3)');
  await page.fill('.ptc .pg-pp', '0.5'); await page.click('.ptc .pt-run'); await page.waitForTimeout(400);
  check((await t('.pt-err')).includes('1022'), 'photon: pair production below threshold message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ptc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'photon-transport.pdf', 'photon: PDF report'); }
};
