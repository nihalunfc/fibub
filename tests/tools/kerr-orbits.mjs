// #T1661 Kerr orbits
export const path = '/science/kerr-orbits/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.kro ', t = (c) => page.textContent(R + c), wait = () => page.waitForTimeout(450);
  const set = async (c, v) => { await page.fill(R + c, v); await wait(); };
  await page.goto(`${BASE}/science/kerr-orbits/`); await page.waitForTimeout(1200);
  check((await t('.kr-big')) === 'Periapsis advances 66.79° per orbit', 'kerr: spin 0.9 prograde advance');
  { const f = await t('.kr-facts'); check(f.includes('0.9755990') && f.includes('4.15842') && f.includes('105.84°') && f.includes('31.81 ms'), 'kerr: E, L, comparison with no spin, period'); }
  { const tab = await t('.kr-tab'); check(tab.includes('2.3209') && tab.includes('8.7174') && tab.includes('1.5579') && tab.includes('1.4359'), 'kerr: key radii table'); }
  check(await page.isVisible(R + '.kr-f1') && await page.isVisible(R + '.kr-f3'), 'kerr: figures');
  await page.selectOption(R + '.kr-pre', '1'); await wait(); check((await t('.kr-big')) === 'Periapsis advances 105.8° per orbit', 'kerr: non-spinning example gives the Schwarzschild advance');
  await page.selectOption(R + '.kr-pre', '3'); await wait(); { const b = await t('.kr-big'); check(b.includes('59.35°') && b.includes('9.11°'), 'kerr: tilted orbit shows periapsis advance and nodal precession'); }
  await page.selectOption(R + '.kr-pre', '6'); await wait(); check((await t('.kr-big')).startsWith('Circular orbit: period 1.502 ms'), 'kerr: circular orbit period');
  // S301 around Sgr A*: a very wide orbit with spin, refused before 2026-12-25 because of rounding
  await set('.kr-m', '4297000'); await set('.kr-a', '0.998'); await set('.kr-rp', '272.11'); await set('.kr-ra', '32122.36');
  { const b = await t('.kr-big'), f = await t('.kr-facts'); check(b === 'Periapsis advances 1.904° per orbit' && f.includes('2.0191°') && f.includes('3173 days') && f.includes('11.54 au'), 'kerr: S301 wide orbit with spin'); }
  await set('.kr-rp', '4'); await set('.kr-ra', '30'); await set('.kr-a', '0'); check((await t('.kr-err')).includes('plunge') , 'kerr: plunging orbit message');
  await set('.kr-a', '1.5'); check((await t('.kr-err')).includes('0 to 0.998'), 'kerr: bad spin message');
  await set('.kr-a', '0.5'); await set('.kr-rp', '1'); check((await t('.kr-err')).includes('outside the horizon'), 'kerr: orbit inside the horizon message');
  await page.selectOption(R + '.kr-pre', '0'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.kr-csv')]); const f = OUT + 'kr.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0].startsWith('t (M),tau (M),r (M)') && rows.length > 500, 'kerr: orbit CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl button[data-f=docx]')]); const f = OUT + 'kr.docx'; await d.saveAs(f); check(readFileSync(f).subarray(0, 2).toString() === 'PK', 'kerr: Word report'); }
};
