// #T2098 Clustering
export const path = '/science/clustering/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/clustering/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const fact = async (name) => page.$$eval('.cl-facts div', (ds, n) => { const d = ds.find((x) => x.querySelector('dt').textContent === n); return d ? d.querySelector('dd').firstChild.textContent : null; }, name);
  const ari = async () => parseFloat(await fact('Adjusted Rand index'));
  const pick = async (id) => { await page.selectOption('.cl-exs', id); await page.waitForTimeout(1200); };
  check((await ari()) > 0.95 && (await fact('Clusters found')) === '3', `clustering: k-means finds three blobs (ARI ${await fact('Adjusted Rand index')})`);
  check((await txt('.cl-stepn')).includes('converged'), `clustering: shows the last Lloyd step (${await txt('.cl-stepn')})`);
  await page.fill('.cl-frame', '0'); await page.dispatchEvent('.cl-frame', 'input'); await page.waitForTimeout(300);
  check((await txt('.cl-stepn')).includes('starting centres'), 'clustering: step slider goes back to the seeds');
  await page.click('.cl-next'); await page.waitForTimeout(200);
  check((await txt('.cl-stepn')).includes('nearest centre'), 'clustering: Step moves on to assignment');
  await pick('elbow');
  check((await txt('.cl-h2b')).includes('elbow') && (await fact('Clusters found')) === '4', 'clustering: elbow chart with k = 4');
  // broken cases
  await pick('kmoons');
  check((await ari()) < 0.6 && (await txt('.cl-over')).includes('straight lines'), `clustering: k-means on moons scores low and says why (ARI ${await fact('Adjusted Rand index')})`);
  await page.click('.cl-method [data-m=dbscan]'); await page.waitForTimeout(800);
  check((await ari()) > 0.9, `clustering: DBSCAN follows the moons (ARI ${await fact('Adjusted Rand index')})`);
  await pick('rings');
  check((await ari()) > 0.9, `clustering: spectral separates the rings (ARI ${await fact('Adjusted Rand index')})`);
  await pick('aniso');
  check((await txt('.cl-h2b')).includes('Log-likelihood') && (await ari()) > 0.8, `clustering: Gaussian mixture on stretched blobs (ARI ${await fact('Adjusted Rand index')})`);
  await pick('chain');
  const single = await ari();
  await page.selectOption('.cl-link', 'ward'); await page.waitForTimeout(800);
  check((await ari()) > single + 0.2, `clustering: single linkage ${single.toFixed(2)} is worse than Ward ${(await ari()).toFixed(2)} on noisy blobs`);
  await pick('density');
  check((await txt('.cl-over')).includes('One eps'), 'clustering: different densities warning');
  await pick('badstart');
  const bad = parseFloat(await fact('Inertia'));
  await page.selectOption('.cl-init', 'plusplus'); await page.waitForTimeout(600);
  check(parseFloat(await fact('Inertia')) < bad * 0.5, `clustering: a bad random start has much higher inertia (${bad} vs ${await fact('Inertia')})`);
  // my points
  await page.selectOption('.cl-ds', 'mine'); await page.waitForTimeout(500);
  check(await page.locator('.cl-msg').isVisible(), 'clustering: empty canvas asks for points');
  const tapAt = async (fx, fy) => { await page.locator('.cl-cv').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(100); const b = await page.locator('.cl-cv').boundingBox(); await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy); await page.waitForTimeout(120); };
  await page.click('.cl-tap [data-t="0"]'); for (const [x, y] of [[0.2, 0.2], [0.22, 0.25], [0.18, 0.22]]) await tapAt(x, y);
  await page.click('.cl-tap [data-t="1"]'); for (const [x, y] of [[0.8, 0.8], [0.82, 0.75], [0.78, 0.82]]) await tapAt(x, y);
  await page.locator('.cl-k').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.fill('.cl-k', '2'); await page.dispatchEvent('.cl-k', 'input'); await page.waitForTimeout(500);
  check((await ari()) === 1 && (await fact('Clusters found')) === '2', `clustering: six tapped points give two clusters (ARI ${await fact('Adjusted Rand index')})`);
  await page.locator('.cl-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'clustering-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cl-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'clustering: CSV downloads');
};
