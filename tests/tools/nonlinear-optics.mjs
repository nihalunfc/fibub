// #T1829 Nonlinear optics
export const path = '/science/nonlinear-optics/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nonlinear-optics/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.nlo ' + c), wait = () => page.waitForTimeout(300);
  check((await t('.nlo-big')).includes('22.782') , 'nlo: BBO doubling of 1064 nm shows 22.782 degrees');
  check((await t('.nlo-facts')).includes('55.6 mrad') && (await t('.nlo-facts')).includes('0.512'), 'nlo: walk-off and angle acceptance');
  check(await page.isVisible('.nlo .nlo-f1') && await page.isVisible('.nlo .nlo-f2'), 'nlo: both figures drawn');
  await page.click('.nlo [data-p=kdp-shg2]'); await wait();
  check((await t('.nlo-big')).includes('59.13'), 'nlo: KDP type II 59.13 degrees');
  await page.click('.nlo [data-p=bbo-spdc]'); await wait();
  check((await t('.nlo-big')).includes('28.81') && (await t('.nlo-tab')).includes('Photon pairs'), 'nlo: SPDC degenerate angle and pairs');
  await page.click('.nlo [data-p=ln-qpm]'); await wait();
  check((await t('.nlo-big')).includes('6.784'), 'nlo: LiNbO3 QPM period 6.784 um');
  await page.fill('.nlo .nlo-T', '100'); await wait();
  check((await t('.nlo-big')).includes('6.678'), 'nlo: period at 100 C');
  await page.click('.nlo [data-p=bbo-shg]'); await wait();
  await page.fill('.nlo .nlo-a', '-5'); await wait();
  check((await t('.nlo-err')).includes('wavelength'), 'nlo: bad wavelength gives a friendly message');
  await page.fill('.nlo .nlo-a', '1064'); await page.selectOption('.nlo .nlo-cr', 'kdp'); await page.selectOption('.nlo .nlo-pol', 'vvc'); await wait();
  check((await t('.nlo-big')).includes('No phase-matching'), 'nlo: impossible type says so');
  { await page.click('.nlo [data-p=lbo-shg]'); await wait(); const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nlo .nlo-csv')]); const f = OUT + 'nlo.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 10 && r[0].includes('angle_deg'), 'nlo: tuning curve CSV'); }
  check((await t('.nlo-big')).includes('11.61'), 'nlo: LBO xy plane 11.61 degrees');
};
