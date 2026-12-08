// #T1538 League table
export const path = '/everyday/league-table/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/league-table/`); await page.waitForTimeout(300);
  const names = async () => (await page.locator('.lt .lt-out tbody tr td:nth-child(2)').allTextContents()).join(',');
  const cell = async (r, c) => (await page.textContent(`.lt .lt-out tbody tr:nth-child(${r}) td:nth-child(${c})`)).trim();
  check((await names()) === 'Arrows,Comets,Bears,Dragons' && (await cell(1, 9)) === '+4' && (await cell(4, 9)) === '-5', 'league-table: example sorted by goal difference (Arrows +4 first, Dragons -5 last)');
  await page.selectOption('.lt [data-k="order"]', 'h2h-gd-gf');
  check((await names()) === 'Comets,Bears,Arrows,Dragons', 'league-table: head-to-head first puts Comets, Bears, Arrows');
  await page.fill('.lt [data-k="win"]', '2');
  check((await cell(1, 10)) === '2' && (await page.textContent('.lt .lt-say')).includes('Comets lead with 2 points after 3 matches'), 'league-table: 2 points for a win changes totals to 2');
  await page.fill('.lt .lt-in', 'Reds 2-1 Blues\nblues 1:1 Greens\nGreens 0-3 Reds\nnonsense');
  await page.fill('.lt [data-k="win"]', '3');
  check((await names()) === 'Reds,Blues,Greens' && (await cell(1, 10)) === '6' && (await cell(2, 10)) === '1' && (await cell(2, 3)) === '2', 'league-table: names matched in any case, Reds 6 pts, Blues 1 pt, played 2');
  check((await page.textContent('.lt .lt-bad')).includes('Skipped 1 line'), 'league-table: unreadable line is reported');
  await page.fill('.lt .lt-in', '');
  const t = await page.textContent('.lt');
  check(t.includes('Type or paste some results') && !t.includes('NaN') && (await page.locator('.lt .lt-out tbody tr').count()) === 0, 'league-table: blank input gives a message and no rows');
};
