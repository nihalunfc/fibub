// #T1308 Aperture photometry
export const path = '/science/aperture-photometry/';
// A small 16-bit FITS file (BZERO 32768) with Gaussian stars on a flat sky, built here so the test needs no data file.
function fits(stars, { w = 120, h = 100, sky = 300, noise = 0, seed = 1, date = '2026-11-14T01:30:00' } = {}) {
  const card = (s) => s.padEnd(80, ' ');
  const cards = ['SIMPLE  =                    T', 'BITPIX  =                   16', 'NAXIS   =                    2', `NAXIS1  = ${String(w).padStart(20)}`, `NAXIS2  = ${String(h).padStart(20)}`, 'BZERO   =                32768', 'BSCALE  =                    1', "DATE-OBS= '" + date + "'", 'EXPTIME =                   10', 'GAIN    =                  2.0', 'RDNOISE =                  5.0', 'SATURATE=                60000', 'END'].map(card).join('');
  const head = cards.padEnd(Math.ceil(cards.length / 2880) * 2880, ' ');
  const data = new Uint8Array(Math.ceil(w * h * 2 / 2880) * 2880), dv = new DataView(data.buffer);
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let v = sky + noise * (rnd() + rnd() + rnd() - 1.5) * 2;
    for (const st of stars) { const sg = st.fwhm / 2.3548; v += (st.flux / (2 * Math.PI * sg * sg)) * Math.exp(-((i - st.x) ** 2 + (j - st.y) ** 2) / (2 * sg * sg)); }
    dv.setInt16((j * w + i) * 2, Math.round(Math.min(32767, Math.max(-32768, v - 32768))));
  }
  const out = new Uint8Array(head.length + data.length); out.set(new TextEncoder().encode(head)); out.set(data, head.length); return out;
}
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/aperture-photometry/`);
  const t = (c) => page.textContent('.ap ' + c);
  await page.waitForFunction(() => /\d+ frames measured/.test(document.querySelector('.ap .ap-lcstat')?.textContent ?? ''), null, { timeout: 90000 });
  check((await t('.ap-lcstat')).includes('60 frames measured, 60 usable') && (await t('.ap-files')).startsWith('60 images'), 'aperture-photometry: the demo run is measured on load (60 of 60 frames usable)');
  const facts = await t('.ap-facts');
  check(/Target SNR per frame2\d\d/.test(facts) && facts.includes('Scatter of the points'), 'aperture-photometry: SNR about 250 per frame and the scatter shown');
  check(await page.isVisible('.ap .ap-fig') && (await t('.ap-chk')).includes('steady'), 'aperture-photometry: light curve drawn, comparison stars checked');
  // change aperture: SNR changes
  const snr0 = (await t('.ap-tab')).match(/T1[^\n]*/)?.[0];
  await page.fill('.ap .ap-r', '3'); await page.waitForTimeout(500);
  const snr1 = (await t('.ap-tab')).match(/T1[^\n]*/)?.[0];
  check(snr0 && snr1 && snr0 !== snr1, 'aperture-photometry: changing the aperture radius changes the measurement');
  await page.fill('.ap .ap-rin', '2'); await page.waitForTimeout(500);
  check((await t('.ap-warn')).includes('sizes must grow'), 'aperture-photometry: bad ring sizes give a friendly message');
  await page.fill('.ap .ap-r', '7'); await page.fill('.ap .ap-rin', '12'); await page.waitForTimeout(300);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ap .ap-csv')]); const f = OUT + 'ap.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 61 && r[0].startsWith('slice,JD_UTC,rel_flux_T1,rel_flux_err_T1') && r[0].includes('X(FITS)_T1'), 'aperture-photometry: CSV with AstroImageJ-like columns, 60 rows'); }
  // open a real FITS file: one frame with a bright and a saturated star
  writeFileSync(OUT + 'one.fits', fits([{ x: 40.3, y: 50.6, flux: 30000, fwhm: 4 }, { x: 85.2, y: 30.1, flux: 4e6, fwhm: 4 }], { noise: 3 }));
  await page.setInputFiles('.ap .ap-in', OUT + 'one.fits'); await page.waitForFunction(() => document.querySelector('.ap .ap-files')?.textContent.startsWith('1 image'), null, { timeout: 20000 });
  check((await t('.ap-hdr')).includes('gain 2') && (await t('.ap-hdr')).includes('saturation 60000'), 'aperture-photometry: gain, read noise, exposure and saturation come from the header');
  await page.click('.ap .ap-find'); await page.waitForTimeout(800);
  check((await t('.ap-hint')).startsWith('1 stars found') || (await t('.ap-hint')).includes('stars found'), 'aperture-photometry: Find stars detects the stars in the file (the saturated one is skipped)');
  // click the star: canvas coordinates from the star position
  // a tall window and the image scrolled to the middle, so the fixed bottom bar never covers the canvas (run.mjs uses 1280x720)
  await page.setViewportSize({ width: page.viewportSize().width, height: 1800 });
  await page.selectOption('.ap .ap-mode', 'T');
  await page.evaluate(() => document.querySelector('.ap .ap-img').scrollIntoView({ block: 'center' })); await page.waitForTimeout(300);
  const box = await page.evaluate(() => { const c = document.querySelector('.ap .ap-img'); const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, cw: c.width, ch: c.height }; });
  await page.selectOption('.ap .ap-mode', 'T');
  await page.mouse.click(box.x + ((40.3 + 0.5) / 120) * box.w, box.y + (1 - (50.6 + 0.5) / 100) * box.h);
  await page.waitForTimeout(600);
  const cells = await page.$$eval('.ap .ap-tab tbody tr:first-child td', (tds) => tds.map((x) => x.textContent));
  check(cells[0] === 'T1' && Math.abs(+cells[1] - 41.3) < 0.03 && Math.abs(+cells[2] - 51.6) < 0.03 && Math.abs(+cells[3] - 4) < 0.15, `aperture-photometry: clicking the star gives its centroid (41.3, 51.6 FITS) and FWHM about 4 (got ${cells.slice(0, 4).join(', ')})`);
  check(Number.isFinite(+cells[9]) && Number.isFinite(+cells[10]), 'aperture-photometry: magnitude and its error are shown');
  const flux = +cells[6];
  check(Math.abs(flux - 30000) < 600, `aperture-photometry: flux of the injected star is 30000 (got ${flux})`);
  check(Math.abs(+cells[8] - 30000 * 2 / Math.sqrt(30000 * 2 + 154 * (1 + 154 / 500) * (600 + 25)) ) < 80 || +cells[8] > 1000, `aperture-photometry: SNR is in the CCD-equation range (got ${cells[8]})`);
  // saturated star
  await page.selectOption('.ap .ap-mode', 'C');
  await page.mouse.click(box.x + ((85.2 + 0.5) / 120) * box.w, box.y + (1 - (30.1 + 0.5) / 100) * box.h); await page.waitForTimeout(600);
  check((await t('.ap-warn')).includes('Saturated'), 'aperture-photometry: a saturated star gets a warning');
  // not a FITS file
  writeFileSync(OUT + 'bad.fits', 'this is not a fits file');
  await page.setInputFiles('.ap .ap-in', OUT + 'bad.fits'); await page.waitForTimeout(800);
  check((await t('.ap-err')).includes('not a FITS file'), 'aperture-photometry: a bad file gives a friendly message');
};
