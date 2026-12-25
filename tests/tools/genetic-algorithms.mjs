// #T1909 Genetic algorithms
export const path = '/science/genetic-algorithms/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/genetic-algorithms/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.ga-ex', id); await page.waitForTimeout(500); };
  const runAll = async () => { await page.selectOption('.ga-speed', '1000'); await page.click('.ga-run'); await page.waitForTimeout(1200); };
  // default: smooth hill, best possible 0 at (1, -2); run to the end finds it
  check((await txt('.ga-facts')).includes('Generation0 of 40'), `genetic-algorithms: starts at generation 0 (${(await txt('.ga-facts')).slice(0, 60)})`);
  await runAll();
  check((await txt('.ga-verdict')).startsWith('Found the best possible'), `genetic-algorithms: smooth hill solved (${await txt('.ga-verdict')})`);
  // OneMax: best possible 64, solved
  await pick('onemax'); check((await txt('.ga-facts')).includes('Best possible64'), 'genetic-algorithms: OneMax best possible is 64');
  await runAll(); check((await txt('.ga-facts')).includes('Generation80 of 80'), `genetic-algorithms: ran 80 generations (${(await txt('.ga-facts')).slice(0, 50)})`);
  // schema note appears for bit problems, and its count is a whole number of the population
  check(await page.locator('.ga-schema').isVisible() && /Matches now\d+ of 50/.test(await txt('.ga-sf')), `genetic-algorithms: schema note shows a count (${(await txt('.ga-sf')).slice(0, 80)})`);
  await page.fill('.ga-sch', '1x'); await page.dispatchEvent('.ga-sch', 'input'); check((await txt('.ga-sf')).includes('Type 64 characters'), 'genetic-algorithms: bad schema says what to type');
  // knapsack: exact optimum shown, never above it
  await pick('knap'); await runAll(); { const m = (await txt('.ga-facts')).match(/Best found([\d.]+).*Best possible([\d.]+)/); check(m && +m[1] <= +m[2] && +m[1] > 0.8 * +m[2], `genetic-algorithms: knapsack best found within 80-100% of exact (${m && m[1]} / ${m && m[2]})`); }
  // phrase: 28 letters, best possible 28
  await pick('weasel'); check((await txt('.ga-facts')).includes('Best possible28'), 'genetic-algorithms: weasel phrase has 28 letters'); await runAll(); check((await txt('.ga-read')).startsWith('Best now: '), 'genetic-algorithms: phrase shows its best text');
  // broken: deceptive trap never beats 50 and usually gets stuck at 40 or so
  await pick('trap'); check((await txt('.ga-facts')).includes('Best possible50'), 'genetic-algorithms: trap best possible 50'); await runAll();
  { const m = (await txt('.ga-facts')).match(/Best found(\d+)/); check(m && +m[1] < 50, `genetic-algorithms: trap run misses the optimum (best ${m && m[1]})`); check((await txt('.ga-why')).startsWith('Broken'), 'genetic-algorithms: trap is explained as broken'); }
  // broken: wrong peak is flagged as premature convergence when it happens (seed chosen), and diversity is shown
  await pick('wrong'); check((await txt('.ga-facts')).includes('Best possible1.2'), 'genetic-algorithms: narrow peak is the best possible (1.2)');
  let stuck = false; for (let s = 1; s <= 12 && !stuck; s++) { await page.fill('.ga-seed', String(s)); await page.dispatchEvent('.ga-seed', 'change'); await page.waitForTimeout(150); await runAll(); stuck = (await txt('.ga-verdict')).startsWith('Stuck'); }
  check(stuck, 'genetic-algorithms: strong selection ends Stuck on the wrong peak for some seed');
  // needle and holes do not give NaN
  await pick('hole'); await runAll(); check(!(await txt('.ga')).includes('NaN') && !(await txt('.ga')).includes('Infinity'), 'genetic-algorithms: undefined holes never show NaN');
  // typed formula errors
  await pick('hill'); await page.fill('.ga-src', 'x+q'); await page.dispatchEvent('.ga-src', 'change'); await page.waitForTimeout(300);
  check((await txt('.ga-err')).includes('"q"') && await page.locator('.ga-err').isVisible(), 'genetic-algorithms: unknown name gives a message');
  await page.fill('.ga-src', 'sin(x)*cos(y)'); await page.dispatchEvent('.ga-src', 'change'); await page.waitForTimeout(300);
  check(!(await page.locator('.ga-err').isVisible()) && (await txt('.ga-facts')).includes('Best possible1'), 'genetic-algorithms: typed sin(x)cos(y) has best possible 1');
  // tap the map reads a value
  await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(300); await page.evaluate(() => document.querySelector('.ga-pv').scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); const b = await page.locator('.ga-pv').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(200);
  check((await txt('.ga-read')).startsWith('At x = '), `genetic-algorithms: tapping the map reads a value (${await txt('.ga-read')})`);
  // race
  await pick('onemax'); await page.click('.ga-cmp'); await page.waitForTimeout(3000);
  check((await page.locator('.ga-ct').isVisible()) && (await txt('.ga-ct')).includes('Genetic algorithm') && (await txt('.ga-cread')).includes('20 seeds'), `genetic-algorithms: race table shows (${(await txt('.ga-cread')).slice(0, 80)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ga-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'genetic-algorithms: CSV downloads');
  // pixels drawn on the population canvas
  const px = await page.evaluate(() => { const c = document.querySelector('.ga-pv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 200) s.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return s.size; });
  check(px > 3, `genetic-algorithms: population canvas is drawn (${px} colours)`);
  await page.locator('.ga-pv').screenshot({ path: '/tmp/i4/ga.png' });
};
