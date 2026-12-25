// #T1885 NMR shift predictor
export const path = '/science/nmr-shift-predictor/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nmr-shift-predictor/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.nmrp ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  { const tab = await t('.np-tab'); check(tab.includes('4.09') && tab.includes('1.27') && tab.includes('q') && tab.includes('t'), 'nmr-shift-predictor: ethyl acetate 1H table shows 4.09 (q) and 1.27 (t)'); }
  check((await t('.np-formula')).includes('C4H8O2'), 'nmr-shift-predictor: formula C4H8O2 is shown');
  await page.click('.nmrp .np-nuc button[data-n=c]'); await wait();
  { const tab = await t('.np-tab'); check(tab.includes('172.0') && tab.includes('60.8'), 'nmr-shift-predictor: 13C carbonyl 172.0 and OCH2 60.8'); }
  await page.fill('.nmrp .np-meas', '171.1 60.4 21.0 14.2'); await wait(); check((await t('.np-cmpsay')).includes('4 peaks paired'), 'nmr-shift-predictor: measured shifts are compared');
  await page.fill('.nmrp .np-in', 'Cc1ccccc1'); await wait(); check((await t('.np-formula')).includes('C7H8') && (await t('.np-tab')).includes('137.8'), 'nmr-shift-predictor: typing toluene updates the result');
  await page.selectOption('.nmrp .np-ex', '4'); await wait(); check((await t('.np-formula')).includes('C3H8O'), 'nmr-shift-predictor: the isopropanol example loads');
  check((await t('.np-ktab')).includes('Phenyltrimethylsilane') && (await t('.np-ksum')).includes('mean error'), 'nmr-shift-predictor: the known-compounds list is shown with its mean errors');
  await page.fill('.nmrp .np-in', 'C[Si](C)(C)c1ccccc1'); await wait(); check((await t('.np-sitab')).includes('-4.5') && (await t('.np-formula')).includes('Silicon'), 'nmr-shift-predictor: a silane gets a 29Si row and the silicon note');
  await page.fill('.nmrp .np-in', 'C(C'); await wait(); check((await t('.np-err')).includes('could not read'), 'nmr-shift-predictor: a bad SMILES gives a friendly message');
  await page.fill('.nmrp .np-in', 'CCO'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nmrp .np-csv')]); const f = OUT + 'nmr.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 3 && r[0].includes('shift_ppm'), 'nmr-shift-predictor: CSV has the 13C signals and a header'); }
};
