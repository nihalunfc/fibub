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
  // ---- 3-D z-stacks ----
  const z = (c) => page.textContent('.idc ' + c), vis = (c) => page.isVisible('.idc ' + c);
  check(!(await vis('.idz-main')), 'deconvolution 3-D: the 3-D section stays hidden until a stack is opened');
  await page.click('.idc .idz-ex'); await page.waitForFunction(() => document.querySelector('.idc .idz-prog')?.textContent.startsWith('Done in'), null, { timeout: 120000 });
  check(await vis('.idz-res') && await vis('.idz-cv') && await vis('.idz-cxz') && await vis('.idz-cyz') && !(await vis('.idc-main')), 'deconvolution 3-D: the example stack is deconvolved on a click, with the slice and both side views, and the 2-D section steps aside');
  check((await z('.idz-info')).includes('64 × 64 × 24') && (await z('.idz-pinfo')).includes('Gaussian, sigma 1.80 voxels'), 'deconvolution 3-D: stack and PSF described');
  const h = async (c) => page.evaluate((c) => { const e = document.querySelector('.idc ' + c); return e.width / e.height; }, c);
  check(Math.abs((await h('.idz-cxz')) - 64 / 24) < 0.01 && Math.abs((await page.evaluate(() => { const e = document.querySelector('.idc .idz-cxz'); return e.getBoundingClientRect().width / e.getBoundingClientRect().height; })) - 64 / (24 * 3)) < 0.05, 'deconvolution 3-D: the side view is stretched to real depth (300 nm slices, 100 nm pixels)');
  const sum = () => page.evaluate(() => { const c = document.querySelector('.idc .idz-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; return s; });
  const s1 = await sum(); await page.check('.idc .idz-mip'); const s2 = await sum(); check(s2 > s1, 'deconvolution 3-D: maximum-intensity projection is brighter than one slice'); await page.uncheck('.idc .idz-mip');
  await page.fill('.idc .idz-z', '3'); await page.dispatchEvent('.idc .idz-z', 'input'); check((await z('.idz-zv')).startsWith('4 of 24'), 'deconvolution 3-D: the slice slider moves');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.idc .idz-t32')]); const f = OUT + 'idz32.tif'; await d.saveAs(f); const b = readFileSync(f); const dv = new DataView(b.buffer, b.byteOffset, b.length);
    check(b[0] === 0x49 && dv.getUint16(2, true) === 42 && b.length > 64 * 64 * 24 * 4 && /slices=24/.test(b.toString('latin1', 0, b.length)), 'deconvolution 3-D: 32-bit TIFF stack has 24 slices and the right size'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.idc .idz-t16')]); const f = OUT + 'idz16.tif'; await d.saveAs(f); const b = readFileSync(f); check(b.length > 64 * 64 * 24 * 2 && b.length < 64 * 64 * 24 * 4, 'deconvolution 3-D: 16-bit TIFF stack is smaller than the 32-bit one'); }
  await page.selectOption('.idc .idz-p', 'bw'); await wait(300);
  check((await z('.idz-pinfo')).includes('Born-Wolf widefield PSF') && (await z('.idz-pinfo')).includes('x ') && (await z('.idz-est')).includes('million voxels'), 'deconvolution 3-D: Born-Wolf PSF and the size and time estimate are shown');
  await page.selectOption('.idc .idz-md', 'wiener'); await page.click('.idc .idz-run'); await page.waitForFunction(() => document.querySelector('.idc .idz-prog')?.textContent.startsWith('Done in'), null, { timeout: 120000 }); check(true, 'deconvolution 3-D: Wiener filter runs on the stack');
  await page.selectOption('.idc .idz-md', 'rl'); await page.fill('.idc .idz-iter', '200'); await page.dispatchEvent('.idc .idz-iter', 'input'); await page.click('.idc .idz-run'); await wait(500);
  check(await vis('.idz-warn') && (await z('.idz-warn')).includes('This will be slow') && !(await vis('.idz-stop')), 'deconvolution 3-D: a slow run is warned about with an estimate before it starts'); await page.click('.idc .idz-run'); await wait(1500);
  check(await vis('.idz-stop'), 'deconvolution 3-D: Stop button shows while it runs'); await page.click('.idc .idz-stop'); check((await z('.idz-prog')).startsWith('Stopped'), 'deconvolution 3-D: Stop ends the run and keeps the last iteration');
  // a TIFF stack from a file: calibration is read, a single-plane TIFF is refused
  await page.setInputFiles('.idc .idz-file', new URL('../fixtures/dec3d-imagej.tif', import.meta.url).pathname); await wait(1200);
  check((await z('.idz-info')).includes('14 × 12 × 5') && (await z('.idz-info')).includes('65 nm') && (await z('.idz-info')).includes('250 nm') && (await page.inputValue('.idc .idz-pz')) === '250', 'deconvolution 3-D: a TIFF stack opens with its pixel size and slice step read from the file');
  await page.setInputFiles('.idc .idz-file', new URL('../fixtures/dec3d-hyper.tif', import.meta.url).pathname); await wait(1200);
  check(await vis('.idz-chl') && await vis('.idz-frl') && (await z('.idz-info')).includes('6 × 5 × 3'), 'deconvolution 3-D: a stack with channels and time points offers a channel and a time point');
  await page.setInputFiles('.idc .idz-files', [{ name: 'a1.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }, { name: 'a2.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }]); await wait(1200);
  check((await z('.idz-info')).includes('2 images joined in name order') && (await z('.idz-info')).includes('1 × 1 × 2'), 'deconvolution 3-D: several images open as slices');
  { const { writeStackTiff } = await import('../../src/lib/sci/deconvolution-3d.ts'); const big = writeStackTiff({ w: 256, h: 256, d: 40, data: new Float32Array(256 * 256 * 40).fill(5) }, 16);
    await page.setInputFiles('.idc .idz-file', { name: 'big.tif', mimeType: 'image/tiff', buffer: Buffer.from(big) }); await wait(2500); await page.selectOption('.idc .idz-p', 'gauss'); await page.click('.idc .idz-run'); await wait(800);
    check((await z('.idz-err2')).includes('too large') && (await z('.idz-err2')).includes('Nothing was started'), 'deconvolution 3-D: a stack that cannot fit gets a clear message, not a freeze'); }
  await page.setInputFiles('.idc .idz-file', { name: 'one.png', mimeType: 'image/png', buffer: Buffer.from('not a tiff') }); await wait(800);
  check((await z('.idz-err')).length > 0, 'deconvolution 3-D: a file that is not a TIFF stack gives a message');
};
