// #T2220 Penrose diagrams
export const path = '/science/penrose-diagrams/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/penrose-diagrams/`);
  const t = (c) => page.textContent('.pnr ' + c);
  await page.waitForFunction(() => (document.querySelector('.pnr .pn-facts')?.textContent ?? '').includes('Horizon'), null, { timeout: 60000 });
  check((await t('.pn-facts')).includes('τ = 8.8858 M') && (await t('.pn-tab')).includes('region II'), 'penrose-diagrams: Schwarzschild default shows the fall time pi 2^(3/2) M = 8.886 M from r = 4M and an event inside');
  check((await t('.pn-kout')).includes('T = 3.51522'), 'penrose-diagrams: Kruskal T = 3.51522 for t = 3, r = 5 (' + (await t('.pn-kout')).slice(0, 70) + ')');
  await page.selectOption('.pnr .pn-st', 'rn'); await page.waitForTimeout(500);
  check((await t('.pn-facts')).includes('1.8000 M') && (await t('.pn-facts')).includes('0.20000 M'), 'penrose-diagrams: RN with Q = 0.6 M has r+ = 1.8, r- = 0.2');
  await page.selectOption('.pnr .pn-st', 'flrw'); await page.waitForTimeout(800);
  check((await t('.pn-facts')).includes('13.7') || (await t('.pn-facts')).includes('13.8'), 'penrose-diagrams: Planck FLRW age about 13.8 Gyr (' + (await t('.pn-facts')).slice(0, 60) + ')');
  await page.fill('.pnr .pn-ol', '0.9'); await page.waitForTimeout(600);
  check((await t('.pn-err')).includes('flat universe'), 'penrose-diagrams: non-flat input gives a friendly message');
  await page.fill('.pnr .pn-ol', '0.685'); await page.waitForTimeout(600);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pnr .pn-csv')]); const f = OUT + 'pn.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('curve,kind'), 'penrose-diagrams: CSV downloads');
};
