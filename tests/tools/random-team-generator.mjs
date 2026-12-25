// #T1593 Random team generator
export const path = '/everyday/random-team-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/random-team-generator/`); await page.waitForTimeout(300);
  const teams = async () => page.$$eval('.rtg .rtg-team', (els) => els.map((e) => e.innerText));
  await page.click('.rtg .rtg-go'); await page.waitForTimeout(100);
  check((await page.innerText('.rtg .rtg-msg')).includes('Type or paste'), 'random-team-generator: empty list asks for names');
  await page.fill('.rtg .rtg-names', 'Asha, 4\nBen, 3\nChen, 2\nDev, 1');
  await page.click('.rtg .rtg-go'); await page.waitForTimeout(100);
  let t = await teams();
  check(t.length === 2 && t.every((x) => x.includes('total 5') && x.includes('2 players')), 'random-team-generator: skills 4,3,2,1 give two teams of total 5');
  check(t[0].includes('Team 1'), 'random-team-generator: numbered team names');
  await page.fill('.rtg .rtg-names', 'A\nB\nC\nD\nE\nF\nG');
  await page.selectOption('.rtg .rtg-mode', 'size'); await page.fill('.rtg .rtg-n', '3');
  await page.click('.rtg .rtg-go'); await page.waitForTimeout(100);
  t = await teams();
  check(t.length === 3 && t.some((x) => x.includes('3 players')), 'random-team-generator: 7 names in teams of 3 gives 3 teams');
  await page.selectOption('.rtg .rtg-mode', 'count'); await page.fill('.rtg .rtg-n', '2'); await page.fill('.rtg .rtg-apart', 'A, B');
  let ok = true;
  for (let i = 0; i < 8; i++) { await page.click('.rtg .rtg-again'); t = await teams(); if (t.some((x) => /\bA\b/.test(x) && /\bB\b/.test(x))) ok = false; }
  check(ok, 'random-team-generator: keep-apart pair is never in the same team');
};
