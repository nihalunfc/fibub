// #T2113 Nuclear pairing
export const path = '/science/nuclear-pairing/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nuclear-pairing/`, { timeout: 240000 });
  const t = (c) => page.textContent('.npr ' + c);
  await page.waitForFunction(() => document.querySelector('.npr .np-out:not([hidden]) .np-big')?.textContent.includes('20.90141'), null, { timeout: 120000 });
  check((await t('.np-facts')).includes('1.2248') && (await t('.np-facts')).includes('20.953'), 'nuclear-pairing: default Richardson model shows exact 20.9014, BCS gap 1.2248 and projected BCS 20.953');
  await page.fill('.npr .np-G', '0.2'); await page.waitForFunction(() => document.querySelector('.npr .np-facts')?.textContent.includes('0 (normal state)'), null, { timeout: 60000 });
  check(true, 'nuclear-pairing: weak coupling gives a zero BCS gap');
  await page.selectOption('.npr .np-pre', '2'); await page.waitForFunction(() => document.querySelector('.npr .np-big')?.textContent.replace(/\u2212/g, '-').includes('-8'), null, { timeout: 60000 });
  check((await t('.np-big')).replace(/\u2212/g, '-').includes('E = -8'), 'nuclear-pairing: one j = 9/2 shell with 4 particles has exact energy -8 G');
  await page.fill('.npr .np-N', '99'); await page.click('.npr .np-run'); await page.waitForFunction(() => document.querySelector('.npr .np-err')?.textContent.includes('hold up to'), null, { timeout: 30000 });
  check(true, 'nuclear-pairing: too many particles gives a friendly message');
  await page.selectOption('.npr .np-pre', '0'); await page.waitForFunction(() => document.querySelector('.npr .np-big')?.textContent.includes('20.90141'), null, { timeout: 60000 });
  check((await t('.sn-tab')).includes('2, 4, 6, 8'), 'nuclear-pairing: seniority table lists J = 2, 4, 6, 8 for v = 2 in j = 9/2');
  await page.click('.npr .ms-sample'); await page.waitForSelector('.npr .ms-out:not([hidden])', { timeout: 30000 });
  check((await t('.ms-tab')).includes('1.01'), 'nuclear-pairing: staggering table fills from the sample chain with Delta5 near 1 MeV');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.npr .np-csv')]); const f = OUT + 'np.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('level,'), 'nuclear-pairing: CSV download'); }
};
