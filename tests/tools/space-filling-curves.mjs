// #T2053 Space-filling curves
export const path = '/science/space-filling-curves/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/space-filling-curves/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.sfc-ex', String(i)); await page.waitForTimeout(500); };
  const dark = () => page.evaluate(() => { const d = document.querySelector('.sfc-cv').getContext('2d').getImageData(0, 0, 720, 720).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && (d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200)) k++; return k; });
  // default: Hilbert order 4 = 256 points, 255 steps, no jumps
  check((await txt('.sfc-fp')) === '256' && (await txt('.sfc-fs')) === '255' && (await txt('.sfc-fj')) === '0', `space-filling-curves: Hilbert order 4 has 256 points and no jumps (${await txt('.sfc-fp')}, ${await txt('.sfc-fj')})`);
  check((await txt('.sfc-fl')).startsWith('15.94'), `space-filling-curves: path length 15.94 widths (${await txt('.sfc-fl')})`);
  check((await dark()) > 2000, 'space-filling-curves: the curve is painted');
  // position -> cell, worked example: position 100 is cell (4, 14); cell (5, 10) is position 119
  await page.fill('.sfc-d', '100'); await page.waitForTimeout(100);
  check((await page.inputValue('.sfc-x')) === '4' && (await page.inputValue('.sfc-y')) === '14', 'space-filling-curves: position 100 is cell (4, 14)');
  await page.fill('.sfc-x', '5'); await page.fill('.sfc-y', '10'); await page.waitForTimeout(100);
  check((await page.inputValue('.sfc-d')) === '119', `space-filling-curves: cell (5, 10) is position 119 (${await page.inputValue('.sfc-d')})`);
  await page.fill('.sfc-d', '9999'); await page.waitForTimeout(100);
  check(!(await page.locator('.sfc-err').isHidden()) && !(await txt('.sfc')).includes('NaN'), 'space-filling-curves: out-of-range position gives a friendly message');
  // examples: every one shows points, no NaN
  const names = await page.locator('.sfc-ex option').allTextContents();
  check(names.length >= 10 && names.filter((n) => n.startsWith('Broken')).length >= 3, `space-filling-curves: ${names.length} examples, broken ones included`);
  for (let i = 1; i < names.length; i++) { await ex(i); const t = await txt('.sfc'); if (/NaN|undefined|Infinity/.test(t)) { check(false, `space-filling-curves: example "${names[i]}" shows NaN`); } }
  // Peano
  await ex(1); check((await txt('.sfc-fp')) === '729' && (await txt('.sfc-fj')) === '0', `space-filling-curves: Peano order 3 has 729 points (${await txt('.sfc-fp')})`);
  // Moore closes
  await ex(2); check((await txt('.sfc-fp')) === '256' && (await txt('.sfc-fs')) === '256', 'space-filling-curves: Moore loop has as many steps as points');
  // Sierpinski and Gosper
  await ex(3); check((await txt('.sfc-fp')) === '512', `space-filling-curves: Sierpinski order 8 has 512 points (${await txt('.sfc-fp')})`);
  await ex(4); check((await txt('.sfc-fp')) === '344', `space-filling-curves: Gosper order 3 has 344 points (${await txt('.sfc-fp')})`);
  // broken: Z-order jumps
  await ex(8); check(parseInt(await txt('.sfc-fj')) > 20 && (await txt('.sfc-why')).includes('jumps'), `space-filling-curves: Z-order shows jumps (${await txt('.sfc-fj')})`);
  // broken: Netto, centre visited three times
  await ex(10); check((await txt('.sfc-netout')).includes('3 separate places'), `space-filling-curves: centre is passed three times (${(await txt('.sfc-netout')).slice(0, 80)})`);
  // locality tables
  check((await txt('.sfc-loc')).includes('k = 16') && (await txt('.sfc-runs')).includes('wide'), 'space-filling-curves: locality tables are filled');
  await page.fill('.sfc-box', '2'); await page.fill('.sfc-boxh', '32'); await page.dispatchEvent('.sfc-boxh', 'change'); await page.waitForTimeout(500);
  const r1 = (await page.locator('.sfc-runs tr').nth(1).innerText()).replace(/\s+/g, ' '), r2 = (await page.locator('.sfc-runs tr').nth(2).innerText()).replace(/\s+/g, ' ');
  check(r1.endsWith('32') && r2.endsWith(' 2') || (r1.includes(' 32') && r2.includes(' 2')), `space-filling-curves: row-by-row needs 32 runs for a tall box and 2 for a wide one (${r1} | ${r2})`);
  // tap reads a cell
  await ex(0); await page.locator('.sfc-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.sfc-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.5, b.y + b.height * 0.5); await page.waitForTimeout(200);
  check((await txt('.sfc-tap')).includes('is position'), `space-filling-curves: tap reads a cell (${(await txt('.sfc-tap')).slice(0, 60)})`);
  // order slider
  await page.fill('.sfc-ord', '6'); await page.dispatchEvent('.sfc-ord', 'input'); await page.waitForTimeout(300);
  check((await txt('.sfc-fp')) === '4,096', `space-filling-curves: order 6 has 4,096 points (${await txt('.sfc-fp')})`);
  // unfold: strips and roughness
  await page.selectOption('.sfc-pic', 'checker'); await page.waitForTimeout(300);
  check((await page.locator('.sfc-strips canvas').count()) === 3 && (await txt('.sfc-rough')).includes('Hilbert'), 'space-filling-curves: three strips for the picture');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sfc-png')]); check(dl.suggestedFilename().endsWith('.png'), 'space-filling-curves: PNG downloads');
  // play
  await page.click('.sfc-play'); await page.waitForTimeout(600); const mid = parseInt(await page.inputValue('.sfc-prog'));
  check(mid > 0 && mid < 1000, `space-filling-curves: animation is part-way (${mid} of 1000)`); await page.click('.sfc-full');
};
