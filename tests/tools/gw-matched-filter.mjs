// #T1827 GW matched filter
export const path = '/science/gw-matched-filter/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/gw-matched-filter/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.gmc ' + c), wait = (ms = 400) => page.waitForTimeout(ms);
  check((await t('.gm-big')).startsWith('Optimal SNR 60.2: detectable'), 'gwmf: default optimal SNR 60.2 (scipy 60.179)');
  check((await t('.gm-facts')).includes('28.1 M') && (await t('.gm-facts')).includes('67.6 Hz'), 'gwmf: chirp mass 28.1 and ISCO 67.6 Hz');
  await page.waitForSelector('.gmc .gm-fout:not([hidden])', { timeout: 15000 });
  check((await t('.gm-fbig')).includes('found') && (await t('.gm-ffacts')).includes('28.1'), 'gwmf: matched filter finds the signal and the chirp mass');
  await page.selectOption('.gmc .gm-n', 'white'); await page.selectOption('.gmc .gm-pre', '4'); await wait(); await page.waitForSelector('.gmc .gm-fout:not([hidden])');
  check((await t('.gm-big')).startsWith('Optimal SNR 109'), 'gwmf: white-noise example SNR 109 (closed form)');
  await page.selectOption('.gmc .gm-o', 'avg'); await wait(200);
  check((await t('.gm-big')).startsWith('Optimal SNR 43.6'), 'gwmf: sky average is 0.4 times the best case');
  await page.selectOption('.gmc .gm-pre', '3'); await wait(1500);
  check((await t('.gm-facts')).includes('luminosity distance at z = 2') && !(await page.isVisible('.gmc .gm-dw')), 'gwmf: redshift example uses the luminosity distance');
  await page.fill('.gmc .gm-m1', '300'); await page.fill('.gmc .gm-m2', '300'); await page.fill('.gmc .gm-fl', '100'); await page.fill('.gmc .gm-z', '0'); await wait(300);
  check((await t('.gm-err')).includes('innermost stable orbit'), 'gwmf: friendly message when there is no inspiral band');
  await page.selectOption('.gmc .gm-pre', '1'); await wait(300);
  await page.fill('.gmc .gm-fl', '3'); await wait(300); await page.click('.gmc .gm-run'); await wait(1500);
  check((await t('.gm-ferr')).includes('too long'), 'gwmf: a signal too long to simulate gives a message');
  await page.selectOption('.gmc .gm-pre', '0'); await wait(2500);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gmc .gm-csv')]); const f = OUT + 'gm.csv'; await d.saveAs(f);
  const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 81 && r[0].startsWith('f_Hz'), 'gwmf: spectra CSV');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.gmc .gm-fcsv')]); await d2.saveAs(OUT + 'gm2.csv'); check(readFileSync(OUT + 'gm2.csv', 'utf8').includes('trial_chirp_mass'), 'gwmf: filter CSV');
};
