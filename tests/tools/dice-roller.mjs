// #T1256 Dice roller
export const path = '/everyday/dice-roller/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Bartoš et al. (2025), JASA 120: 2118-2127 (blog: coin-flips-land-same-side-50-8-percent-350757-flips-fair-coin-check).
  // below() is a line-for-line copy of the one in src/tools/dice-roller/Tool.astro; keep them in step.
  {
    const below = (n) => {
      const buf = new Uint32Array(1);
      const limit = 4294967296 - (4294967296 % n);
      do crypto.getRandomValues(buf); while (buf[0] >= limit);
      return buf[0] % n;
    };
    const near = (a, b, t) => Math.abs(a - b) <= t;
    const N = 200000; let heads = 0, same = 0;
    for (let i = 0; i < N; i++) { const start = below(2) === 0, land = below(2) === 0; if (land) heads++; if (start === land) same++; }
    check(near(heads / N, 0.5, 0.005) && near(same / N, 0.5, 0.005), 'dice-roller: 200,000 coin flips give heads and same-side within 0.5 points of half');
    const z = (k, n) => (k - n / 2) / Math.sqrt(n / 4);
    check(near(z(178079, 350757), 9.12, 0.005) && near((178079 - 171517) / (350757 - 338985), 0.5574, 0.00005), 'dice-roller: paper 178,079 of 350,757 is 9.12 SE above half; the 4 removed flippers 6,562 of 11,772 = 55.7 %');
  }
  if (!page) return;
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
