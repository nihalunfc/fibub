// #T1159 Tournament bracket maker
export const path = '/everyday/tournament-bracket-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/tournament-bracket-maker/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.tbm .tbm-line')).trim();
  check((await line()).startsWith('8 teams, 7 games, 0 played'), 'tournament-bracket-maker: 8 teams = 7 games');
  const first = await page.locator('.tbm .tbm-m').first().innerText();
  check(first.replace(/\s+/g, '|') === 'Lions|Foxes', 'tournament-bracket-maker: seed 1 plays seed 8 first');
  await page.locator('.tbm .tbm-m').first().locator('button').first().click();
  check((await line()).includes(', 1 played') && (await page.locator('.tbm .tbm-m button.w').count()) === 1, 'tournament-bracket-maker: result is recorded');
  await page.fill('.tbm [data-k="names"]', 'A\nB\nC\nD\nE\nF');
  check((await line()).startsWith('6 teams, 5 games') && (await page.locator('.tbm .tbm-col').first().locator('.tbm-m').count()) === 4, 'tournament-bracket-maker: 6 teams, 5 games, 4 cards in round 1 (2 are byes)');
  check((await page.locator('.tbm .tbm-m button:disabled').count()) >= 2, 'tournament-bracket-maker: bye slots cannot be clicked');
  await page.selectOption('.tbm [data-k="fmt"]', 'double');
  check((await line()).includes('6 teams') && (await page.locator('.tbm .tbm-sec h3').allTextContents()).join('|') === 'Winners bracket|Losers bracket|Final', 'tournament-bracket-maker: double elimination has three parts');
  await page.fill('.tbm [data-k="names"]', 'A\nB\nC\nD\nE');
  await page.selectOption('.tbm [data-k="fmt"]', 'rr');
  check((await line()).startsWith('5 teams, 5 rounds, 10 games'), 'tournament-bracket-maker: 5-team round robin = 5 rounds, 10 games');
  await page.selectOption('.tbm .tbm-tbl select >> nth=0', 'a');
  check((await page.locator('.tbm .tbm-tbl').last().locator('tbody tr').first().innerText()).includes('3'), 'tournament-bracket-maker: a win gives 3 points in the standings');
  await page.fill('.tbm [data-k="names"]', 'Solo');
  check((await page.textContent('.tbm .tbm-msg')).includes('at least 2') && !(await page.textContent('.tbm')).includes('NaN'), 'tournament-bracket-maker: one name gives a message');
};
