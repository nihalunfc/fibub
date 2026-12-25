// #T1826 Weak lensing
export const path = '/science/weak-lensing/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/weak-lensing/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.wlc ' + c), wait = () => page.waitForTimeout(250);
  check((await t('.wl-big')).includes('κ = 0.0303') && (await t('.wl-big')).includes('γ_t = 0.0460') && (await t('.wl-big')).includes('g_t = 0.0474'), 'weaklens: default NFW profile at 1 Mpc');
  check((await t('.wl-facts')).includes('2.83e3') || (await t('.wl-facts')).includes('2835'), 'weaklens: critical density shown');
  check((await t('.wl-fbig')).startsWith('M₂₀₀ = ') && (await t('.wl-ffacts')).includes('χ² / dof') && await page.isVisible('.wlc .wl-fig3'), 'weaklens: example fit result and figure');
  await page.fill('.wlc .wl-mass', '1e15'); await page.fill('.wlc .wl-c', '4'); await wait();
  await page.selectOption('.wlc .wl-u', 'mpc'); await wait();
  check((await t('.wl-facts')).includes('1.86 Mpc') && (await t('.wl-facts')).includes('465.6 kpc') || (await t('.wl-facts')).includes('466 kpc'), 'weaklens: r200 and rs for 1e15, c = 4 (scipy)');
  await page.selectOption('.wlc .wl-pre', '3'); await wait();
  check((await t('.wl-facts')).includes('arcsec') && (await t('.wl-big')).includes('κ = '), 'weaklens: isothermal preset');
  await page.selectOption('.wlc .wl-pre', '0'); await wait();
  await page.fill('.wlc .wl-zs', '0.2'); await wait();
  check((await t('.wl-err')).includes('Source redshift'), 'weaklens: friendly message when the source is in front');
  await page.fill('.wlc .wl-zs', '1'); await wait();
  await page.fill('.wlc .wl-in', 'r\tg\ts\n1\t0.1\t0.01\n2\t0.05'); await wait();
  check(((await t('.wl-ferr')) || '').includes('Row') || ((await t('.wl-ferr')) || '').includes('three columns'), 'weaklens: bad data message');
  await page.click('.wlc .wl-mock'); await wait();
  check((await t('.wl-fbig')).startsWith('M₂₀₀ = ') && !(await t('.wl-fbig')).includes('NaN'), 'weaklens: simulated catalogue is fitted');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.wlc .wl-csv')]); const f = OUT + 'wl.csv'; await d.saveAs(f);
  const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 91 && r[0].startsWith('R_Mpc'), 'weaklens: profile CSV');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.wlc .dl button[data-f=pdf]')]); check((await d2.suggestedFilename()) === 'weak-lensing.pdf', 'weaklens: PDF report');
};
