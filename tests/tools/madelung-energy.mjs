// #T1823 Madelung energy
export const path = '/science/madelung-energy/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/madelung-energy/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.me ' + c), wait = () => page.waitForTimeout(800);
  check((await t('.me-big')).includes('1.747565'), 'madelung-energy: NaCl Madelung constant shown by default');
  check((await t('.me-lat')).includes('753.36') && (await t('.me-lat')).includes('787.60'), 'madelung-energy: Born-Lande and Born-Haber values');
  await page.selectOption('.me .me-pre', 'cscl'); await wait();
  check((await t('.me-big')).includes('1.762675'), 'madelung-energy: CsCl preset');
  await page.selectOption('.me .me-pre', 'caf2'); await wait();
  check((await t('.me-big')).includes('2.51939'), 'madelung-energy: fluorite preset');
  await page.fill('.me .me-sites', 'Na 1 0 0 0\nCl -1 oops'); await wait();
  check((await t('.me-err')).includes('Line 2'), 'madelung-energy: friendly message for a bad line');
  await page.fill('.me .me-sites', 'Na 1 0 0 0\nCl -1 0.5 0.5 0.5'); await page.fill('.me .me-al', '10'); await page.fill('.me .me-be', '170'); await wait();
  check((await t('.me-err')).includes('parallelepiped'), 'madelung-energy: impossible cell message');
  await page.selectOption('.me .me-pre', 'nacl'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.me .me-csv')]); const f = OUT + 'me.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8'); check(r.startsWith('ion,charge') && r.includes('Madelung_M,1.7475'), 'madelung-energy: CSV download'); }
};
