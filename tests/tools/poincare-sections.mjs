// #T1319 Poincaré sections
export const path = '/science/poincare-sections/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/poincare-sections/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.ps ' + c), rows = () => page.locator('.ps .ps-table tbody tr').count();
  await page.waitForFunction(() => document.querySelectorAll('.ps .ps-table tbody tr').length >= 12, null, { timeout: 90000 });
  check((await rows()) >= 12 && (await t('.ps-table')).includes('chaotic') && (await t('.ps-table')).includes('regular'), 'ps: Hénon-Heiles at E = 1/8 shows regular and chaotic orbits');
  await page.click('.ps .ps-cv', { position: { x: 200, y: 200 } }); await page.waitForTimeout(1500);
  check((await rows()) >= 13, 'ps: clicking the section starts an orbit');
  await page.selectOption('.ps .ps-color', 'chaos'); await page.waitForTimeout(300);
  check((await t('.ps-legend')).includes('chaotic'), 'ps: colouring by chaos verdict shows its legend');
  await page.selectOption('.ps .ps-ex', 'map097'); await page.waitForFunction(() => document.querySelectorAll('.ps .ps-table tbody tr').length >= 24 && document.querySelector('.ps .ps-status')?.textContent?.includes('orbits on the section'), null, { timeout: 90000 });
  check((await t('.ps-note')).includes('0.971635') || (await t('.ps-note')).includes('K = 0.9716'), 'ps: standard map example loads');
  await page.selectOption('.ps .ps-ex', 'quart0'); await page.waitForFunction(() => document.querySelector('.ps .ps-status')?.textContent?.includes('orbits on the section'), null, { timeout: 90000 });
  check(!(await t('.ps-table')).includes('chaotic'), 'ps: integrable quartic oscillators (a = 0) show no chaotic orbit');
  await page.selectOption('.ps .ps-sys', 'custom'); await page.fill('.ps .ps-h', 'p1^2 + ('); await page.waitForTimeout(800);
  check((await t('.ps-err')).includes('not a formula'), 'ps: a typo in a typed Hamiltonian gives a friendly message');
  await page.selectOption('.ps .ps-ex', 'hh12'); await page.waitForFunction(() => document.querySelector('.ps .ps-status')?.textContent?.includes('orbits on the section'), null, { timeout: 90000 });
  await page.click('.ps .ps-sweep'); await page.waitForFunction(() => !document.querySelector('.ps .ps-swc')?.hidden && document.querySelector('.ps .ps-swst')?.textContent === '', null, { timeout: 180000 });
  check((await t('.ps-swtxt')).includes('share of'), 'ps: chaotic share against energy runs');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ps .ps-csv')]); const f = OUT + 'ps.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('orbit,') && r.length > 50, 'ps: CSV of section points'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ps .ps-png')]); check((await d.suggestedFilename()) === 'poincare-section.png', 'ps: PNG download'); }
};
