// #T1943 Vlasov solver
export const path = '/science/vlasov-solver/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/vlasov-solver/`);
  const t = (c) => page.textContent('.vsv ' + c), done = () => page.waitForFunction(() => /^Done/.test(document.querySelector('.vsv .vs-status')?.textContent ?? ''), null, { timeout: 120000 });
  await done();
  { const m = (await t('.vs-big')).match(/rate γ = (-?[\d.]+) \(theory (-?[\d.]+)/); check(m && Math.abs(Number(m[2]) + 0.1534) < 5e-4 && Math.abs(Number(m[1]) / Number(m[2]) - 1) < 0.05, 'vlasov: default Landau run gives the damping rate near theory -0.1534 (' + (m && m[1]) + ')'); }
  check((await t('.vs-facts')).includes('1.416') && (await t('.vs-facts')).includes('Mass drift') && await page.isVisible('.vsv .vs-f1') && await page.isVisible('.vsv .vs-f2') && await page.isVisible('.vsv .vs-f3') && await page.isVisible('.vsv .vs-f4'), 'vlasov: theory frequency, conservation facts and four figures show');
  await page.selectOption('.vsv .vs-pre', 'two-stream'); await page.waitForTimeout(300); await done();
  { const m = (await t('.vs-big')).match(/Growth rate γ = ([\d.]+) \(theory ([\d.]+)/); check(m && Math.abs(Number(m[2]) - 0.2845) < 1e-3 && Math.abs(Number(m[1]) / Number(m[2]) - 1) < 0.08, 'vlasov: two-stream growth near theory 0.2845 (' + (m && m[1]) + ')'); }
  await page.fill('.vsv .vs-dt', '5'); await page.click('.vsv .vs-run'); await page.waitForTimeout(300);
  check((await t('.vs-err')).includes('time step'), 'vlasov: bad time step gives a friendly message');
  await page.fill('.vsv .vs-dt', '0.1'); await page.fill('.vsv .vs-vm', '2'); await page.click('.vsv .vs-run'); await page.waitForTimeout(300);
  check((await t('.vs-err')).includes('too small'), 'vlasov: velocity box too small message');
  await page.selectOption('.vsv .vs-pre', 'landau'); await page.waitForTimeout(300); await done();
  await page.check('.vsv .vs-df'); await page.waitForTimeout(300);
  check(await page.isVisible('.vsv .vs-f2'), 'vlasov: difference view of phase space');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.vsv .vs-csv')]); const f = OUT + 'vlasov.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('t,field_energy') && r.length === 402, 'vlasov: CSV of the history (' + r.length + ' rows)'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.vsv .vs-svg')]); check((await d.suggestedFilename()).endsWith('.svg'), 'vlasov: SVG download'); }
};
