// #T1955 Aztec diamond
export const path = '/science/aztec-diamond/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/aztec-diamond/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const fact = async (name) => (await page.evaluate((n) => { for (const d of document.querySelectorAll('.az-facts div, .az-bfacts div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, name));
  const dominoes = () => page.evaluate(() => { const T = window.__az.T; let c = 0; for (let j = -T.n; j < T.n; j++) for (let i = -T.n; i < T.n; i++) { const t = T.at(i, j); if (t && T.first(i, j, t)) c++; } return c; });
  // default order 40
  check((await fact('Order')) === '40' && (await fact('Dominoes')) === '1,640' && (await fact('Squares')) === '3,280', `aztec-diamond: order 40 has 1,640 dominoes (${await fact('Dominoes')})`);
  check((await dominoes()) === 1640, 'aztec-diamond: tiling holds 1,640 dominoes');
  { const n = await page.evaluate(() => { const c = document.querySelector('.az-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size; }); check(n >= 5, `aztec-diamond: canvas is painted with the four colours (${n} colours)`); }
  // order 3: 64 tilings
  await page.fill('.az-n', '3'); await page.dispatchEvent('.az-n', 'change'); await page.waitForTimeout(200);
  check((await fact('Possible tilings')) === '64' && (await fact('Dominoes')) === '12', 'aztec-diamond: order 3 has 64 tilings and 12 dominoes');
  await page.fill('.az-n', '10'); await page.dispatchEvent('.az-n', 'change'); await page.waitForTimeout(200);
  check((await fact('Possible tilings')) === '36,028,797,018,963,968', `aztec-diamond: order 10 has 2^55 tilings (${await fact('Possible tilings')})`);
  // new random tiling changes the picture but not the count
  const before = await page.evaluate(() => Array.from(window.__az.T.g).join('')); await page.click('.az-new'); await page.waitForTimeout(200);
  check(before !== await page.evaluate(() => Array.from(window.__az.T.g).join('')) && (await dominoes()) === 110, 'aztec-diamond: New random tiling gives another tiling with 110 dominoes');
  // step through
  await page.fill('.az-n', '5'); await page.dispatchEvent('.az-n', 'change'); await page.click('.az-step'); await page.waitForTimeout(150);
  check((await fact('Order')) === '6' && (await dominoes()) === 42, 'aztec-diamond: Next shuffle goes from order 5 to order 6');
  // order 200 and the share outside the circle
  await page.fill('.az-n', '200'); await page.dispatchEvent('.az-n', 'change'); await page.waitForTimeout(1500);
  const share = parseFloat(await fact('Dominoes outside')); check(share > 19 && share < 24 && (await fact('Dominoes')) === '40,200', `aztec-diamond: order 200: ${share}% of dominoes outside the circle (theory 21.5%)`);
  // out of range
  await page.fill('.az-n', '500'); await page.dispatchEvent('.az-n', 'change'); check(await page.locator('.az-err').isVisible() && !(await txt('.az')).includes('NaN'), 'aztec-diamond: order 500 gives a message');
  await page.fill('.az-n', '40'); await page.dispatchEvent('.az-n', 'change');
  // tap a domino
  await page.locator('.az-cv').scrollIntoViewIfNeeded(); await page.locator('.az-cv').click({ position: { x: 150, y: 150 } }); check((await txt('.az-pick')).includes('domino') || (await txt('.az-pick')).includes('outside'), `aztec-diamond: tap reads a domino (${await txt('.az-pick')})`);
  await page.selectOption('.az-view', 'height'); await page.waitForTimeout(500); check(!(await txt('.az-key')).includes('north'), 'aztec-diamond: height colouring has its own key');
  // boards: 8 x 8
  await page.selectOption('.az-ex', '7'); await page.waitForTimeout(500);
  check((await fact('Domino tilings')) === '12,988,816' && (await fact('Kasteleyn')) === '12,988,816', `aztec-diamond: 8 x 8 board has 12,988,816 tilings (${await fact('Domino tilings')})`);
  await page.selectOption('.az-ex', '8'); await page.waitForTimeout(300); check((await fact('Domino tilings')) === '89', 'aztec-diamond: 2 x 10 board has 89 tilings');
  // broken: mutilated chessboard
  await page.selectOption('.az-ex', '9'); await page.waitForTimeout(300);
  check((await fact('Domino tilings')) === '0' && (await fact('Black')) === '30' && (await fact('White')) === '32', `aztec-diamond: mutilated board has 0 tilings (${await fact('Black')} black, ${await fact('White')} white)`);
  check((await txt('.az-bmsg')).includes('mutilated chessboard'), 'aztec-diamond: the message names the mutilated chessboard');
  await page.selectOption('.az-ex', '10'); await page.waitForTimeout(300); check((await fact('Domino tilings')) === '0' && (await txt('.az-bmsg')).includes('odd'), 'aztec-diamond: 5 x 5 board has 0 tilings (odd)');
  // tapping a square toggles it
  await page.selectOption('.az-ex', '7'); await page.waitForTimeout(300); await page.locator('.az-bv').scrollIntoViewIfNeeded();
  await page.locator('.az-bv').click({ position: { x: 20, y: 20 } }); await page.waitForTimeout(200); check((await fact('Black')) === '31' && (await fact('Domino tilings')) === '0', 'aztec-diamond: tapping a corner square removes it');
  await page.locator('.az-bv').click({ position: { x: 20, y: 20 } }); await page.waitForTimeout(200); check((await fact('Domino tilings')) === '12,988,816', 'aztec-diamond: tapping again puts it back');
  await page.fill('.az-rows', '20'); await page.dispatchEvent('.az-rows', 'change'); check((await page.inputValue('.az-rows')) === '12', 'aztec-diamond: rows are limited to 12');
  await page.fill('.az-rows', '3'); await page.fill('.az-cols', '4'); await page.dispatchEvent('.az-cols', 'change'); await page.waitForTimeout(200); check((await fact('Domino tilings')) === '11', 'aztec-diamond: 3 x 4 board has 11 tilings');
  await page.setViewportSize({ width: 375, height: 800 }); await page.selectOption('.az-ex', '0'); await page.waitForTimeout(600); await page.locator('.az-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'aztec-diamond-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.az-png')]); check(dl.suggestedFilename().endsWith('.png'), 'aztec-diamond: PNG downloads');
};
