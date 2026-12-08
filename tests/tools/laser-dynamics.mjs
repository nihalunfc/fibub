// #T1503 Laser dynamics
export const path = '/science/laser-dynamics/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/laser-dynamics/`); await page.waitForTimeout(4000);
  const t = (c) => page.textContent('.ldy ' + c);
  const f = await t('.ld-facts');
  check(/15\.94 ns|15\.9\d ns/.test(f) && /63\.7/.test(f) && /1\.198 W|1\.20 W|1\.2 W/.test(f), `laser-dynamics: Nd:YAG shows photon lifetime 15.9 ns, slope 63.7%, threshold 1.2 W (${f.slice(0, 160)})`);
  check(/117\.\d+ kHz/.test(f), 'laser-dynamics: relaxation frequency 117.5 kHz');
  const q = await t('.ld-qfacts'); check(/2\.33/.test(q) && /86\.7/.test(q) && /0\.355\d* mJ|355\.\d* µJ/.test(q), `laser-dynamics: active Q-switch z 2.33, extraction 86.76%, 0.355 mJ (${q.slice(0, 200)})`);
  const s = await t('.ld-sfacts'); check(/28\.4\d* mA/.test(s) && /8\.98\d* GHz|8\.99\d* GHz/.test(s), `laser-dynamics: diode threshold 28.49 mA and fR 8.99 GHz (${s.slice(0, 160)})`);
  check(/Peak \/ average power/.test(await t('.ld-mfacts')) && (await page.isVisible('.ldy .ld-f8')), 'laser-dynamics: mode-locked pulse shows');
  await page.selectOption('.ldy .ld-qk', 'p'); await page.waitForTimeout(2500);
  check(/Gain left after the pulse/.test(await t('.ld-qfacts')), 'laser-dynamics: passive Q-switch gives pulse energy and gain left');
  await page.selectOption('.ldy .ld-pre', 'ruby'); await page.waitForTimeout(3500);
  check(/Threshold pump rate/.test(await t('.ld-facts')), 'laser-dynamics: ruby (3-level) example shows the pump rate');
  await page.fill('.ldy .ld-r', '0.5'); await page.waitForTimeout(900);
  { const e = await t('.ld-err'); check(/above 1/.test(e) && !e.includes('NaN'), 'laser-dynamics: pump ratio below threshold gives a plain message'); }
  await page.selectOption('.ldy .ld-pre', 'yag'); await page.waitForTimeout(3500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ldy .ld-csv')]); const p = OUT + 'ld.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8'); check(r.includes('# turnon') && r.includes('# ml') && r.split('\n').length > 300, 'laser-dynamics: CSV download'); }
};
