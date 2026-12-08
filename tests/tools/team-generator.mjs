// #T1539 Team generator
export const path = '/everyday/team-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/team-generator/`); await page.waitForTimeout(300);
  const teams = async () => page.locator('.tg .tg-team').evaluateAll((els) => els.map((e) => [...e.querySelectorAll('li')].map((l) => l.textContent.replace(/ \(\d\)$/, ''))));
  const sizes = async () => (await teams()).map((t) => t.length).join(',');
  const all = async () => (await teams()).flat().sort().join(',');
  check((await sizes()) === '4,4' && (await all()) === 'Ann,Ben,Cy,Dee,Eve,Fay,Gus,Hal', 'team-generator: 8 names make 2 teams of 4, nobody missing or doubled');
  let ok = true;
  for (let i = 0; i < 15; i++) {
    await page.click('.tg .tg-go');
    const tot = (await page.locator('.tg .tg-team small').allTextContents()).map((s) => +/skill total (\d+)/.exec(s)[1]);
    if (tot[0] !== 13 || tot[1] !== 13) ok = false;
  }
  check(ok, 'team-generator: balanced split gives skill totals of 13 and 13 on every shuffle');
  await page.fill('.tg .tg-ap', 'Ann + Fay');
  let apart = true;
  for (let i = 0; i < 15; i++) { await page.click('.tg .tg-go'); const t = await teams(); if (t.some((x) => x.includes('Ann') && x.includes('Fay'))) apart = false; }
  check(apart, 'team-generator: Ann and Fay never share a team in 15 shuffles');
  await page.selectOption('.tg [data-k="mode"]', 'size'); await page.fill('.tg [data-k="n"]', '3');
  check((await sizes()).split(',').sort().join(',') === '2,3,3', 'team-generator: 8 people in teams of 3 gives 3,3,2');
  await page.fill('.tg [data-k="n"]', '3'); await page.selectOption('.tg [data-k="mode"]', 'teams'); await page.fill('.tg [data-k="n"]', '9');
  check((await page.textContent('.tg .tg-say')).includes('at most 8 teams') && (await page.locator('.tg .tg-team').count()) === 0, 'team-generator: 9 teams for 8 names gives a message');
  await page.fill('.tg [data-k="n"]', '2'); await page.fill('.tg .tg-in', '');
  const t = await page.textContent('.tg');
  check(t.includes('Add at least 2 names') && !t.includes('NaN'), 'team-generator: blank list gives a message, no NaN');
};
