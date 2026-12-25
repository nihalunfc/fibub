// #T1705 Flow gating
export const path = '/science/flow-gating/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/flow-gating/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.fg ' + c);
  check((await t('.fg-tree')).includes('Singlets: 26,119') && (await t('.fg-tree')).includes('CD4+: 6,209') && (await t('.fg-tree')).includes('CD8+: 3,274'), 'fg: synthetic sample shows the gate tree with counts');
  check((await t('.fg-stats')).includes('Singlets / Lymphocytes / CD3+ T cells / CD4+') && (await t('.fg-stats')).includes('synthetic-sample-2.fcs'), 'fg: statistics table for both files with the same gates');
  await page.uncheck('.fg .fg-comp'); await page.waitForTimeout(1500);
  check(!(await t('.fg-tree')).includes('CD4+: 6,209'), 'fg: switching compensation off changes the CD4+ count');
  await page.check('.fg .fg-comp'); await page.waitForTimeout(1500);
  check((await t('.fg-tree')).includes('CD4+: 6,209'), 'fg: compensation back on restores it');
  // draw a rectangle gate with the mouse
  await page.click('.fg .fg-tools button[data-t=rect]');
  await page.locator('.fg .fg-plot').scrollIntoViewIfNeeded();
  const box = await (await page.$('.fg .fg-plot')).boundingBox();
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.8, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(800);
  check((await t('.fg-tree')).includes('Gate 1:'), 'fg: a rectangle gate drawn with the mouse joins the tree');
  // interval needs histogram
  await page.click('.fg .fg-tools button[data-t=interval]'); await page.mouse.move(box.x + 200, box.y + 200); await page.mouse.down(); await page.mouse.up();
  check((await t('.fg-hint')).includes('histogram'), 'fg: interval gate on a 2-D plot explains it needs a histogram');
  // stats CSV
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fg .fg-scsv')]); const f = OUT + 'fg-stats.csv'; await d.saveAs(f); const s = readFileSync(f, 'utf8'); check(s.startsWith('file,population,count') && s.includes('CD4+'), 'fg: statistics CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fg .fg-ecsv')]); const f = OUT + 'fg-ev.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 9963 && r[0].includes('FSC-A'), 'fg: gated events CSV has the 9,962 CD3+ events'); }
  // open a real file and a bad file
  const fcs = readFileSync(new URL('../research2/flow-gating.a.fcs', import.meta.url));
  writeFileSync(OUT + 'bad.fcs', 'not an fcs file at all, just text padding padding padding padding padding padding');
  await page.setInputFiles('.fg .fg-in', OUT + 'bad.fcs'); await page.waitForTimeout(600);
  check((await t('.fg-err')).includes('does not look like an FCS file'), 'fg: a file that is not FCS gives a friendly message');
  await page.setInputFiles('.fg .fg-in', { name: 'tiny.fcs', mimeType: 'application/octet-stream', buffer: fcs }); await page.waitForTimeout(1200);
  check((await t('.fg-files')).includes('tiny.fcs') && (await t('.fg-files')).includes('200 events'), 'fg: opening an FCS 3.1 file adds it (200 events)');
  check((await t('.fg-compnote')).includes('FITC-A, PE-A') , 'fg: spillover matrix of the opened file is read');
  await page.click('.fg .fg-png', { force: true }).catch(() => {});
};
