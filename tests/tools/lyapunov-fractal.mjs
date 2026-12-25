// #T1606 Lyapunov fractals
export const path = '/science/lyapunov-fractal/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/lyapunov-fractal/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const waitDone = async () => { for (let i = 0; i < 100; i++) { if ((await txt('.lf-prog')).startsWith('Done')) return; await page.waitForTimeout(200); } };
  const colours = () => page.evaluate(() => { const c = document.querySelector('.lf-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let blue = 0, orange = 0, dark = 0; for (let i = 0; i < d.length; i += 16) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (b > r + 25) blue++; else if (r > b + 40) orange++; else if (r < 60 && b < 70) dark++; } return { blue, orange, dark }; });
  await waitDone();
  check((await txt('.lf-prog')).startsWith('Done'), 'lyapunov-fractal: the default picture finishes drawing (' + (await txt('.lf-prog')) + ')');
  { const c = await colours(); check(c.blue > 50 && c.orange > 50, `lyapunov-fractal: picture has both order (blue ${c.blue}) and chaos (orange ${c.orange})`); }
  // tap a point: A = B = 4 is chaotic (lambda = ln 2 = 0.693); pick a pixel near (3.2, 3.2): period 2, lambda -0.916
  // The picture is 640 px tall: in a 720 px window the site's sticky header covers its top rows (A = B = 3.99
  // is near the top), so give it a taller window for the taps, centred.
  const vp = page.viewportSize(); await page.setViewportSize({ width: vp.width, height: 1000 });
  await page.$eval('.lf-cv', (e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  const b = await page.locator('.lf-cv').boundingBox();
  const MGl = 44, MGr = 10, MGt = 10, MGb = 32, pw = b.width - MGl - MGr, ph = b.height - MGt - MGb;
  const at = (a, bb) => [b.x + MGl + ((a - 2) / 2) * pw, b.y + MGt + ((4 - bb) / 2) * ph];
  { const [x, y] = at(3.2, 3.2); await page.mouse.click(x, y); await page.waitForTimeout(300); const t = await txt('.lf-read'); check(/λ = [-−]0\.9/.test(t) && t.includes('orderly'), `lyapunov-fractal: tapping A = B = 3.2 reads about -0.916 (${t.slice(0, 100)})`); }
  { const [x, y] = at(3.99, 3.99); await page.mouse.click(x, y); await page.waitForTimeout(300); const t = await txt('.lf-read'); check(/λ = 0\.[5-7]/.test(t) && t.includes('chaotic'), `lyapunov-fractal: tapping A = B = 3.99 is chaotic (${t.slice(0, 100)})`); }
  await page.setViewportSize(vp);
  // line plot exists and the CSV downloads
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.lf-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'lyapunov-fractal: CSV of the line downloads');
  // broken: r above 4 escapes: dark pixels appear
  await page.selectOption('.lf-ex', '8'); await waitDone();
  { const c = await colours(); check(c.dark > 100, `lyapunov-fractal: r above 4 shows dark escape region (${c.dark} px)`); }
  // single letter: stripes (the picture does not change with B): rows equal
  await page.selectOption('.lf-ex', '4'); await waitDone();
  check((await txt('.lf-what')).includes('B has no effect'), 'lyapunov-fractal: sequence A alone says B has no effect');
  // sequence validation
  await page.fill('.lf-seq', 'xyz'); await page.dispatchEvent('.lf-seq', 'change'); await page.waitForTimeout(300);
  check(await page.locator('.lf-err').isVisible(), 'lyapunov-fractal: an empty sequence gives a message');
  await page.fill('.lf-seq', 'abab'); await page.dispatchEvent('.lf-seq', 'change'); await page.waitForTimeout(300);
  check(!(await page.locator('.lf-err').isVisible()) && (await txt('.lf-what')).includes('A B A B'), 'lyapunov-fractal: lower case is accepted and read as ABAB');
  // reversed range
  await page.fill('.lf-a0', '5'); await page.dispatchEvent('.lf-a0', 'change'); await page.waitForTimeout(200);
  check(await page.locator('.lf-err').isVisible() && !(await txt('.lf')).includes('NaN'), 'lyapunov-fractal: reversed window gives a message, no NaN');
  await page.selectOption('.lf-ex', '0'); await waitDone();
  // zoom changes the window
  await page.click('.lf-zin'); await waitDone();
  { const a0 = Number(await page.inputValue('.lf-a0')), a1 = Number(await page.inputValue('.lf-a1')); check(Math.abs(a1 - a0 - 0.8) < 1e-6, `lyapunov-fractal: zoom in shrinks the window to 0.8 wide (${a1 - a0})`); }
  await page.click('.lf-reset'); await waitDone();
  // gauss map shows its k box
  await page.selectOption('.lf-map', 'gauss'); await page.waitForTimeout(300);
  check(await page.locator('.lf-kl').isVisible(), 'lyapunov-fractal: Gauss map shows the k box');
  await page.selectOption('.lf-ex', '0'); await waitDone();
  await page.locator('.lf-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: OUT + 'lyapunov-fractal-375.png' });
};
