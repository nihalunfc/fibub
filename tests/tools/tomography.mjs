// #T1830 CT reconstruction
export const path = '/science/tomography/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/tomography/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.tmg ' + c), wait = (ms = 1200) => page.waitForTimeout(ms);
  await wait();
  check((await t('.tmg-big')).includes('PSNR 2') && (await t('.tmg-facts')).includes('90 × 183'), 'tomography: default phantom result and sinogram size');
  await page.fill('.tmg .tmg-na', '180'); await wait(1500);
  check((await t('.tmg-big')).startsWith('PSNR 27.9 dB'), 'tomography: 180 angles gives 27.9 dB (checked in Node)');
  await page.fill('.tmg .tmg-na', '20'); await wait(1500);
  check((await t('.tmg-big')).startsWith('PSNR 16.7'), 'tomography: 20 angles gives streaks (16.7 dB)');
  await page.fill('.tmg .tmg-na', '0'); await wait(1000);
  check((await t('.tmg-err')).includes('between 1 and 720'), 'tomography: bad angle count message');
  await page.fill('.tmg .tmg-na', '90'); await page.selectOption('.tmg .tmg-method', 'sart'); await wait(300); await page.waitForFunction(() => document.querySelector('.tmg .tmg-prog').textContent.startsWith('Done'), null, { timeout: 30000 });
  check((await t('.tmg-big')).startsWith('PSNR 36.4'), 'tomography: SART 5 sweeps 36.4 dB');
  await page.check('.tmg .tmg-err-show'); await wait(300); check((await t('.tmg-cap2')).startsWith('Error'), 'tomography: error picture');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tmg .tmg-csv')]); const f = OUT + 'tmg.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 129 && r[0].includes('reconstruction'), 'tomography: profile CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tmg .tmg-spng')]); check((await d.suggestedFilename()).endsWith('sinogram.png'), 'tomography: sinogram PNG'); }
  // open an own image (a PNG made on the fly in the page)
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 60, 40); x.fillStyle = '#fff'; x.fillRect(20, 10, 20, 20); return c.toDataURL('image/png').split(',')[1]; });
  writeFileSync(OUT + 'tmg-in.png', Buffer.from(png, 'base64'));
  await page.selectOption('.tmg .tmg-method', 'fbp'); await page.setInputFiles('.tmg .tmg-file', OUT + 'tmg-in.png'); await wait(2000);
  check((await t('.tmg-big')).startsWith('PSNR') && !(await t('.tmg-err')), 'tomography: open an own image');
};
