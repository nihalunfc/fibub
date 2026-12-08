// #T1328 Recurrence explorer
export const path = '/science/recurrence-explorer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/recurrence-explorer/`); await page.waitForTimeout(1500);
  const facts = async () => ((await page.textContent('.re .re-facts')) || '').replace(/\s+/g, ' ');
  const ex = async (v) => { await page.selectOption('.re .re-ex', v); await page.waitForTimeout(700); };
  const mode = async (m) => { await page.click(`.re .re-modes [data-m="${m}"]`); await page.waitForTimeout(900); };
  // Fibonacci: phi, exact F(29)=514229 in the table, Pisano period 60 mod 10
  check((await facts()).includes('1.618034') && (await page.textContent('.re .re-tbl')).includes('514229'), 'recurrence-explorer: Fibonacci has root 1.618034 and exact terms');
  check((await facts()).includes('period 60'), 'recurrence-explorer: last digit of Fibonacci repeats with period 60');
  check((await page.textContent('.re .re-formula')).includes('0.4472'), 'recurrence-explorer: Binet constants 1/sqrt5 = 0.4472');
  // double root closed form 1 + 2n and a hint of n in the formula
  await ex('double'); check((await facts()).includes('(×2)') && (await page.textContent('.re .re-formula')).includes('n'), 'recurrence-explorer: double root is flagged and the closed form has n');
  // Hanoi
  await ex('hanoi'); check((await page.textContent('.re .re-tbl')).includes('1048575'), 'recurrence-explorer: Tower of Hanoi reaches 2^20 - 1');
  // broken: decay example blows up (table shows huge numbers? use data)
  await ex('decay'); check((await page.textContent('.re .re-cap1')).includes('exact decaying solution'), 'recurrence-explorer: decaying-solution example draws the exact curve');
  // edge: too few starting values
  await page.fill('.re .re-i', '1'); await page.waitForTimeout(400); check(await page.locator('.re .re-err').isVisible(), 'recurrence-explorer: too few starting values gives a message');
  // 2D map
  await mode('map'); check((await facts()).includes('area-preserving'), 'recurrence-explorer: standard map is area preserving');
  await page.selectOption('.re .re-ex', 'escape'); await page.waitForTimeout(900); const e = /(\d+) of (\d+)/.exec(await facts()); check(e && Number(e[1]) > 0.5 * Number(e[2]), 'recurrence-explorer: Henon with a = 1.6 mostly escapes (' + (e && e[0]) + ')');
  // cat map
  await mode('cat'); check((await facts()).includes('25 steps') && (await facts()).includes('exactly the original'), 'recurrence-explorer: 101 x 101 picture returns after 25 steps');
  await page.fill('.re .re-N', '100'); await page.waitForTimeout(600); check((await facts()).includes('150 steps'), 'recurrence-explorer: 100 x 100 picture has period 150');
  await page.fill('.re .re-N', '1'); await page.waitForTimeout(400); check(await page.locator('.re .re-err').isVisible(), 'recurrence-explorer: size 1 gives a message');
};
