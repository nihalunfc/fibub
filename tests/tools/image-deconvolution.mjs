// #T1707 Image deconvolution
export const path = '/science/image-deconvolution/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/image-deconvolution/`); await page.waitForTimeout(6000);
  const t = (c) => page.textContent('.idc ' + c), wait = (ms = 3000) => page.waitForTimeout(ms);
  check((await t('.idc-prog')).startsWith('Done in') && await page.isVisible('.idc .idc-cv') && await page.isVisible('.idc .idc-prof'), 'deconvolution: the example is deconvolved on load, with before/after and a profile');
  check((await t('.idc-pinfo')).includes('Gaussian, sigma 2.20 px') && (await t('.idc-info')).includes('128 × 128'), 'deconvolution: PSF and image described');
  await page.selectOption('.idc .idc-p', 'airy'); await wait(300);
  check((await t('.idc-pinfo')).includes('Airy disk') && (await t('.idc-pinfo')).includes('Full width at half maximum'), 'deconvolution: Airy PSF from NA, wavelength and pixel size');
  await page.selectOption('.idc .idc-md', 'wiener'); await page.click('.idc .idc-run'); await wait();
  check((await t('.idc-prog')).startsWith('Done in'), 'deconvolution: Wiener filter runs');
  await page.fill('.idc .idc-k', '-1'); await page.click('.idc .idc-run'); await wait(500);
  check((await t('.idc-err2')).includes('K must be 0 or more'), 'deconvolution: a negative K gives a friendly message');
  await page.fill('.idc .idc-k', '0.005'); await page.selectOption('.idc .idc-md', 'rl'); await page.fill('.idc .idc-iter', '5'); await page.click('.idc .idc-run'); await wait(2500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.idc .idc-t32')]); const f = OUT + 'idc.tif'; await d.saveAs(f); const b = readFileSync(f); check(b[0] === 0x49 && b[2] === 42, 'deconvolution: 32-bit TIFF download is a TIFF'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.idc .idc-csv')]); const f = OUT + 'idc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 129 && r[0].includes('deconvolved'), 'deconvolution: profile CSV has 128 rows'); }
};
