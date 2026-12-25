// #T1656 Micromagnetics
export const path = '/science/micromagnetics/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/micromagnetics/`); await page.waitForSelector('.mm .mm-swf div', { timeout: 30000 });
  const t = (c) => page.textContent('.mm ' + c), wait = () => page.waitForTimeout(700);
  check((await t('.mm-swf')).includes('459.5 kA/m') && (await t('.mm-swf')).includes('577.5 mT'), 'micromag: cobalt sphere H_K = 459.5 kA/m');
  check((await t('.mm-swf')).includes('302.6 mT'), 'micromag: switching field at 30 degrees is 302.6 mT');
  await page.fill('.mm .mm-psi', '0'); await wait();
  check((await t('.mm-swf')).includes('577.5 mT') && (await t('.mm-swf')).includes('Remanence1'), 'micromag: at 0 degrees the switching field is H_K and remanence 1');
  await page.click('.mm .mm-tabs button[data-t=fmr]'); await wait();
  await page.selectOption('.mm .mm-mat', '1'); await page.selectOption('.mm .mm-shape', 'filmip'); await wait(); await page.waitForTimeout(800);
  check((await t('.mm-fbig')).includes('103.6 mT'), 'micromag: permalloy film in plane resonates at 103.6 mT for 9.5 GHz (' + await t('.mm-fbig') + ')');
  await page.click('.mm .mm-tabs button[data-t=dyn]'); await page.selectOption('.mm .mm-mat', '5'); await page.selectOption('.mm .mm-shape', 'sphere'); await page.fill('.mm .mm-bd', '9000'); await page.fill('.mm .mm-thd', '175'); await wait(); await page.waitForTimeout(500);
  check((await t('.mm-dbig')).startsWith('Switched'), 'micromag: a field far above the switching field flips the magnet: ' + await t('.mm-dbig'));
  await page.fill('.mm .mm-bd', '300'); await wait(); await page.waitForTimeout(400);
  check((await t('.mm-dbig')).startsWith('Did not switch'), 'micromag: a small field does not switch it');
  await page.click('.mm .mm-tabs button[data-t=wall]'); await page.selectOption('.mm .mm-mat', '0'); await wait(); await page.waitForTimeout(400);
  check((await t('.mm-wf')).includes('9.235 mJ/m²') && (await t('.mm-wf')).includes('5.631 nm'), 'micromag: cobalt wall energy 9.235 mJ/m2 and delta 5.631 nm');
  await page.fill('.mm .mm-k', '0'); await wait();
  check((await t('.mm-wf')).includes('K₁ must be above 0'), 'micromag: friendly message with no anisotropy');
  await page.fill('.mm .mm-ms', '-5'); await wait(); check((await t('.mm-err')).includes('Saturation magnetisation'), 'micromag: bad Ms message');
  await page.fill('.mm .mm-ms', '1420'); await page.fill('.mm .mm-k', '410'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mm .mm-csv')]); const f = OUT + 'mm.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 100 && r[0] === 'x_nm,theta_numerical,theta_exact', 'micromag: CSV download'); }
};
