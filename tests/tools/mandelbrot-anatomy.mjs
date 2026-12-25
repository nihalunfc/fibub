// #T1601 Mandelbrot anatomy
export const path = '/science/mandelbrot-anatomy/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/mandelbrot-anatomy/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/[  ]/g, ' ').trim();
  const facts = async () => (await page.$$eval('.ma-facts > div', (ds) => ds.map((d) => d.querySelector('dt').textContent + ' ' + d.querySelector('dd').firstChild.textContent).join(' | ')));
  const pick = async (id) => { await page.selectOption('.ma-ex', id); await page.waitForTimeout(900); };
  const colours = () => page.evaluate(() => { const c = document.querySelector('.ma-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add((d[i] >> 4) | ((d[i + 1] >> 4) << 4) | ((d[i + 2] >> 4) << 8)); return s.size; });
  check((await colours()) > 15, `mandelbrot-anatomy: the set is painted (${await colours()} colours)`);
  check((await facts()).includes('c -0.12260 + 0.74490i'), `mandelbrot-anatomy: default c is the rabbit (${(await facts()).slice(0, 60)})`);
  check((await facts()).includes('Period 3'), `mandelbrot-anatomy: rabbit has period 3 (${(await facts()).slice(0, 140)})`);
  check((await txt('.ma-expl')).includes('1/3 bulb'), `mandelbrot-anatomy: reads the 1/3 bulb (${(await txt('.ma-expl')).slice(0, 80)})`);
  { const px = await page.evaluate(() => { const c = document.querySelector('.ma-julia'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add(d[i]); return s.size; }); check(px > 8, `mandelbrot-anatomy: Julia set is painted (${px})`); }
  await page.click('.ma-snap'); await page.waitForTimeout(300);
  check((await facts()).includes('c -0.12256 + 0.74486i') && /Cycle multiplier \|λ\| 0/.test(await facts()), `mandelbrot-anatomy: Newton snaps to the rabbit centre -0.12256 + 0.74486i (${(await facts()).slice(0, 120)})`);
  await pick('airplane'); check((await facts()).includes('Period 3') && (await txt('.ma-expl')).includes('not a primary bulb'), `mandelbrot-anatomy: airplane is period 3 but not a main-cardioid bulb`);
  await pick('farey'); check((await facts()).includes('Period 5') && (await txt('.ma-expl')).includes('2/5 bulb') && (await txt('.ma-expl')).includes('mediant of 1/3 and 1/2'), `mandelbrot-anatomy: 2/5 bulb has period 5 and is the mediant of 1/3 and 1/2 (${(await txt('.ma-expl')).slice(0, 120)})`);
  await pick('cardioid'); check((await facts()).includes('Period 1') && (await txt('.ma-expl')).includes('Main cardioid'), 'mandelbrot-anatomy: cardioid points have period 1');
  check(await page.locator('.ma-lab').isChecked(), 'mandelbrot-anatomy: bulb labels switched on by the example');
  // external rays
  await pick('misi'); let rt = await txt('.ma-rtab'); check(rt.includes('1/6') && rt.includes('5/6') && rt.includes('Misiurewicz point') && rt.includes('after 1 step'), `mandelbrot-anatomy: rays 1/6 and 5/6 are preperiodic, landing at a Misiurewicz point (${rt.slice(0, 120)})`);
  check(rt.includes('0.0010101'), 'mandelbrot-anatomy: shows the binary expansion of 1/6 (0.0010101...)');
  await pick('slowray'); rt = await txt('.ma-rtab'); const gap = Number(rt.match(/gap ([\d.]+)/)?.[1]); check(gap > 0.1 && gap < 0.4, `mandelbrot-anatomy: ray 1/3 is still ${gap} from -0.75 (parabolic, slow)`);
  await pick('rays'); rt = await txt('.ma-rtab'); check(['1/3', '2/3', '1/7', '2/7'].every((a) => rt.includes(a)), 'mandelbrot-anatomy: example draws four rays');
  await page.click('.ma-rclear'); check((await txt('.ma-rtab')) === '', 'mandelbrot-anatomy: clear rays');
  await page.fill('.ma-p', '2'); await page.fill('.ma-q', '5'); await page.click('.ma-bray'); rt = await txt('.ma-rtab'); check(rt.includes('9/31') && rt.includes('10/31'), `mandelbrot-anatomy: rays at the 2/5 bulb are 9/31 and 10/31 (${rt.slice(0, 80)})`);
  await page.fill('.ma-ang', 'abc'); await page.click('.ma-ray'); check(await page.locator('.ma-rerr').isVisible(), 'mandelbrot-anatomy: bad angle gives a message');
  await page.fill('.ma-p', '2'); await page.fill('.ma-q', '4'); await page.click('.ma-bray'); check((await txt('.ma-rerr')).includes('common factor'), 'mandelbrot-anatomy: 2/4 is rejected');
  // broken: cusp has no cycle
  await pick('cusp'); check((await facts()).includes('In or on the edge') && (await txt('.ma-expl')).includes('1/n'), `mandelbrot-anatomy: the cusp 1/4 shows no cycle (${(await facts()).slice(0, 90)})`);
  // Misiurewicz buttons
  await page.click('.ma-misi button:nth-child(2)'); check((await facts()).startsWith('c 0.00000 + 1.00000i'), `mandelbrot-anatomy: Misiurewicz button i (${(await facts()).slice(0, 40)})`);
  // tap the canvas reads the point under the finger: whole set, centre of picture is c = -0.5
  await pick('whole'); await page.locator('.ma-cv').scrollIntoViewIfNeeded(); { const b = await page.locator('.ma-cv').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); }
  check((await facts()).startsWith('c -0.5') && (await facts()).includes('Period 2') === false && (await facts()).includes('Period 1'), `mandelbrot-anatomy: tapping the middle reads c = -0.5 (period 1) (${(await facts()).slice(0, 80)})`);
  { const b = await page.locator('.ma-cv').boundingBox(); await page.mouse.click(b.x + b.width * (0.5 + 0.27 / 3.4 * 1.0 - 0.0), b.y + b.height / 2); }
  await page.click('.ma-zin'); await page.waitForTimeout(800); check((await colours()) > 10, 'mandelbrot-anatomy: zooming in still paints');
  await page.click('.ma-home');
  // period colours and centres
  await page.selectOption('.ma-mode', 'period'); await page.waitForTimeout(1500); check((await colours()) > 6, `mandelbrot-anatomy: period colouring paints (${await colours()})`);
  await page.selectOption('.ma-cen', '5'); await page.waitForTimeout(500);
  // Farey table: row for 1/2 goes to a period-2 component, row 2/5 to period 5
  const rows = await page.$$eval('.ma-tab tbody tr', (r) => r.map((x) => x.cells[0].textContent)); check(rows.includes('2/5') && rows.includes('1/3') && rows.includes('1/2'), `mandelbrot-anatomy: Farey table lists bulbs (${rows.join(' ')})`);
  await page.click(`.ma-tab tbody tr:nth-child(${rows.indexOf('2/5') + 1})`); await page.waitForTimeout(1200); check((await facts()).includes('Period 5'), `mandelbrot-anatomy: Farey table row 2/5 goes to a period-5 centre (${(await facts()).slice(0, 80)})`);
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ma-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'mandelbrot-anatomy: CSV downloads'); }
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ma-png')]); check(dl.suggestedFilename().endsWith('.png'), 'mandelbrot-anatomy: PNG downloads'); }
  check(!(await txt('.ma')).includes('NaN'), 'mandelbrot-anatomy: no NaN on the page');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(800);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'mandelbrot-anatomy: fits 375 px');
  await pick('rabbit'); await page.waitForTimeout(1500);
  await page.locator('.ma-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'mandelbrot-anatomy-375.png' });
  await page.locator('.ma-julia').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'mandelbrot-anatomy-read-375.png' });
  await page.locator('.ma-rtab').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'mandelbrot-anatomy-rays-375.png' });
};
