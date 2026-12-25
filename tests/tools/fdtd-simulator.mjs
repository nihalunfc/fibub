// #T1303 FDTD simulator
export const path = '/science/fdtd-simulator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/fdtd-simulator/`, { timeout: 180000 }); await page.waitForSelector('.fdc .f1-out:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.fdc ' + c);
  check((await t('.f1-big')).includes('agree within') && Number((await t('.f1-big')).match(/within ([\d.]+) %/)[1]) < 3, 'fdtd: default antireflection coating agrees with the transfer matrix');
  await page.selectOption('.fdc .f1-pre', '1'); await page.waitForTimeout(2500);
  check(Number((await t('.f1-big')).match(/within ([\d.]+) %/)[1]) < 5 && (await t('.f1-facts')).includes('Worst R + T'), 'fdtd: Bragg mirror example agrees and conserves energy');
  await page.fill('.fdc .f1-S', '2'); await page.waitForTimeout(900);
  check((await t('.f1-err')).includes('Courant number'), 'fdtd: Courant number above 1 gives a friendly message');
  await page.fill('.fdc .f1-S', '0.5'); await page.fill('.fdc .f1-layers', '1.5 abc'); await page.waitForTimeout(900);
  check((await t('.f1-err')).includes('is not a thickness'), 'fdtd: bad layer line gives a friendly message');
  await page.selectOption('.fdc .f1-pre', '0'); await page.waitForTimeout(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fdc .f1-csv')]); const f = OUT + 'fd1.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('frequency,R_fdtd'), 'fdtd: spectra CSV download'); }
  await page.click('.fdc .fd-mode[data-m="2d"]'); await page.waitForSelector('.fdc .f2-out:not([hidden])', { timeout: 30000 }); await page.waitForTimeout(2500);
  const info = await t('.f2-info'); check(/step [1-9]\d*/.test(info) && info.includes('Courant number 0.5'), 'fdtd: 2D double slit is running (' + info.slice(0, 40) + ')');
  await page.selectOption('.fdc .f2-pre', '4'); await page.waitForTimeout(3500);
  check(await page.isVisible('.fdc .f2-spec'), 'fdtd: photonic crystal example draws a flux spectrum');
  await page.fill('.fdc .f2-scene', 'hexagon n=2'); await page.waitForTimeout(900);
  check((await t('.f2-err')).includes('is not a shape'), 'fdtd: bad scene line gives a friendly message');
  await page.fill('.fdc .f2-scene', 'rect n=2 x=6 y=4 w=2 h=1'); await page.fill('.fdc .f2-S', '0.9'); await page.waitForTimeout(900);
  check((await t('.f2-err')).includes('0.707'), 'fdtd: unstable Courant number refused in 2D');
  await page.fill('.fdc .f2-S', '0.5'); await page.waitForTimeout(1200);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fdc .f2-png')]); check((await d.suggestedFilename()) === 'fdtd-2d.png', 'fdtd: 2D picture download'); }
};
