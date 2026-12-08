// #T2011 Stellar evolution
export const path = '/science/stellar-evolution/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/stellar-evolution/`, { timeout: 180000 }); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.sec ' + c), wait = (ms = 1500) => page.waitForTimeout(ms);
  check((await t('.se-big')).includes('carbon-oxygen white dwarf of 0.52') && (await t('.se-tab')).includes('11 Gyr'), 'stellar-evolution: Sun-like star ends as a 0.52 solar-mass CO white dwarf after 11 Gyr');
  await page.selectOption('.sec .se-ex', '1'); await wait();
  check((await t('.se-tab')).includes('Neutron star') && (await t('.se-tab')).includes('Carbon-oxygen white dwarf'), 'stellar-evolution: four masses leave white dwarfs and neutron stars');
  await page.selectOption('.sec .se-sn', 'rapid'); await wait();
  check((await t('.se-tab')).includes('Black hole') || (await t('.se-tab')).includes('Neutron star'), 'stellar-evolution: remnant rule can be changed');
  await page.fill('.sec .se-m', '1, 200'); await wait(600);
  check((await t('.se-err')).includes('between 0.1 and 100'), 'stellar-evolution: mass out of range message');
  await page.fill('.sec .se-m', '1'); await page.fill('.sec .se-z', '0.5'); await wait(600);
  check((await t('.se-err')).includes('between 0.0001 and 0.03'), 'stellar-evolution: bad metallicity message');
  await page.selectOption('.sec .se-ex', '3'); await wait();
  await page.click('.sec .se-iso'); await page.waitForTimeout(9000);
  check((await t('.se-ibig')).includes('0.83') && await page.isVisible('.sec .se-c4'), 'stellar-evolution: 12 Gyr Z = 0.001 turn-off is 0.83 solar masses');
  await page.fill('.sec .se-age', '0'); await page.click('.sec .se-iso'); await wait(600);
  check((await t('.se-ierr')).includes('between 1 and 140000'), 'stellar-evolution: cluster age message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sec .se-csv')]); const f = OUT + 'se.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('mass0,z,age_myr,type') && r.length > 500, 'stellar-evolution: CSV of the tracks'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sec .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'stellar-evolution.pdf', 'stellar-evolution: PDF report'); }
};
