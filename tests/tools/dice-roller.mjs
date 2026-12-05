// #T1256 Dice roller
export const path = '/everyday/dice-roller/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dice-roller/`); await page.waitForTimeout(400);
  const faces = async () => (await page.locator('.dr .dr-faces li').allTextContents());
  const total = async () => Number(await page.textContent('.dr .dr-total'));
  let f = (await faces()).map(Number);
  check(f.length === 2 && f.every((n) => n >= 1 && n <= 6) && (await total()) === f[0] + f[1], 'dice-roller: default 2d6 total is the sum of two faces 1 to 6');
  await page.fill('.dr [data-k="note"]', '2d6+3'); await page.click('.dr .dr-go');
  f = (await faces()).map(Number);
  check(f.length === 3 && f[2] === 3 && (await total()) === f[0] + f[1] + 3 && (await total()) >= 5 && (await total()) <= 15, 'dice-roller: 2d6+3 is 5 to 15 and adds the 3');
  await page.fill('.dr [data-k="note"]', '1d20-1d4+2'); await page.click('.dr .dr-go');
  f = (await faces()).map(Number);
  check(f.length === 3 && (await total()) === f[0] + f[1] + f[2], 'dice-roller: 1d20-1d4+2 subtracts the d4');
  // Many rolls of 1d100 stay in range
  await page.click('.dr [data-s="100"]'); await page.fill('.dr [data-k="n"]', '10');
  let ok = true;
  for (let i = 0; i < 20; i++) { await page.click('.dr .dr-go'); const g = (await faces()).map(Number); if (g.length !== 10 || g.some((x) => x < 1 || x > 100)) ok = false; }
  check(ok && (await page.inputValue('.dr [data-k="note"]')) === '10d100', 'dice-roller: 10d100 faces always 1 to 100; buttons fill the notation');
  await page.fill('.dr [data-k="note"]', '11d6'); await page.click('.dr .dr-go');
  check((await page.textContent('.dr .dr-err')).includes('1 to 10 dice') && !(await page.textContent('.dr')).includes('NaN'), 'dice-roller: 11d6 gives a message');
  await page.fill('.dr [data-k="note"]', 'hello'); await page.click('.dr .dr-go');
  check((await page.textContent('.dr .dr-err')).includes('could not read'), 'dice-roller: nonsense notation gives a message');
  check((await page.locator('.dr .dr-list li').count()) >= 22, 'dice-roller: history keeps the rolls');
  await page.click('.dr .dr-clear');
  check((await page.locator('.dr .dr-list li').count()) === 0, 'dice-roller: clear history empties it');
  await page.click('.dr [data-m="coin"]'); await page.fill('.dr [data-k="coins"]', '10'); await page.click('.dr .dr-go');
  const c = await faces();
  check(c.length === 10 && c.every((x) => x === 'H' || x === 'T') && /^\d+ heads, \d+ tails$/.test(await page.textContent('.dr .dr-total')), 'dice-roller: 10 coins give heads/tails count');
};
