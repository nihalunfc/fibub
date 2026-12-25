// #T1706 Cell tracker
export const path = '/science/cell-tracker/';
export default async ({ page, check, BASE, OUT, writeFileSync, readFileSync }) => {
  await page.goto(`${BASE}/science/cell-tracker/`); await page.waitForFunction(() => /tracks from/.test(document.querySelector('.ct-big')?.textContent || ''), null, { timeout: 30000 });
  const t = (c) => page.textContent('.ct ' + c), wait = (ms = 1500) => page.waitForTimeout(ms);
  check((await t('.ct-big')) === '14 tracks from 419 spots in 30 frames', 'cell-tracker: the example finds its 14 particles and links them');
  check((await t('.ct-facts')).includes('Median speed') && (await t('.ct-tab')).includes('Straight') && await page.isVisible('.ct .ct-msd') && await page.isVisible('.ct .ct-rose'), 'cell-tracker: statistics, table, MSD plot and trajectories are shown');
  await page.fill('.ct .ct-t', '1000'); await wait();
  check((await t('.ct-err2')).includes('No spots found'), 'cell-tracker: a threshold that finds nothing gives a friendly message');
  await page.fill('.ct .ct-t', '6'); await wait();
  check((await t('.ct-big')).startsWith('14 tracks'), 'cell-tracker: back to a good threshold, the tracks return');
  await page.fill('.ct .ct-ld', '0.5'); await wait();
  check(!(await t('.ct-big')).startsWith('14 tracks'), 'cell-tracker: a tiny linking distance breaks most tracks');
  await page.fill('.ct .ct-ld', '8'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ct .ct-csvt')]); const f = OUT + 'ct-tracks.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 15 && r[0].includes('straightness'), 'cell-tracker: tracks CSV has 14 rows and a header'); }
  // own frames: a dot moving 8 px a frame in four PNG files
  const frames = await page.evaluate(() => Array.from({ length: 4 }, (_, i) => { const c = document.createElement('canvas'); c.width = 80; c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 80, 40); const g = x.createRadialGradient(15 + 8 * i, 20, 0, 15 + 8 * i, 20, 4); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 80, 40); return c.toDataURL('image/png').split(',')[1]; }));
  const files = frames.map((b, i) => { const f = OUT + `ct-f${i}.png`; writeFileSync(f, Buffer.from(b, 'base64')); return f; });
  await page.fill('.ct .ct-ml', '3'); await page.setInputFiles('.ct .ct-file', files); await wait(1500); await page.fill('.ct .ct-ld', '10'); await wait(1500);
  check((await t('.ct-info')).startsWith('4 frames of 80 × 40') && (await t('.ct-big')).startsWith('1 track from'), 'cell-tracker: four opened pictures give one track');
  // ---- 3-D, several channels and division (upgrade of 2026-12-08); the 2-D checks above are unchanged ----
  await page.click('.ct .ct-ex3'); await page.waitForFunction(() => /^7 tracks from/.test(document.querySelector('.ct-big')?.textContent || ''), null, { timeout: 120000 });
  check((await t('.ct-info')).includes('12 time points × 2 channels × 10 slices') && await page.isVisible('.ct .ct-zsl') && await page.isVisible('.ct .ct-zpl'), 'cell-tracker 3-D: the 3-D example opens with its layout, slice slider and depth plot');
  check((await t('.ct-evl')).includes('track 5 divides into tracks 6 and 7') && (await t('.ct-tab')).includes('Parent'), 'cell-tracker 3-D: the division is listed (track 5 into 6 and 7) with a Parent column');
  check((await t('.ct-cot')).includes('7 of the 7 tracks') && await page.isVisible('.ct .ct-rpl') && (await t('.ct-inh')).includes('Mean ratio'), 'cell-tracker 3-D: channel 2 is tracked, all 7 tracks have a partner, and the ratio plot is shown');
  { const [dd] = await Promise.all([page.waitForEvent('download'), page.click('.ct .ct-csvi')]); const f = OUT + 'ct-intensity.csv'; await dd.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].includes('ratio_ch2_over_ch1') && r.length > 60, 'cell-tracker 3-D: the intensity CSV has a ratio column and a row per spot'); }
  { const [dd] = await Promise.all([page.waitForEvent('download'), page.click('.ct .ct-csvt')]); const f = OUT + 'ct-tracks3d.csv'; await dd.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].includes('parent_tracks') && r[0].includes('z_start') && r.length === 8, 'cell-tracker 3-D: the tracks CSV has z, parent and child columns'); }
  await page.fill('.ct .ct-lz', '7'); await page.press('.ct .ct-lz', 'Tab'); await wait(800);
  check((await t('.ct-err')).includes('cannot be split'), 'cell-tracker 3-D: a layout that does not divide the planes gives a clear message');
  await page.fill('.ct .ct-lz', '10'); await page.press('.ct .ct-lz', 'Tab'); await page.waitForFunction(() => /^7 tracks from/.test(document.querySelector('.ct-big')?.textContent || ''), null, { timeout: 120000 });
  // own file: an ImageJ hyperstack TIFF, 2 channels x 3 slices x 5 time points, one bright spot moving in x at slice 2
  { const w = 40, h = 30, C = 2, Z = 3, T = 5, desc = `ImageJ=1.53t\nimages=${C * Z * T}\nchannels=${C}\nslices=${Z}\nframes=${T}\nspacing=2.0\nunit=micron\n\0`, n = w * h * C * Z * T, ifd = 8, nent = 10, dOff = ifd + 2 + nent * 12 + 4, pOff = dOff + desc.length, buf = Buffer.alloc(pOff + n);
    let o = ifd; buf.write('II', 0); buf.writeUInt16LE(42, 2); buf.writeUInt32LE(ifd, 4); buf.writeUInt16LE(nent, o); o += 2;
    const ent = (tag, type, cnt, val) => { buf.writeUInt16LE(tag, o); buf.writeUInt16LE(type, o + 2); buf.writeUInt32LE(cnt, o + 4); buf.writeUInt32LE(val, o + 8); o += 12; };
    ent(256, 3, 1, w); ent(257, 3, 1, h); ent(258, 3, 1, 8); ent(259, 3, 1, 1); ent(262, 3, 1, 1); ent(270, 2, desc.length, dOff); ent(273, 4, 1, pOff); ent(277, 3, 1, 1); ent(278, 3, 1, h); ent(279, 4, 1, n);
    buf.writeUInt32LE(0, o); buf.write(desc, dOff, 'latin1');
    for (let t = 0; t < T; t++) for (let z = 0; z < Z; z++) for (let c = 0; c < C; c++) { const base = pOff + (((t * Z + z) * C + c) * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = 8 + 5 * t, dz = z - 1; const nz = ((x * 7919 + y * 104729 + z * 1299709 + c * 15485863 + t * 32452843) % 9) - 4, v = 20 + nz * 0.5 + (c ? 60 : 120) * Math.exp(-((x - cx) ** 2 + (y - 15) ** 2) / 8 - dz * dz / 1.5); buf[base + y * w + x] = Math.round(v); } }
    const f = OUT + 'ct-hyper.tif'; writeFileSync(f, buf);
    await page.fill('.ct .ct-ml', '4'); await page.setInputFiles('.ct .ct-file', f); await page.waitForFunction(() => /track/.test(document.querySelector('.ct-big')?.textContent || '') && /5 time points × 2 channels × 3 slices/.test(document.querySelector('.ct-info')?.textContent || ''), null, { timeout: 60000 });
    check((await page.inputValue('.ct .ct-lc')) === '2' && (await page.inputValue('.ct .ct-lz')) === '3' && (await page.inputValue('.ct .ct-zs')) === '2', 'cell-tracker 3-D: an ImageJ hyperstack TIFF fills in its channels, slices and z step itself');
    await page.fill('.ct .ct-ld', '8'); await wait(4000);
    check((await t('.ct-big')).startsWith('1 track from'), 'cell-tracker 3-D: the moving spot in an opened 3-D, 2-channel TIFF gives one track'); }
  const { fileURLToPath: f2p } = await import('node:url'); const fx = (n) => f2p(new URL('../fixtures/' + n, import.meta.url));
  await page.setInputFiles('.ct .ct-file', fx('microscopy-tiff/ome-two-series.ome.tif')); await page.waitForFunction(() => /holds 2 images/.test(document.querySelector('.ct .ct-info')?.textContent || ''), null, { timeout: 60000 }).catch(() => {});
  const ci = await page.textContent('.ct .ct-info'); check(/holds 2 images/.test(ci), 'cell-tracker: an OME-TIFF with two images shows which one was loaded: ' + ci.slice(0, 200));
};
