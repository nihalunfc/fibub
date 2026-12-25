// #T1743 Cosmic recombination
export const path = '/science/cosmic-recombination/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/cosmic-recombination/`); await page.waitForTimeout(1500);
  const facts = () => page.textContent('.rcb .rc-facts'), wait = () => page.waitForTimeout(700);
  check((await page.textContent('.rcb .rc-big')).includes('Last scattering at z ≈ 1090'), 'cosmic-recombination: default headline gives z_* near 1090');
  { const t = await facts(); check(t.includes('1273') && t.includes('1369') && /144\.\d/.test(t) && /1\.040/.test(t), 'cosmic-recombination: half-ionised redshift, Saha, sound horizon and theta_*'); }
  check(await page.isVisible('.rcb .rc-f1') && await page.isVisible('.rcb .rc-f2') && await page.isVisible('.rcb .rc-f4'), 'cosmic-recombination: figures show');
  await page.selectOption('.rcb .rc-pre', 'plain'); await wait();
  check((await page.inputValue('.rcb .rc-fudge')) === '1' && (await page.textContent('.rcb .rc-big')).includes('z ≈ 1089'), 'cosmic-recombination: no fudge factor moves z_* to 1089');
  await page.selectOption('.rcb .rc-pre', 'reion'); await wait();
  check((await facts()).includes('Reionisation optical depth'), 'cosmic-recombination: reionisation adds tau_reio');
  await page.fill('.rcb .rc-Ob', '0.5'); await wait(); await page.fill('.rcb .rc-Om', '0.3'); await wait();
  check((await page.textContent('.rcb .rc-err')).includes('Ωb'), 'cosmic-recombination: baryons above matter gives a message');
  await page.fill('.rcb .rc-Om', '0.315'); await page.fill('.rcb .rc-Ob', '0.0493'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rcb .rc-csv')]); const f = OUT + 'rc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 300 && r[0].startsWith('z,x_e,x_e_Saha'), 'cosmic-recombination: CSV download'); }
};
