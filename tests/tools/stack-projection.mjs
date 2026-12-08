// #T1351 Stack projection
import { fileURLToPath } from 'node:url';
export const path = '/science/stack-projection/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/stack-projection/`); await page.waitForTimeout(500);
  await page.click('.sp .sp-ex'); await page.waitForTimeout(400);
  const facts = async () => (await page.textContent('.sp .sp-facts')).replace(/\s+/g, ' ');
  check((await facts()).includes('96 × 96 pixels, 2 channels, 9 slices') && (await facts()).includes('maximum of slices 1 to 9'), 'stack-projection: example opens as 2 channels, 9 slices, maximum projection');
  check((await facts()).includes('86 to 5606'), 'stack-projection: channel 1 maximum projection runs 86 to 5606');
  await page.selectOption('.sp .sp-mode', 'mean');
  check((await facts()).includes('83.11 to 2121.89'), 'stack-projection: average projection peaks at 2121.9');
  await page.selectOption('.sp .sp-mode', 'sum');
  check((await facts()).includes('748 to 19097'), 'stack-projection: sum projection peaks at 19097');
  await page.selectOption('.sp .sp-mode', 'max'); await page.fill('.sp .sp-z1', '3');
  check((await facts()).includes('slices 1 to 3') && (await facts()).includes('3637'), 'stack-projection: slices 1 to 3 give a maximum of 3637');
  await page.fill('.sp .sp-z1', '-4'); check(!(await page.textContent('.sp')).includes('NaN') && (await facts()).includes('slices 1 to'), 'stack-projection: a bad slice number is kept in range, no NaN');
  await page.locator('.sp label.ax-check', { has: page.locator('.sp-ortho') }).click(); await page.waitForTimeout(200);
  check(await page.isVisible('.sp .sp-cvxz') && await page.isVisible('.sp .sp-cvyz'), 'stack-projection: orthogonal views appear');
  // A real multi-page 16-bit TIFF from a file
  await page.setInputFiles('.sp .sp-file', fileURLToPath(new URL('../fixtures/stack-projection-ij.tif', import.meta.url))); await page.waitForTimeout(500);
  check((await page.textContent('.sp .sp-info')).includes('5 planes of 16 × 12, 16-bit, pixel 0.25 µm'), 'stack-projection: ImageJ TIFF read with its pixel size');
  await page.selectOption('.sp .sp-nch', '1'); await page.selectOption('.sp .sp-mode', 'max');
  check((await facts()).includes('16 × 12 pixels, 1 channel, 5 slices, 4 × 3 µm'), 'stack-projection: 16 x 12 pixels at 0.25 um is 4 x 3 um');
  const dl = page.waitForEvent('download'); await page.click('.sp .sp-tif'); const d = await dl;
  check(d.suggestedFilename().endsWith('-max-ch1.tif'), 'stack-projection: TIFF download is named for the projection');
  const { fileURLToPath: f2p } = await import('node:url'); const fx = (n) => f2p(new URL('../fixtures/' + n, import.meta.url));
  await page.setInputFiles('.sp .sp-file', fx('czi/scenes.czi')); await page.waitForFunction(() => /scenes\.czi/.test(document.querySelector('.sp .sp-info')?.textContent || ''), null, { timeout: 60000 });
  check(/2 scenes in this file: loaded scene 1/.test(await page.textContent('.sp .sp-info')), 'stack-projection: a multi-scene CZI shows a note saying which scene was loaded: ' + (await page.textContent('.sp .sp-info')).slice(0, 200));
  await page.setInputFiles('.sp .sp-file', fx('microscopy-tiff/ome-two-series.ome.tif')); await page.waitForFunction(() => /ome-two-series/.test(document.querySelector('.sp .sp-info')?.textContent || ''), null, { timeout: 60000 });
  check(/holds 2 images/.test(await page.textContent('.sp .sp-info')), 'stack-projection: an OME-TIFF with two images shows a note about the other one');
};
