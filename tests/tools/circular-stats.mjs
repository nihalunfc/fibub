// #T1636 Circular statistics
export const path = '/science/circular-stats/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/circular-stats/`); await page.waitForSelector('.cs .cs-big', { state: 'visible', timeout: 90000 });
  await page.waitForTimeout(400);
  const big = await page.textContent('.cs .cs-big');
  check(big.includes('R̄ ='), 'circular-stats: shows mean direction and R-bar for the built-in data');
  const rows = await page.$$eval('.cs .cs-tab tbody tr', (r) => r.map((x) => x.textContent));
  check(rows.length === 3 && rows[0].includes('27.5') && rows[0].includes('0.948'), 'circular-stats: group A mean 27.5 deg, R-bar 0.948; plus groups B and All');
  const tests = await page.textContent('.cs .cs-tests');
  check(tests.includes('Watson-Williams') && tests.includes('Circular-linear'), 'circular-stats: Watson-Williams and circular-linear tests listed');
  check(await page.$eval('.cs .cs-rose', (c) => c.width > 0) && await page.$eval('.cs .cs-dots', (c) => c.width > 0), 'circular-stats: rose and dot plots drawn');
  // single group, V test
  await page.fill('.cs .cs-data', 'Bearing\n20\n35\n45\n10\n355\n30\n60\n15\n5\n40\n25\n50');
  await page.fill('.cs .cs-dir', '45'); await page.waitForTimeout(600);
  const t2 = await page.textContent('.cs .cs-tests');
  check(t2.includes('V test') && t2.includes('10.85'), 'circular-stats: V test toward 45 gives V = 10.85');
  check((await page.textContent('.cs .cs-big')).includes('27.5'), 'circular-stats: mean direction 27.5 for one column');
  // times of day
  await page.selectOption('.cs .cs-unit', 'time'); await page.fill('.cs .cs-dir', '');
  await page.fill('.cs .cs-data', 'Time\n23:30\n00:30\n23:50\n00:10');
  await page.waitForTimeout(600);
  check((await page.textContent('.cs .cs-big')).includes('00:00'), 'circular-stats: 23:30 and 00:30 average to midnight, not noon');
  // edge: nothing usable
  await page.fill('.cs .cs-data', 'Time\nabc');
  await page.waitForTimeout(600);
  check((await page.textContent('.cs .cs-err')).length > 0 && !(await page.textContent('.cs')).includes('NaN'), 'circular-stats: unusable data gives a plain message');
  // group-summary mode: direction, r, n per row, pooled by resultants (numpy: 25.43 deg, R-bar 0.5498, N 62, Rayleigh z 18.74)
  await page.reload(); await page.waitForSelector('.cs .cs-big', { state: 'visible', timeout: 90000 });
  await page.selectOption('.cs .cs-mode', 'summary'); await page.waitForTimeout(800);
  check((await page.$eval('.cs .cs-data', (e) => e.value)).includes('Species'), 'circular-stats: group-summary mode loads a direction, r, n example');
  const sb = await page.textContent('.cs .cs-big');
  check(sb.includes('25.43') && sb.includes('0.55'), `circular-stats: summary rows pooled to 25.43 deg, R-bar 0.55 (${sb})`);
  check((await page.textContent('.cs .cs-say')).includes('62 angles') && (await page.textContent('.cs .cs-tab tbody')).includes('18.74'), 'circular-stats: pooled N = 62 and Rayleigh z 18.74');
  check(await page.$eval('.cs .cs-rosefig', (e) => e.hidden) && await page.$eval('.cs .cs-dots', (c) => c.width > 0), 'circular-stats: summary mode shows the rows plot instead of the rose');
  check((await page.textContent('.cs')).includes('Linear variable column'), 'circular-stats: the linear variable column label');
  await page.fill('.cs .cs-data', 'Species\tDirection\tr\tn\nA\t10\t1.7\t12\nB\t20\t0.5\t0');
  await page.waitForTimeout(600);
  check((await page.textContent('.cs .cs-err')).includes('No usable summary rows') && !(await page.textContent('.cs')).includes('NaN'), 'circular-stats: bad summary rows give a plain message');
};
