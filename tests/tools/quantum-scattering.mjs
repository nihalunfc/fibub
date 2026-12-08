// #T1673 Quantum scattering
export const path = '/science/quantum-scattering/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/quantum-scattering/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.qsc ' + c), wait = (ms = 3000) => page.waitForTimeout(ms);
  check((await t('.qs-big')).includes('σ = 81.2') , 'scattering: Woods-Saxon l = 3 resonance case gives sigma = 81.2 at E = 1.3');
  check((await t('.qs-res')).includes('1.31') && (await t('.qs-res')).includes('3'), 'scattering: the l = 3 resonance near E = 1.31 is listed');
  check(await page.isVisible('.qsc .qs-f2') && await page.isVisible('.qsc .qs-f3') && await page.isVisible('.qsc .qs-f4'), 'scattering: figures visible');
  await page.selectOption('.qsc .qs-pre', 'well'); await wait();
  check((await t('.qs-lowe')).includes('1.570') && (await t('.qs-facts')).includes('Scattering length'), 'scattering: square well scattering length 1.570');
  check((await t('.qs-bnd')).includes('−0.93') || (await t('.qs-bnd')).includes('-0.93'), 'scattering: s-wave bound state at -0.93');
  await page.selectOption('.qsc .qs-pre', 'hard'); await wait();
  check((await t('.qs-lowe')).includes('a_s = 1 ') || (await t('.qs-lowe')).includes('a_s = 1.00'), 'scattering: hard sphere scattering length = radius');
  await page.fill('.qsc .qs-E', '0'); await wait(800);
  check((await t('.qs-err')).includes('greater than 0'), 'scattering: zero energy gives a friendly message');
  await page.fill('.qsc .qs-E', '1'); await page.selectOption('.qsc .qs-kind', 'typed'); await page.fill('.qsc .qs-f', 'foo(r)'); await wait(800);
  check((await t('.qs-err')).startsWith('Formula'), 'scattering: bad formula gives a message');
  await page.fill('.qsc .qs-f', 'V0*exp(-r/a)'); await page.fill('.qsc .qs-V0', '-2'); await wait(2500);
  check((await t('.qs-big')).startsWith('σ ='), 'scattering: own formula works');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qsc .qs-csv2')]); const f = OUT + 'qs.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 182 && r[0].startsWith('theta_deg'), 'scattering: dsigma/dOmega CSV'); }
};
