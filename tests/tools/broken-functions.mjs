// #T1281 Broken functions
export const path = '/science/broken-functions/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/broken-functions/`); await page.waitForTimeout(1000);
  const txt = async (s) => (await page.textContent(`.bf ${s}`)).trim();
  const go = async (i) => { await page.evaluate((k) => window.__bf.load(k), i); await page.waitForTimeout(250); };
  check((await txt('.bf-title')).includes('sin(x) / x') && (await txt('.bf-breaks')).includes('0 / 0'), 'broken-functions: opens on the removable hole sin(x)/x');
  // every entry loads with a picture and four text parts
  const n = await page.locator('.bf .bf-pick option').count();
  let ok = true; for (let i = 0; i < n; i++) { await go(i); const t = await txt('.bf-breaks'), w = await txt('.bf-why'), m = await txt('.bf-matters'), l = await page.locator('.bf .bf-link a').count(); if (!t || !w || !m || !l) ok = false; }
  check(n >= 18 && ok, `broken-functions: ${n} entries each with what breaks, why, why it matters and a link`);
  // the tap reads a value
  const getBox = async () => { await page.locator('.bf .bf-cv').scrollIntoViewIfNeeded(); await page.waitForTimeout(150); return page.locator('.bf .bf-cv').boundingBox(); };
  await go(0); let box = await getBox();
  await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.5); await page.waitForTimeout(200);
  check((await txt('.bf-read')).includes('f(x)'), 'broken-functions: tapping the picture reads f(x)');
  // limits: the xy/(x^2+y^2) table shows 0.5 along y = x and -0.5 along y = -x
  await go(14); const info = await txt('.bf-info');
  check(info.includes('0.5') && info.includes('-0.5') || info.includes('−0.5'), 'broken-functions: xy/(x²+y²) is 0.5 along y = x and −0.5 along y = −x');
  // floating point: the direct form gives 0 at tiny x
  await go(15); box = await getBox(); await page.mouse.click(box.x + box.width * 0.02, box.y + box.height * 0.5); await page.waitForTimeout(200);
  check((await txt('.bf-read')).includes('direct 0,') || (await txt('.bf-read')).includes('direct 0.'), 'broken-functions: (1 − cos x)/x² computed directly breaks near x = 1e-9 (' + (await txt('.bf-read')) + ')');
  // sandbox finds the hole, the poles and the NaN region
  await go(n - 1);
  await page.fill('.bf .bf-in', '(x^2-1)/(x-1)'); await page.waitForTimeout(400);
  let kinds = await page.evaluate(() => window.__bf.found.map((f) => f.kind).join(','));
  check(kinds.includes('hole'), 'broken-functions: sandbox marks the hole of (x²−1)/(x−1) (' + kinds + ')');
  await page.fill('.bf .bf-in', '1/(x^2-4)'); await page.waitForTimeout(400);
  kinds = await page.evaluate(() => window.__bf.found.map((f) => f.kind).join(','));
  check(kinds === 'pole,pole', 'broken-functions: sandbox marks two poles of 1/(x²−4) (' + kinds + ')');
  await page.fill('.bf .bf-in', 'sqrt(x)'); await page.waitForTimeout(400);
  kinds = await page.evaluate(() => window.__bf.found.map((f) => f.kind).join(','));
  check(kinds.includes('nan'), 'broken-functions: sandbox marks sqrt(x) as having no real values for x < 0');
  await page.fill('.bf .bf-in', 'q+'); await page.waitForTimeout(300);
  check((await txt('.bf-err')).length > 3 && !(await page.textContent('.bf')).includes('NaN'), 'broken-functions: a bad formula gives a friendly message');
};
