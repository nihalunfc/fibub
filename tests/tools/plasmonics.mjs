// #T2041 Plasmonics
export const path = '/science/plasmonics/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.plsn ';
  const txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}/science/plasmonics/`); await page.waitForTimeout(1200);
  { const t = await txt('.pl-sfacts'); check(t.includes('74.33') && t.includes('Critical angle') && t.includes('Best film thickness'), `plasmonics: default Kretschmann gold sensor dip at 74.33 deg (${t.slice(0, 160)})`); }
  { const t = await txt('.pl-facts'); check(t.includes('−9.811') && t.includes('Propagation length'), 'plasmonics: gold permittivity at 633 nm');  }
  check(await page.isVisible(R + '.pl-f3') && await page.isVisible(R + '.pl-f5'), 'plasmonics: sensor and particle plots drawn');
  { const t = await txt('.pl-lfacts'); check(t.includes('517.7') && t.includes('nm per RIU'), `plasmonics: 10 nm gold sphere peaks at 517.7 nm (${t.slice(0, 120)})`); }
  // change sample index, the dip moves
  await page.fill(R + '.pl-ns', '1.34'); await page.waitForTimeout(600);
  { const t = await txt('.pl-sfacts'); const m = t.match(/Resonance angle([\d.]+)/); check(m && Number(m[1]) > 75.3 && Number(m[1]) < 76.5, `plasmonics: higher sample index moves the dip up (${m && m[1]})`); }
  // rod preset
  await page.selectOption(R + '.pl-pre', 'rod'); await page.waitForTimeout(800);
  { const t = await txt('.pl-lfacts'); const m = t.match(/Longitudinal peak([\d.]+)/); check(m && Math.abs(Number(m[1]) - 712) < 6 && t.includes('Transverse peak'), `plasmonics: rod longitudinal peak near 712 nm (${m && m[1]})`); }
  // Otto
  await page.selectOption(R + '.pl-pre', 'otto'); await page.waitForTimeout(800);
  { const t = await txt('.pl-sfacts'); const m = t.match(/Resonance angle([\d.]+)/); check(m && Math.abs(Number(m[1]) - 43.005) < 0.01, `plasmonics: Otto silver dip at 43.005 deg (${m && m[1]})`); }
  // edge: bad input
  await page.fill(R + '.pl-lam', '-5'); await page.waitForTimeout(500);
  check((await txt('.pl-err')).includes('Wavelength') && !(await page.textContent('body')).includes('NaN'), 'plasmonics: friendly message for a bad wavelength, no NaN');
  await page.selectOption(R + '.pl-pre', 'spr'); await page.waitForTimeout(600);
  await page.fill(R + '.pl-np', '1.2'); await page.waitForTimeout(500);
  check((await txt('.pl-err')).includes('Prism index'), 'plasmonics: prism below sample index is explained');
  await page.selectOption(R + '.pl-pre', 'spr'); await page.waitForTimeout(500);
  { await page.locator(R + '.pl-csv3').scrollIntoViewIfNeeded(); const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.pl-csv3')]); const f = OUT + 'pl.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows.length === 401 && rows[0].startsWith('wavelength_nm'), 'plasmonics: spectrum CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=png]')]); check(d.suggestedFilename() === 'plasmonics.png', 'plasmonics: report image download'); }
};
