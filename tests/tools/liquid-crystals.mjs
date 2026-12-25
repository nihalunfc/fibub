// #T2035 Liquid crystals
export const path = '/science/liquid-crystals/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/liquid-crystals/`); await page.waitForSelector('.lc .lc-f1 dd', { timeout: 120000 });
  const f = async (c) => (await page.textContent('.lc ' + c)).replace(/\s+/g, ' ').replace(/\u2212/g, '-');
  check(/S_NI0\.4290/.test(await f('.lc-f1')) && /Entropy jump per molecule0\.418 k_B/.test(await f('.lc-f1')), 'liquid-crystals: Maier-Saupe S_NI = 0.4290 and entropy jump 0.418');
  await page.selectOption('.lc .lc-pre', '1'); await page.waitForTimeout(600);
  check(/Order at the transition S_NI0\.2735/.test(await f('.lc-f1')) && /Nematic limit T\*\*/.test(await f('.lc-f1')), 'liquid-crystals: Landau-de Gennes S_NI = 2B/(3C) = 0.2735');
  check(/V_th0\.78762 V/.test(await f('.lc-f2')) && /Distorted/.test(await f('.lc-big2')), 'liquid-crystals: splay threshold 0.78762 V; the default 1.5 V is above it');
  await page.evaluate(() => { const v = document.querySelector('.lc .lc-v'); v.value = '0.5'; v.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(600);
  check(/Below the threshold/.test(await f('.lc-big2')), 'liquid-crystals: flat below the threshold');
  await page.evaluate(() => { const v = document.querySelector('.lc .lc-v'); v.value = '1.18143'; v.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(800);
  check(/midplane tilt 48\.\d+ degrees/.test(await f('.lc-big2')), 'liquid-crystals: tilt 48 degrees at 1.5 x threshold');
  await page.fill('.lc .lc-es', '20'); await page.waitForTimeout(300);
  check(/positive dielectric anisotropy/.test(await f('.lc-err2')), 'liquid-crystals: negative anisotropy gives a message'); await page.fill('.lc .lc-es', '7'); await page.waitForTimeout(300);
  check(/Transmission [\d.]+ % at 1\.18/.test(await f('.lc-big3')), 'liquid-crystals: ECB transmission is shown');
  await page.selectOption('.lc .lc-ct', 'tn'); await page.waitForTimeout(500);
  check(/Closed form \(Gooch and Tarry 1975\), parallel/.test(await f('.lc-f3')) && /parallel polarisers pass 5\.30/.test(await f('.lc-big3')), 'liquid-crystals: twisted nematic Jones result equals Gooch-Tarry (5.30 %)');
  await page.waitForFunction(() => /Relaxed after/.test(document.querySelector('.lc .lc-dstat').textContent), null, { timeout: 90000 });
  check(/\+0\.5 at/.test(await f('.lc-f4')) && /Charge on the rim1/.test(await f('.lc-f4')), 'liquid-crystals: rim charge +1 relaxes into +1/2 defects');
  await page.selectOption('.lc .lc-ds', '-0.5'); await page.waitForTimeout(400); await page.click('.lc .lc-run'); await page.waitForFunction(() => /Relaxed after/.test(document.querySelector('.lc .lc-dstat').textContent), null, { timeout: 90000 });
  check(/-0\.5 at/.test(await f('.lc-f4')), 'liquid-crystals: rim charge -1/2 gives a -1/2 defect');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.lc .lc-csv')]); const p = OUT + 'lc.csv'; await d.saveAs(p); check(readFileSync(p, 'utf8').startsWith('i,j,x,y,angle_deg'), 'liquid-crystals: CSV download'); }
  await page.fill('.lc .lc-a', '-1'); await page.selectOption('.lc .lc-th', 'ldg'); await page.fill('.lc .lc-a', '-1'); await page.waitForTimeout(300);
  check(/above 0/.test(await f('.lc-err1')), 'liquid-crystals: a negative coefficient gives a message');
};
