// #T1352 Raincloud plot
export const path = '/science/raincloud-plot/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/raincloud-plot/`); await page.waitForTimeout(800);
  const txt = async (s) => (await page.innerText(`.rp ${s}`)).replace(/\s+/g, ' ').trim();
  // Worked example (checked with node and SciPy): control mean 11.84, SD 1.433, KDE bandwidth 0.8718 (scipy gaussian_kde)
  const sum = await txt('.rp-sum');
  check(sum.includes('Control 12 11.84 1.433 11.95') && sum.includes('0.8718'), 'raincloud-plot: control n 12, mean 11.84, SD 1.433, bandwidth 0.8718 as SciPy');
  const cmp = await txt('.rp-cmp');
  check(cmp.includes('Drug A minus Control 3.378 2.243 to 4.468 2.35') && cmp.includes('Drug B minus Control 6.058 4.898 to 7.215'), 'raincloud-plot: mean differences with seeded bootstrap 95% CI (seed 12345, 5000)');
  check((await txt('.rp-say')).includes('Drug A minus Control: the mean differs by 3.378 (95% CI 2.243 to 4.468)'), 'raincloud-plot: plain sentence for the first comparison');
  // Same seed, same answer after a change and back
  await page.fill('.rp-seed', '7'); await page.waitForTimeout(500);
  const other = await txt('.rp-cmp');
  await page.fill('.rp-seed', '12345'); await page.waitForTimeout(500);
  check(other !== cmp && (await txt('.rp-cmp')) === cmp, 'raincloud-plot: another seed changes the interval, the same seed gives it back exactly');
  // Median
  await page.selectOption('.rp-stat', 'median'); await page.waitForTimeout(500);
  check((await txt('.rp-cmp')).includes('Drug A minus Control 3.250 1.700 to 4.900'), 'raincloud-plot: median difference 3.25 (1.7 to 4.9)');
  await page.selectOption('.rp-stat', 'mean');
  // Plot kinds draw something
  const ink = async () => page.evaluate(() => { const c = document.querySelector('.rp-fig'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200) n++; return n; });
  const inks = [];
  for (const k of ['estimation', 'raincloud', 'violin']) { await page.selectOption('.rp-style', k); await page.waitForTimeout(400); inks.push(await ink()); }
  check(inks.every((n) => n > 800), `raincloud-plot: estimation, raincloud and violin all draw (${inks.join(', ')} dark pixels)`);
  // Edge cases: empty, one group on an estimation plot, long format
  await page.selectOption('.rp-style', 'estimation');
  await page.fill('.rp-data', ''); await page.waitForTimeout(400);
  check((await txt('.rp-err')).includes('Paste at least one column') && !(await page.textContent('.rp')).includes('NaN'), 'raincloud-plot: empty box gives a friendly message');
  await page.fill('.rp-data', 'Only\n1\n2\n3\n4'); await page.waitForTimeout(400);
  check((await txt('.rp-err')).includes('estimation plot compares groups'), 'raincloud-plot: one group on an estimation plot explains why');
  await page.fill('.rp-data', 'grp\tval\nA\t1\nA\t2\nA\t3\nB\t4\nB\t5\nB\t9'); await page.waitForTimeout(500);
  check((await txt('.rp-cmp')).includes('B minus A 4') && (await txt('.rp-note')).includes('list'), 'raincloud-plot: two-column list (name, value) is read as groups, B minus A = 4');
  await page.fill('.rp-data', 'x\ty\n5\t5\n5\t5\n5\t5'); await page.waitForTimeout(500);
  check(!(await page.textContent('.rp')).includes('NaN') && (await txt('.rp-out')).length > 0, 'raincloud-plot: identical values (zero spread) still draw, no NaN');
  // Downloads
  await page.fill('.rp-data', 'a\tb\n1\t3\n2\t4\n3\t6\n2.5\t5');
  await page.waitForTimeout(500);
  const get = async (f) => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(`.rp .dl [data-f="${f}"]`)]); return readFileSync(await d.path()); };
  const svg = (await get('svg')).toString();
  check(svg.startsWith('<?xml') && svg.includes('width="85mm"') && svg.includes('<circle'), 'raincloud-plot: SVG at 85 mm with the raw points');
  const pdf = await get('pdf');
  check(pdf.slice(0, 5).toString() === '%PDF-', 'raincloud-plot: PDF download');
  const png = await get('600');
  const dv = new DataView(png.buffer, png.byteOffset);
  check(png.slice(1, 4).toString() === 'PNG' && png.includes(Buffer.from('pHYs')) && dv.getUint32(16) === Math.round((85 / 25.4) * 600), 'raincloud-plot: 600 dpi PNG, 2008 px wide, with its dpi recorded');
};
