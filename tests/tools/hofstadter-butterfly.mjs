// #T2116 Hofstadter butterfly
export const path = '/science/hofstadter-butterfly/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/hofstadter-butterfly/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.hb ' + c), wait = (n = 400) => page.waitForTimeout(n);
  { const tab = await t('.hb-tab'); check(tab.includes('2.7321') && tab.includes('0.73205') && tab.includes('2.7321'), 'hofstadter: flux 1/3 band edges (E^3-6E=+-4)'); }
  { const cells = await page.$$eval('.hb .hb-tab tbody tr', (rs) => rs.map((r) => r.children[5].textContent)); check(cells.join(',') === '1,-1,', 'hofstadter: gap Chern numbers 1 and -1 for flux 1/3'); }
  check((await t('.hb-prog')).includes('fluxes drawn') && (await page.isVisible('.hb .hb-cv')), 'hofstadter: butterfly drawn');
  await page.fill('.hb .hb-p', '2'); await page.fill('.hb .hb-q', '5'); await wait();
  { const cells = await page.$$eval('.hb .hb-tab tbody tr', (rs) => rs.map((r) => r.children[5].textContent)); check(cells.join(',') === '-2,1,-1,2,', 'hofstadter: flux 2/5 Chern numbers from r = 5s + 2t'); }
  await page.click('.hb .hb-fuk'); await wait(1500);
  check((await t('.hb-fukmsg')).includes('All 4 open gaps agree'), 'hofstadter: numerical Fukui check agrees');
  await page.fill('.hb .hb-p', '2'); await page.fill('.hb .hb-q', '4'); await wait();
  check((await t('.hb-err2')).includes('reduces to 1/2') && (await t('.hb-tab')).includes('closed'), 'hofstadter: 2/4 reduced to 1/2 with a closed gap');
  await page.fill('.hb .hb-q', '500'); await wait();
  check((await t('.hb-err2')).includes('q from 1 to 120'), 'hofstadter: friendly message for q too large');
  await page.selectOption('.hb .hb-ex', 'wannier'); await wait(2500);
  check((await page.inputValue('.hb .hb-view')) === 'wd' && (await t('.hb-leg')).includes('Chern number'), 'hofstadter: Wannier diagram example');
  await page.fill('.hb .hb-f1', '0'); await wait(300);
  check((await t('.hb-err')).includes('larger than'), 'hofstadter: bad flux window message');
  await page.selectOption('.hb .hb-ex', 'honey'); await wait(3000);
  check((await t('.hb-facts')).includes('Lowest positive level'), 'hofstadter: honeycomb example');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.hb .hb-csv')]); const f = OUT + 'hb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 100 && r[0].startsWith('flux,p,q'), 'hofstadter: spectrum CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.hb .hb-png')]); check((await d.suggestedFilename()) === 'hofstadter-butterfly.png', 'hofstadter: PNG download'); }
};
