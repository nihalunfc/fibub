// #T1908 Egyptian fractions
export const path = '/science/egyptian-fractions/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/egyptian-fractions/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  let t = await txt('.ef-out');
  check(t.includes('1/4 + 1/18 + 1/468') && t.includes('add up to exactly 4/13'), `egyptian-fractions: 4/13 = 1/4 + 1/18 + 1/468 (${t.slice(0, 120)})`);
  await page.selectOption('.ef-ex', '4'); await page.waitForTimeout(300); t = await txt('.ef-out');
  check(t.includes('1/6 + 1/17 + 1/102') && t.includes('3 terms'), `egyptian-fractions: 4/17 in 3 terms (${t.slice(0, 120)})`);
  await page.selectOption('.ef-ex', '6'); await page.waitForTimeout(300); t = await txt('.ef-out');
  check(t.includes('6 ways') && t.includes('1/2 + 1/3 + 1/7 + 1/42'), `egyptian-fractions: 1 as 4 unit fractions has 6 ways (${t.slice(0, 120)})`);
  await page.fill('.ef-k', '5'); await page.waitForTimeout(300); check((await txt('.ef-out')).includes('72 ways'), 'egyptian-fractions: 5 terms gives 72 ways');
  await page.selectOption('.ef-ex', '7'); await page.waitForTimeout(300); t = await txt('.ef-out');
  check(t.includes('25 digits') && t.includes('5 terms'), `egyptian-fractions: broken 5/121 greedy shows the 25-digit denominator (${t.slice(0, 160)})`);
  await page.selectOption('.ef-ex', '8'); await page.waitForTimeout(300); t = await txt('.ef-out');
  check(t.includes('537 digits') && t.includes('add up to exactly 31/311'), 'egyptian-fractions: 31/311 greedy has a 537-digit denominator and still adds back exactly');
  await page.selectOption('.ef-ex', '9'); await page.waitForTimeout(500); t = await txt('.ef-out');
  check(/3000 digits/.test(t) && /Nobody knows/.test(t) && !t.includes('NaN'), `egyptian-fractions: odd greedy 3/179 stops with a note (${t.slice(-160)})`);
  // edge cases
  await page.fill('.ef-b', '0'); await page.waitForTimeout(200); check(await page.locator('.ef-err').isVisible(), 'egyptian-fractions: bottom 0 gives a message');
  await page.fill('.ef-a', '7'); await page.fill('.ef-b', '4'); await page.selectOption('.ef-m', 'greedy'); await page.waitForTimeout(200); t = await txt('.ef-out'); check(t.includes('more than 1') && !t.includes('NaN'), 'egyptian-fractions: an improper fraction is explained');
  await page.fill('.ef-a', '2'); await page.fill('.ef-b', '4'); await page.waitForTimeout(200); check((await txt('.ef-out')).includes('= 1/2'), 'egyptian-fractions: 2/4 reduces to 1/2');
  // splits
  await page.click('[data-tab=splits]'); await page.fill('.ef-sn', '6'); await page.waitForTimeout(200); t = await txt('.ef-sout');
  check(t.includes('4 ways') && t.includes('1/6 = 1/12 + 1/12') === false && t.includes('1/6 = 1/7 + 1/42') && t.includes('1/6 = 1/9 + 1/18'), `egyptian-fractions: 1/6 has 4 splits (${t.slice(0, 120)})`);
  // Erdos-Straus
  await page.click('[data-tab=es]'); await page.fill('.ef-en', '5'); await page.waitForTimeout(800); t = await txt('.ef-eout');
  check(t.includes('1/2 + 1/4 + 1/20') && t.includes('1/2 + 1/5 + 1/10'), `egyptian-fractions: 4/5 solutions (${t.slice(0, 140)})`);
  await page.fill('.ef-en', '1'); await page.waitForTimeout(300); check((await txt('.ef-eout')).includes('from 2 to 5000'), 'egyptian-fractions: n = 1 refused with a message');
  await page.fill('.ef-en', '1129'); await page.waitForTimeout(1500); check((await txt('.ef-eout')).includes('solution'), 'egyptian-fractions: n = 1129 (a hard residue class) still has solutions');
  // Rhind
  await page.click('[data-tab=rhind]'); await page.fill('.ef-rn', '13'); await page.waitForTimeout(300); t = await txt('.ef-rout'); check(t.includes('1/7 + 1/91') && t.includes('1/8 + 1/52 + 1/104') && t.includes('differs'), `egyptian-fractions: 2/13 two-term rule and papyrus line (${t.slice(0, 200)})`);
  check(((await txt('.ef-rtab')).match(/✓ exact/g) || []).length === 11, 'egyptian-fractions: all 11 table lines re-add exactly');
  // harmonic
  await page.click('[data-tab=harm]'); await page.fill('.ef-hn', '4'); await page.waitForTimeout(300); t = await txt('.ef-hout'); check(t.includes('25/12') && t.includes('2.083333') && t.includes('1/10650056950806'), `egyptian-fractions: H(4) = 25/12 and Sylvester gap (${t.slice(0, 160)})`);
  // Stern-Brocot
  await page.click('[data-tab=sb]'); await page.fill('.ef-sa', '3'); await page.fill('.ef-sb', '5'); await page.waitForTimeout(300); t = await txt('.ef-bout'); check(t.includes('3/5: LRL'), `egyptian-fractions: 3/5 = LRL (${t.slice(0, 60)})`);
  await page.click('[data-tab=expand]'); await page.selectOption('.ef-ex', '0'); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ef-png')]); check(dl.suggestedFilename().endsWith('.png'), 'egyptian-fractions: PNG downloads');
  { const px = await page.evaluate(() => { const c = document.querySelector('.ef-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add(d[i] >> 4 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4) << 8); return s.size; }); check(px > 4, `egyptian-fractions: bars painted (${px} colours)`); }
  await page.locator('.ef-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/i3/') + 'egyptian-fractions-375.png' });
};
