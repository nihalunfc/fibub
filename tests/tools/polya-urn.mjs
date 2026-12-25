// #T1957 Pólya urn
export const path = '/science/polya-urn/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/polya-urn/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const fact = (sel, name) => page.evaluate(([s, n]) => { for (const d of document.querySelectorAll(s + ' div')) if (d.children[0].textContent.startsWith(n)) return d.children[1].textContent; return ''; }, [sel, name]);
  const ex = async (i) => { await page.selectOption('.pu-ex', String(i)); await page.waitForTimeout(700); };
  // 1 red 1 blue: uniform limit
  let m = parseFloat(await fact('.pu-facts', 'Final fraction')), sd = parseFloat(await fact('.pu-facts', 'Spread'));
  check(Math.abs(m - 0.5) < 0.04 && Math.abs(sd - Math.sqrt(1 / 12)) < 0.03, `polya-urn: Beta(1,1): mean ${m}, sd ${sd} (0.5, 0.289)`);
  check((await fact('.pu-facts', 'Theory')).includes('Beta(1, 1)'), 'polya-urn: theory names Beta(1, 1)');
  { const px = await page.evaluate(() => { const c = document.querySelector('.pu-c2'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > d[i + 2] + 40) k++; return k; }); check(px > 500, `polya-urn: histogram and curve are painted (${px} px)`); }
  await ex(1); m = parseFloat(await fact('.pu-facts', 'Final fraction')); sd = parseFloat(await fact('.pu-facts', 'Spread'));
  check(Math.abs(m - 0.4) < 0.04 && Math.abs(sd - 0.2) < 0.03 && (await fact('.pu-facts', 'Theory')).includes('Beta(2, 3)'), `polya-urn: Beta(2,3): mean ${m}, sd ${sd}`);
  // exchangeability: 2 red 3 blue add 1: three orders all 0.1
  const ord = await page.$$eval('.pu-ex3 td:nth-child(2)', (t) => t.map((x) => x.textContent)); check(ord.length === 3 && ord.every((v) => v === ord[0]) && parseFloat(ord[0]) === 0.0857143, `polya-urn: all three orders have chance 18/210 (${ord})`);
  check((await txt('.pu-exmsg')).includes('same chance'), 'polya-urn: exchangeability message');
  // add 5: lock-in
  await ex(3); sd = parseFloat(await fact('.pu-facts', 'Spread')); check(sd > 0.3, `polya-urn: reinforcing 5 gives a U-shaped spread (sd ${sd})`);
  // broken: other colour
  await ex(7); m = parseFloat(await fact('.pu-facts', 'Final fraction')); sd = parseFloat(await fact('.pu-facts', 'Spread'));
  check(Math.abs(m - 0.5) < 0.02 && sd < 0.03, `polya-urn: other-colour urn tends to 1/2 (mean ${m}, sd ${sd})`);
  const o2 = await page.$$eval('.pu-ex3 td:nth-child(2)', (t) => t.map((x) => x.textContent)); check(new Set(o2).size > 1 && (await txt('.pu-exmsg')).includes('not exchangeable'), 'polya-urn: order matters for the other-colour urn');
  await ex(8); check((await txt('.pu-msg')).includes('never changes') || (await txt('.pu-msg')).includes('stays at its start'), 'polya-urn: adding nothing leaves the fraction alone');
  // validation
  await page.fill('.pu-r', '0'); await page.fill('.pu-b', '0'); await page.dispatchEvent('.pu-b', 'change'); check(await page.locator('.pu-err').isVisible(), 'polya-urn: an empty urn gives a message');
  await page.fill('.pu-r', '1'); await page.fill('.pu-b', '1'); await page.fill('.pu-n', '99999'); await page.dispatchEvent('.pu-n', 'change'); check(await page.locator('.pu-err').isVisible(), 'polya-urn: 99999 draws gives a message');
  await page.fill('.pu-n', '200'); await page.dispatchEvent('.pu-n', 'change'); check(!(await page.locator('.pu-err').isVisible()), 'polya-urn: valid input clears the message');
  // draw by hand
  await page.locator('.pu-draw').scrollIntoViewIfNeeded(); await page.click('.pu-draw10'); check((await txt('.pu-hand')).includes('Ten more'), 'polya-urn: draw 10 balls by hand');
  // restaurant
  await ex(9); const mean = parseFloat(await fact('.pu-cfacts', 'Average')), exact = parseFloat(await fact('.pu-cfacts', 'Exact'));
  check(Math.abs(exact - 6.7928) < 0.001 && Math.abs(mean - exact) < 0.8, `polya-urn: alpha 1, n 500: expected tables ${exact} (H_500 = 6.7928), simulated ${mean}`);
  await ex(12); check((await fact('.pu-cfacts', 'Tables in the first run')) === '1' && (await txt('.pu-cmsg')).includes('one table'), 'polya-urn: alpha 0 gives one table');
  await ex(11); check(parseInt(await fact('.pu-cfacts', 'Largest table')) > 250, 'polya-urn: small alpha gives a huge table');
  await page.fill('.pu-a', '-1'); await page.dispatchEvent('.pu-a', 'change'); check(await page.locator('.pu-cerr').isVisible(), 'polya-urn: negative alpha gives a message');
  await page.fill('.pu-a', '2'); await page.dispatchEvent('.pu-a', 'change');
  await page.setViewportSize({ width: 375, height: 800 }); await page.locator('.pu-c3').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'polya-urn-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pu-cpng')]); check(dl.suggestedFilename().endsWith('.png'), 'polya-urn: PNG downloads');
  await page.click('.pu-m-urn'); await page.waitForTimeout(500); const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.pu-csv')]); check(d2.suggestedFilename().endsWith('.csv'), 'polya-urn: CSV downloads');
  check(!(await txt('.pu')).includes('NaN'), 'polya-urn: no NaN on the page');
};
