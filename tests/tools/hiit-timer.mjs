// #T1920 HIIT timer
export const path = '/everyday/hiit-timer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hiit-timer/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.ht ${s}`)).trim();
  check((await t('.ht-total')) === 'Whole session: 4:00 (2:40 of work)' && (await t('.ht-big')) === '0:10', 'hiit-timer: Tabata default is 4:00 in all, 2:40 of work, starts with 0:10 get-ready');
  await page.click('.ht-presets [data-id="long"]');
  check((await t('.ht-total')) === 'Whole session: 19:10 (12:00 of work)', 'hiit-timer: 40/20 x 6 x 3 sets with 60 s breaks is 19:10');
  await page.fill('.ht [data-k="rest"]', '0'); await page.fill('.ht [data-k="sets"]', '1'); await page.fill('.ht [data-k="rounds"]', '10'); await page.fill('.ht [data-k="work"]', '60'); await page.fill('.ht [data-k="prep"]', '0');
  check((await t('.ht-total')) === 'Whole session: 10:00 (10:00 of work)', 'hiit-timer: EMOM style 60 s x 10 with no get-ready is 10:00');
  await page.click('.ht-presets [data-id="tabata"]');
  await page.click('.ht-go'); await page.waitForTimeout(1400);
  const sec = await t('.ht-big');
  check(['0:09', '0:08'].includes(sec) && (await t('.ht-phase')) === 'Get ready', 'hiit-timer: running shows the get-ready countdown (' + sec + ')');
  await page.click('.ht-skip'); await page.waitForTimeout(200);
  check((await t('.ht-phase')) === 'Work' && (await t('.ht-round')) === 'Round 1 of 8' && (await t('.ht-next')).startsWith('Next: Rest, 0:10'), 'hiit-timer: skip goes to Work, round 1 of 8, next is rest 0:10');
  await page.click('.ht-go');
  check((await t('.ht-go')) === 'Resume', 'hiit-timer: pause shows Resume');
  await page.click('.ht-reset');
  check((await t('.ht-phase')) === 'Ready' && (await t('.ht-big')) === '0:10', 'hiit-timer: reset returns to ready');
  await page.fill('.ht [data-k="work"]', '-5'); await page.fill('.ht [data-k="rounds"]', '');
  check(!(await page.textContent('.ht')).includes('NaN') && (await t('.ht-total')).startsWith('Whole session'), 'hiit-timer: negative work and blank rounds give a plan, no NaN');
};
