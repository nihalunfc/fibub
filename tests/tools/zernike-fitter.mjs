// #T1664 Zernike fitter
export const path = '/science/zernike-fitter/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/zernike-fitter/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.znk ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  const f0 = await t('.zf-facts');
  check(f0.includes('RMS of the map') && f0.includes('56.') && (await page.isVisible('.znk .zf-m1')) && (await t('.zf-tab')).includes('Defocus'), 'zernike: default test wavefront shows RMS about 56 nm, maps and coefficient table');
  check((await t('.zf-qfacts')).includes('Strehl ratio (exact)') && (await t('.zf-qfacts')).includes('Maréchal'), 'zernike: Strehl (exact and Maréchal) and MTF facts show');
  check((await t('.zf-seidel')).includes('402'), 'zernike: Seidel spherical W040 = 6 sqrt(5) x 30 nm = 402 nm');
  await page.selectOption('.znk .zf-pre', 'mirror'); await wait();
  check((await t('.zf-parse')).includes('obstruction 0.3') && (await t('.zf-facts')).includes('RMS'), 'zernike: annular mirror: obstruction detected');
  await page.selectOption('.znk .zf-pre', 'mix'); await wait();
  await page.check('.znk .zf-rd'); await wait();
  check((await t('.zf-facts')).match(/RMS of the map\s*(\d+\.?\d*) nm/)?.[1] < 56 && true, 'zernike: removing defocus lowers the RMS');
  await page.uncheck('.znk .zf-rd');
  await page.selectOption('.znk .zf-ix', 'osa'); await wait(300);
  check((await t('.zf-tab')).includes('OSA'), 'zernike: OSA numbering');
  { const rows = []; for (let i = 0; i < 400; i++) { const x = Math.cos(i) * Math.sqrt(i / 400), y = Math.sin(i) * Math.sqrt(i / 400); rows.push(`${x.toFixed(4)} ${y.toFixed(4)} ${(30 * (2 * (x * x + y * y) - 1) * Math.sqrt(3)).toFixed(3)}`); }
    await page.selectOption('.znk .zf-pre', 'own'); await page.fill('.znk .zf-data', rows.join('\n')); await wait(); }
  check((await t('.zf-parse')).includes('x, y, height points') && (await t('.zf-tab')).includes('Defocus30'), 'zernike: scattered x, y, z points fitted (defocus coefficient 30 nm)');
  await page.fill('.znk .zf-data', '1 2 3\n4 5 6'); await wait(500);
  check((await t('.zf-err')).includes('at least 5'), 'zernike: tiny map gives a friendly message');
  await page.fill('.znk .zf-data', ''); await wait(500);
  check((await t('.zf-err')).includes('Paste a map'), 'zernike: empty box message');
  await page.click('.znk .zf-make'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.znk .zf-ccsv')]); const f = OUT + 'zf.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 37 && r[0].startsWith('osa_index'), 'zernike: coefficient CSV download'); }
};
