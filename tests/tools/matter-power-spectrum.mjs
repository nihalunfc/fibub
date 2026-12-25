// #T1382 Matter power spectrum
export const path = '/science/matter-power-spectrum/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/matter-power-spectrum/`);
  const t = (c) => page.textContent('.mps ' + c);
  await page.waitForSelector('.mps .mp-facts tbody tr', { timeout: 60000 });
  let f = await t('.mp-facts');
  check(/σ8 at z = 00\.811/.test(f) && /Sound horizon r_s15\d\.\d Mpc/.test(f), `mps: default shows sigma8 0.811 and a sound horizon near 151 Mpc (${f.slice(0, 120)})`);
  check(await page.isVisible('.mps .mp-f1') && await page.isVisible('.mps .mp-f3') && await page.isVisible('.mps .mp-f4'), 'mps: power spectrum, correlation and mass function figures');
  await page.fill('.mps .mp-side-a .mp-Om', '0.25'); await page.waitForTimeout(700);
  f = await t('.mp-facts');
  check(/Ωm h², Ωb h²0\.11\d+/.test(f), `mps: changing Omega_m updates Omega_m h^2 (${f.match(/Ωm h², Ωb h²[^N]*/)?.[0]})`);
  await page.selectOption('.mps .mp-pre', 'planck'); await page.waitForTimeout(500);
  await page.check('.mps .mp-cmp'); await page.waitForTimeout(700);
  check((await page.textContent('.mps .mp-facts thead')).includes('Cosmology B'), 'mps: comparing two cosmologies adds a column');
  await page.fill('.mps .mp-side-a .mp-z', '1'); await page.waitForTimeout(700);
  check(/Growth factor D\(z\)\/D\(0\)0\.6[0-9]/.test(await t('.mp-facts')), 'mps: redshift 1 gives a growth factor near 0.6');
  await page.fill('.mps .mp-R', '8'); await page.waitForTimeout(500);
  check((await t('.mp-look')).includes('σ(R = 8 Mpc/h)'), 'mps: lookup of sigma(R)');
  await page.fill('.mps .mp-side-a .mp-Ob', '0.5'); await page.waitForTimeout(700);
  check((await t('.mp-err')).includes('Ωb'), 'mps: baryons above matter gives a plain message');
  await page.fill('.mps .mp-side-a .mp-Ob', '0.0493'); await page.waitForTimeout(700);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mps .mp-csvp')]); const fn = OUT + 'mps.csv'; await d.saveAs(fn); const r = readFileSync(fn, 'utf8').trim().split('\n'); check(r[0].startsWith('k_h_per_Mpc,P_wiggle_A') && r.length === 301, 'mps: P(k) CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mps .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'matter-power-spectrum.pdf', 'mps: PDF report'); }
};
