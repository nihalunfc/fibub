// #T1706 Cell tracker
export const path = '/science/cell-tracker/';
export default async ({ page, check, BASE, OUT, writeFileSync, readFileSync }) => {
  await page.goto(`${BASE}/science/cell-tracker/`); await page.waitForFunction(() => /tracks from/.test(document.querySelector('.ct-big')?.textContent || ''), null, { timeout: 30000 });
  const t = (c) => page.textContent('.ct ' + c), wait = (ms = 1500) => page.waitForTimeout(ms);
  check((await t('.ct-big')) === '14 tracks from 419 spots in 30 frames', 'cell-tracker: the example finds its 14 particles and links them');
  check((await t('.ct-facts')).includes('Median speed') && (await t('.ct-tab')).includes('Straight') && await page.isVisible('.ct .ct-msd') && await page.isVisible('.ct .ct-rose'), 'cell-tracker: statistics, table, MSD plot and trajectories are shown');
  await page.fill('.ct .ct-t', '1000'); await wait();
  check((await t('.ct-err2')).includes('No spots found'), 'cell-tracker: a threshold that finds nothing gives a friendly message');
  await page.fill('.ct .ct-t', '6'); await wait();
  check((await t('.ct-big')).startsWith('14 tracks'), 'cell-tracker: back to a good threshold, the tracks return');
  await page.fill('.ct .ct-ld', '0.5'); await wait();
  check(!(await t('.ct-big')).startsWith('14 tracks'), 'cell-tracker: a tiny linking distance breaks most tracks');
  await page.fill('.ct .ct-ld', '8'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ct .ct-csvt')]); const f = OUT + 'ct-tracks.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 15 && r[0].includes('straightness'), 'cell-tracker: tracks CSV has 14 rows and a header'); }
  // own frames: a dot moving 8 px a frame in four PNG files
  const frames = await page.evaluate(() => Array.from({ length: 4 }, (_, i) => { const c = document.createElement('canvas'); c.width = 80; c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 80, 40); const g = x.createRadialGradient(15 + 8 * i, 20, 0, 15 + 8 * i, 20, 4); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 80, 40); return c.toDataURL('image/png').split(',')[1]; }));
  const files = frames.map((b, i) => { const f = OUT + `ct-f${i}.png`; writeFileSync(f, Buffer.from(b, 'base64')); return f; });
  await page.fill('.ct .ct-ml', '3'); await page.setInputFiles('.ct .ct-file', files); await wait(1500); await page.fill('.ct .ct-ld', '10'); await wait(1500);
  check((await t('.ct-info')).startsWith('4 frames of 80 × 40') && (await t('.ct-big')).startsWith('1 track from'), 'cell-tracker: four opened pictures give one track');
};
