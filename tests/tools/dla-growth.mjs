// #T1600 Fractal growth
export const path = '/science/dla-growth/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/dla-growth/`); await page.waitForTimeout(800);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/[  ]/g, ' ').trim();
  const facts = async () => (await page.$$eval('.dg-facts > div', (ds) => ds.map((d) => d.querySelector('dt').textContent + ' ' + d.querySelector('dd').firstChild.textContent).join(' | '))).replace(/[  ]/g, ' ');
  const done = async (n, ms = 90000) => page.waitForFunction((n) => { const m = document.querySelector('.dg-facts')?.textContent.replace(/[  ]/g, ' ').match(/Particles(\d[\d ]*)of/); return m && Number(m[1].replace(/ /g, '')) >= n; }, n, { timeout: ms });
  const pick = async (id) => { await page.selectOption('.dg-ex', id); await page.waitForTimeout(400); };
  const num = (s, re) => Number(s.match(re)?.[1]);
  // DLA: reaches 3000 particles, dimension near 1.7
  await done(3000); await page.waitForTimeout(900); let f = await facts();
  const dm = num(f, /Mass-radius dimension ([\d.]+)/); check(dm > 1.5 && dm < 1.85, `dla-growth: DLA mass-radius dimension ${dm} (about 1.7)`);
  const db = num(f, /Box-counting dimension ([\d.]+)/); check(db > 1.2 && db < 1.8, `dla-growth: box-counting dimension ${db} (a little lower)`);
  const fill = num(f, /Share of the disc filled (\d+)%/); check(fill < 25, `dla-growth: DLA fills only ${fill}% of its disc`);
  check((await txt('.dg-fit')).includes('Mass-radius slope'), `dla-growth: charts show slopes (${(await txt('.dg-fit')).slice(0, 60)})`);
  await page.locator('.dg-cv').scrollIntoViewIfNeeded(); { const b = await page.locator('.dg-cv').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(150); }
  check((await txt('.dg-trace')).includes('Particle number 1 of'), `dla-growth: tapping the seed reads particle 1 (${await txt('.dg-trace')})`);
  // Eden is compact
  await pick('eden'); await done(6000); await page.waitForTimeout(900); f = await facts();
  const de = num(f, /Mass-radius dimension ([\d.]+)/); check(de > 1.9 && de < 2.1, `dla-growth: Eden dimension ${de} (2)`);
  check(num(f, /Share of the disc filled (\d+)%/) > 50, 'dla-growth: Eden fills most of its disc');
  // dielectric breakdown eta 1 near 1.7, eta 0 near 2, eta 2 lower
  await pick('dbm1'); await done(900); await page.waitForTimeout(900); f = await facts(); const d1 = num(f, /Mass-radius dimension ([\d.]+)/); check(d1 > 1.45 && d1 < 1.9, `dla-growth: dielectric breakdown eta 1 dimension ${d1}`);
  await pick('dbm0'); await done(900); await page.waitForTimeout(900); f = await facts(); const d0 = num(f, /Mass-radius dimension ([\d.]+)/); check(d0 > 1.85, `dla-growth: eta 0 dimension ${d0} (compact)`);
  await pick('dbm2'); await page.waitForFunction(() => !document.querySelector('.dg-run').textContent.includes('Pause'), null, { timeout: 60000 }); await page.waitForTimeout(500); f = await facts(); const d2 = num(f, /Mass-radius dimension ([\d.]+)/); check(d2 < d1 - 0.05, `dla-growth: eta 2 dimension ${d2} is below eta 1 (${d1})`);
  // broken: needle stops at the boundary with a message
  await pick('dbm4'); await page.waitForFunction(() => !document.querySelector('.dg-err').hidden, null, { timeout: 60000 }).catch(() => {});
  check((await txt('.dg-err')).includes('outer boundary'), `dla-growth: large eta needle reaches the boundary (${(await txt('.dg-err')).slice(0, 60)})`);
  // broken: noise reduction shows the lattice
  await pick('noise'); await done(3000); await page.waitForTimeout(900); f = await facts(); const an = num(f, /Four-fold anisotropy ([\d.]+)/); check(an > 0.45, `dla-growth: noise-reduced DLA anisotropy ${an} (lattice shows)`);
  // broken: tiny cluster
  await pick('tiny'); await done(200); await page.waitForTimeout(700); f = await facts(); check(/Particles 200 of/.test(f) || /Particles 2\d\d/.test(f), `dla-growth: tiny example grows 200 particles (${f.slice(0, 40)})`);
  // controls change the model
  await page.selectOption('.dg-model', 'dbm'); await page.waitForTimeout(300); check(await page.locator('.dg-eta').isVisible() && !(await page.locator('.dg-stick').isVisible()), 'dla-growth: eta slider shows for the field model only');
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.dg-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'dla-growth: CSV downloads'); }
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.dg-png')]); check(dl.suggestedFilename().endsWith('.png'), 'dla-growth: PNG downloads'); }
  check(!(await txt('.dg')).includes('NaN'), 'dla-growth: no NaN on the page');
  await pick('dla8'); await page.waitForTimeout(4000);
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'dla-growth: fits 375 px');
  await page.locator('.dg-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'dla-growth-375.png' });
  await page.locator('.dg-ch1').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'dla-growth-chart-375.png' });
};
