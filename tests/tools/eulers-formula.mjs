// #T1811 Euler's formula
export const path = '/science/eulers-formula/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/eulers-formula/`); await page.waitForTimeout(2000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const painted = (sel) => page.evaluate((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 40) set.add((d[i] >> 5) | ((d[i + 1] >> 5) << 3) | ((d[i + 2] >> 5) << 6)); return set.size; }, sel);
  // default theta = 1.0472 (pi/3)
  check((await txt('.ef-read')).includes('0.5') && (await txt('.ef-read')).includes('0.8660'), `eulers-formula: e^{i pi/3} = 0.5 + 0.866i (${await txt('.ef-read')})`);
  await page.fill('.ef-th', '3.14159265358979'); await page.waitForTimeout(300);
  check((await txt('.ef-read2')).includes('e^(iπ) + 1 = 0') && (await txt('.ef-read')).includes('−1'), `eulers-formula: theta = pi shows e^{i pi} + 1 = 0 (${(await txt('.ef-read2')).slice(0, 80)})`);
  await page.click('[data-q="1/2"]'); await page.waitForTimeout(300);
  check((await txt('.ef-read2')).startsWith('θ = π/2: e^(iθ) = i'), `eulers-formula: pi/2 button gives i (${(await txt('.ef-read2')).slice(0, 60)})`);
  await page.click('[data-q="2"]'); await page.waitForTimeout(300);
  check((await txt('.ef-read2')).includes('e^(2πi) = 1'), 'eulers-formula: 2 pi gives 1');
  check((await painted('.ef-circ')) > 5 && (await painted('.ef-hel')) > 5, 'eulers-formula: circle and helix are drawn');
  await page.check('.ef-cs'); await page.waitForTimeout(200);
  check((await painted('.ef-circ')) > 5, 'eulers-formula: cos and sin from exponentials overlay draws');
  await page.fill('.ef-th', 'abc'); await page.waitForTimeout(200);
  check(await page.locator('.ef-err').isVisible(), 'eulers-formula: bad angle gives a message');
  await page.fill('.ef-th', '5000'); await page.waitForTimeout(200);
  check(await page.locator('.ef-err').isVisible(), 'eulers-formula: huge angle gives a message');
  await page.fill('.ef-th', '2'); await page.waitForTimeout(200);
  // limit: theta = 2, n = 8
  { const t = await txt('.ef-bread'); check(t.includes('n = 8') && t.includes('gap'), `eulers-formula: limit readout (${t.slice(0, 120)})`); }
  await page.fill('.ef-n', '60'); await page.dispatchEvent('.ef-n', 'input'); await page.waitForTimeout(200);
  { const t = await txt('.ef-bread'); const m = t.match(/gap ([0-9.e-]+) \(about θ²\/2n = ([0-9.e-]+)\)/); check(m && Math.abs(Number(m[1]) / Number(m[2]) - 1) < 0.1, `eulers-formula: limit gap follows theta^2/2n (${m ? m[1] + ' vs ' + m[2] : t.slice(0, 160)})`); }
  await page.selectOption('.ef-mode', 'series'); await page.fill('.ef-n', '14'); await page.dispatchEvent('.ef-n', 'input'); await page.waitForTimeout(300);
  { const t = await txt('.ef-bread'); check(t.includes('first 15 terms') && t.includes('10⁻'), `eulers-formula: series with 15 terms is accurate (${t.slice(0, 160)})`); }
  check((await painted('.ef-bu')) > 5, 'eulers-formula: build canvas drawn');
  // roots of unity
  { const t = await txt('.ef-rread'); check(t.includes('z^5 = 1') && t.includes('72'), `eulers-formula: 5th roots 72 degrees apart (${t.slice(0, 100)})`); }
  await page.fill('.ef-rn', '12'); await page.dispatchEvent('.ef-rn', 'input'); await page.waitForTimeout(200);
  check((await txt('.ef-rread')).includes('30°') && (await txt('.ef-rread')).includes('product is −1'), 'eulers-formula: 12th roots 30 degrees, product -1');
  // multiply: alpha 0.8, beta 1.1
  check((await txt('.ef-mread')).includes('α + β = 1.9'), `eulers-formula: angles add (${(await txt('.ef-mread')).slice(-160, -60)})`);
  // spiral default a = -0.25, b = 3
  { const t = await txt('.ef-sread'); check(t.includes('2.773') && t.includes('2.094') && t.includes('damped'), `eulers-formula: spiral half-life ln2/0.25 = 2.773 and period 2pi/3 = 2.094 (${t.slice(0, 160)})`); }
  // powers: i^i
  await page.locator('.ef-br').scrollIntoViewIfNeeded();
  { const t = await txt('.ef-list'); check(t.includes('k = 0 (principal): 0.20788'), `eulers-formula: i^i = 0.20788 (${t.slice(0, 120)})`); }
  await page.selectOption('.ef-ex', '7'); await page.waitForTimeout(300);
  { const t = await txt('.ef-list'); check(t.includes('0.5 + 0.86603i') && t.includes('0.5 − 0.86603i') || (t.includes('0.5 + 0.866') && t.includes('−1')), `eulers-formula: (-1)^(1/3) lists its three values (${t.slice(0, 200)})`); }
  await page.selectOption('.ef-ex', '6'); await page.waitForTimeout(300);
  { const t = await txt('.ef-list'); check(t.includes('k = 0 (principal): 1') && t.includes('k = 1: −1') && t.includes('k = 1'), `eulers-formula: (e^{2 pi i})^(1/2) branches give 1 and -1 (${t.slice(0, 160)})`); }
  await page.selectOption('.ef-ex', '8'); await page.waitForTimeout(300);
  check((await txt('.ef-list')).includes('Not defined') && !(await txt('.ef')).includes('NaN'), 'eulers-formula: 0^-1 says not defined');
  await page.fill('.ef-z', 'banana'); await page.waitForTimeout(200);
  check(await page.locator('.ef-perr').isVisible(), 'eulers-formula: unreadable base gives a message');
  await page.fill('.ef-z', '1+i'); await page.fill('.ef-w2', '2'); await page.waitForTimeout(300);
  check((await txt('.ef-list')).includes('k = 0 (principal): 2i'), `eulers-formula: (1+i)^2 = 2i (${(await txt('.ef-list')).slice(0, 80)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ef-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'eulers-formula: PNG downloads');
  await page.locator('.ef-circ').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'eulers-formula-375.png' });
  await page.locator('.ef-sc').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'eulers-formula-spiral-375.png' });
};
