// #T1275 Equation atlas
export const path = '/science/equation-atlas/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/equation-atlas/`, { timeout: 120000 }); await page.waitForTimeout(1000);
  const type = async (s) => { await page.fill('.ea .ea-box', s); await page.waitForTimeout(600); };
  const kind = async () => (await page.textContent('.ea .ea-kind')) || '';
  const painted = () => page.evaluate(() => { const c = document.querySelector('.ea-pv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 7) if (d[i] !== d[0] || d[i + 1] !== d[1] || d[i + 2] !== d[2]) n++; return n; });
  await type('u_t = u_xx');
  check((await kind()).includes('parabolic') && (await page.textContent('.ea .ea-open')).includes('PDE explorer'), 'equation-atlas: u_t = u_xx is parabolic and opens the PDE explorer');
  await type("y' = -2y");
  check((await kind()).includes('order 1, linear') && (await page.getAttribute('.ea .ea-open', 'href')) === '/learn/slope-field/?eq=-2y', 'equation-atlas: y\' = -2y is first order linear, links to the slope field');
  check((await painted()) > 100, 'equation-atlas: slope field preview is drawn');
  await type('x^2 - 5x + 6 = 0');
  check((await page.textContent('.ea .ea-facts')).includes('2, 3') && (await painted()) > 100, 'equation-atlas: roots 2 and 3 found and plotted');
  await type('z = x^2 - y^2');
  check((await kind()).includes('Surface'), 'equation-atlas: z = x^2 - y^2 is a surface');
  await type('hello world');
  check((await kind()).includes('not a name') && !(await page.textContent('.ea')).includes('NaN'), 'equation-atlas: nonsense gets a friendly message, no NaN');
  await type('');
  check(await page.isHidden('.ea .ea-res'), 'equation-atlas: empty box hides the result');
  const n = await page.locator('.ea .ea-card').count();
  check(n >= 40, `equation-atlas: atlas has ${n} family cards`);
  await page.selectOption('.ea .ea-grp', 'Broken and ill-posed');
  check((await page.locator('.ea .ea-card.broken').count()) >= 8, 'equation-atlas: broken group has at least 8 cards');
  await page.fill('.ea .ea-q', 'heat'); await page.waitForTimeout(300);
  await page.selectOption('.ea .ea-grp', '');
  check((await page.locator('.ea .ea-card').count()) >= 1 && (await page.locator('.ea .ea-card').count()) < 6, 'equation-atlas: search "heat" narrows the cards');
  await page.fill('.ea .ea-q', '');
  await page.locator('.ea .ea-card').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
  const drawn = await page.evaluate(() => { const c = document.querySelector('.ea-cards canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4 * 9) if (d[i] !== d[0] || d[i + 1] !== d[1]) k++; return k; });
  check(drawn > 50, 'equation-atlas: first card has a drawing');
  // Links carry the typed equation.
  await page.fill('.ea .ea-box', 'e^x = 3x'); await page.waitForTimeout(500);
  check((await page.getAttribute('.ea .ea-open', 'href')) !== null, 'equation-atlas: open link set for e^x = 3x');
  await page.fill('.ea .ea-box', 'y = sin(x) / x'); await page.waitForTimeout(500);
  check(decodeURIComponent(await page.getAttribute('.ea .ea-open', 'href')).replace(/\+/g, ' ').endsWith('/science/function-grapher/?eq=y = sin(x) / x'), 'equation-atlas: Open carries the typed equation to the grapher');
  await page.fill('.ea .ea-box', 'x^2 - 5x + 6 = 0'); await page.waitForTimeout(500);
  check((await page.locator('.ea .ea-alt a').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).some((h) => h.includes('function-grapher') && h.includes('eq=y')), 'equation-atlas: the Also link to the grapher carries y = x^2 - 5x + 6');
};
