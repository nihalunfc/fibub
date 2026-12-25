// #T1236 Org chart maker
export const path = '/documents/org-chart-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/org-chart-maker/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.occ .${s}`)).trim();
  check((await page.locator('.occ svg g.node').count()) === 6 && (await t('occ-say')).startsWith('6 people, 1 at the top, 3 levels, 3 teams'), 'org-chart-maker: sample draws 6 boxes, 3 levels, 3 teams');
  // The CEO box sits above the middle of the two heads
  const xs = await page.$$eval('.occ svg g.node rect', (r) => r.map((e) => [+e.getAttribute('x'), +e.getAttribute('y')]));
  check(xs[0][1] === 20 && xs[1][1] === 120 && xs[3][1] === 220 && Math.abs(xs[0][0] - (xs[1][0] + xs[2][0]) / 2) < 0.01, 'org-chart-maker: levels 100 px apart, parent centred over its children');
  await page.fill('.occ [data-k="t"]', 'Ana, CEO\n  Bo, CTO\n    Dee, Dev\n  Cy, CFO');
  check((await page.locator('.occ svg g.node').count()) === 4 && (await t('occ-say')).includes('3 levels'), 'org-chart-maker: indented list gives 4 boxes, 3 levels');
  await page.fill('.occ [data-k="t"]', 'Ana, CEO,\nBo, CTO, Nobody\nCy, CFO, Cy');
  check((await t('occ-warn')).includes('Nobody') && (await t('occ-warn')).includes('cannot manage themselves') && (await page.locator('.occ svg g.node').count()) === 3, 'org-chart-maker: unknown manager and self-manager give warnings, still drawn');
  const dl = page.waitForEvent('download');
  await page.click('.occ [data-a="svg"]');
  const d = await dl; const fs = await import('node:fs'); const p = await d.path();
  check(fs.readFileSync(p, 'utf8').startsWith('<svg') && d.suggestedFilename() === 'org-chart.svg', 'org-chart-maker: SVG download is an svg file');
  const dl2 = page.waitForEvent('download');
  await page.click('.occ [data-a="png"]');
  const d2 = await dl2; const b = fs.readFileSync(await d2.path());
  check(b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47, 'org-chart-maker: PNG download is a real PNG');
  await page.fill('.occ [data-k="t"]', '');
  check((await t('occ-say')).includes('at least one person') && !(await page.textContent('.occ')).includes('NaN'), 'org-chart-maker: empty input gives a message');
};
