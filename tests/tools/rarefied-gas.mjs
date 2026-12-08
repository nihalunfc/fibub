// #T2020 Rarefied gas
export const path = '/science/rarefied-gas/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/rarefied-gas/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.rgc ' + c), done = async () => { await page.waitForFunction(() => /^(Done|Stopped)/.test(document.querySelector('.rgc .rg-status')?.textContent ?? ''), null, { timeout: 150000 }); };
  await done();
  { const big = await t('.rg-big'); const m = big.match(/shear stress ([0-9.e-]+) \(no-slip theory ([0-9.e-]+), slip theory ([0-9.e-]+)/); check(!!m && Math.abs(+m[1] / +m[3] - 1) < 0.06 && Math.abs(+m[2] - 0.0554) < 0.0002, 'rarefied-gas: default Couette at Kn = 0.1 shows stress close to the slip theory'); }
  check((await t('.rg-regime')).includes('transition') && await page.isVisible('.rgc .rg-f1') && (await t('.rg-table')).includes('Slip velocity'), 'rarefied-gas: regime, figure and slip row');
  check((await t('.kc-big')).includes('Knudsen number') && (await t('.kc-help')).toLowerCase().includes('slip'), 'rarefied-gas: Knudsen calculator for air in a 1 mm channel is in the slip regime');
  await page.selectOption('.rgc .kc-pre', '4'); await page.waitForTimeout(200);
  check((await t('.kc-help')).toLowerCase().includes('transition'), 'rarefied-gas: 1 mPa in a 1 m chamber is in the transition regime (Kn about 7)');
  await page.selectOption('.rgc .rg-pre', 's3'); await done();
  { const big = await t('.rg-big'); check(big.includes('Mach 3 shock') && /density ratio (2\.9|3\.0)/.test(big) && (await t('.rg-table')).includes('Rankine-Hugoniot 3'), 'rarefied-gas: Mach 3 shock density ratio near 3'); }
  await page.fill('.rgc .rg-mach', '30'); await page.click('.rgc .rg-run'); await page.waitForTimeout(300);
  check((await t('.rg-err')).includes('Mach number from 1.1 to 12'), 'rarefied-gas: bad Mach gives a friendly message');
  await page.selectOption('.rgc .rg-pre', 'c20'); await done();
  check((await t('.rg-big')).includes('Kn = 20') && (await t('.rg-regime')).includes('free molecular'), 'rarefied-gas: Kn = 20 is free molecular');
  await page.fill('.rgc .rg-cells', '5'); await page.click('.rgc .rg-run'); await page.waitForTimeout(300);
  check((await t('.rg-err')).includes('cells'), 'rarefied-gas: too few cells message');
  { await page.selectOption('.rgc .rg-pre', 'c20'); await done(); const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rgc .rg-csv')]); const f = OUT + 'rg.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 21 && r[0].startsWith('x,n'), 'rarefied-gas: CSV of the profiles'); }
};
