// #T2120 Nucleation theory
export const path = '/science/nucleation-theory/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nucleation-theory/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.nuc ' + c), wait = () => page.waitForTimeout(400);
  check((await t('.nu-big')).includes('3.24 × 10¹²') && (await t('.nu-facts')).includes('45.57 kT'), 'nucleation: water at S = 4 gives J = 3.24e12 and 45.57 kT (Becker-Doring)');
  check((await t('.nu-facts')).includes('3.341'), 'nucleation: S for one drop per cm3 per second is 3.341');
  await page.selectOption('.nuc .nu-pre', '2'); await wait();
  check((await t('.nu-facts')).includes('1.33 nm'), 'nucleation: copper preset at 1141 K shows r* = 1.33 nm');
  await page.fill('.nuc .nu-th', '60'); await wait();
  check((await t('.nu-facts')).includes('0.1562') || (await t('.nu-facts')).includes('0.1563'), 'nucleation: contact angle 60 degrees gives factor 0.156');
  await page.fill('.nuc .nu-T', '1400'); await wait();
  check((await t('.nu-err')).includes('below the melting point'), 'nucleation: friendly message above the melting point');
  check((await t('.av-fit')).includes('Fitted n') && Math.abs(parseFloat((await t('.av-fit')).split('Fitted n')[1]) - 2.6) < 0.2, 'nucleation: Avrami fit of the example near n = 2.6');
  await page.fill('.nuc .av-data', 't x\n1 1.5'); await wait();
  check((await t('.av-err')).includes('between 0 and 1'), 'nucleation: fraction above 1 gives a message');
  check((await t('.ls-out')).includes('8.909 × 10⁻²⁴'), 'nucleation: LSW constant 8.909e-24 m3/s');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nuc .nu-csv')]); const f = OUT + 'nu.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').length > 20, 'nucleation: CSV download'); }
};
