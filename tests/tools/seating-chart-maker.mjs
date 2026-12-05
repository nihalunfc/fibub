// #T1161 Seating chart maker
export const path = '/documents/seating-chart-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/seating-chart-maker/`); await page.waitForTimeout(400);
  await page.evaluate(() => localStorage.removeItem('fibub-seating-v1'));
  const line = async () => (await page.textContent('.scm .scm-line')).trim();
  check((await line()).startsWith('8 guests, 18 seats, 0 seated, 8 still'), 'seating-chart-maker: 8 guests, 3 x 6 = 18 seats');
  await page.click('.scm .scm-auto');
  check((await line()).startsWith('8 guests, 18 seats, 8 seated.'), 'seating-chart-maker: automatic seating seats all 8');
  const tbl = async (i) => (await page.locator('.scm .scm-t').nth(i).locator('.scm-seat span').allTextContents()).filter((x) => x !== 'empty seat');
  const t0 = await tbl(0), t1 = await tbl(1), t2 = await tbl(2);
  check(['Chloe', 'Dev', 'Grace'].every((n) => [t0, t1, t2].some((t) => t.includes('Chloe') && t.includes(n))), 'seating-chart-maker: the Friends group sits together');
  // keep apart
  await page.fill('.scm [data-k="apart"]', 'Chloe + Dev');
  check((await page.textContent('.scm .scm-warn')).includes('Chloe and Dev are both at table'), 'seating-chart-maker: keep-apart clash is reported');
  await page.click('.scm .scm-clear'); await page.click('.scm .scm-auto');
  const all = [await tbl(0), await tbl(1), await tbl(2)];
  check(!all.some((t) => t.includes('Chloe') && t.includes('Dev')), 'seating-chart-maker: automatic seating keeps Chloe and Dev apart');
  // tap to place: empty, select Hiro chip, tap first seat
  await page.click('.scm .scm-clear');
  await page.locator('.scm .scm-chip', { hasText: 'Hiro' }).click();
  await page.locator('.scm .scm-t').nth(1).locator('.scm-seat').nth(2).click();
  check((await tbl(1)).join() === 'Hiro' && (await line()).includes('1 seated'), 'seating-chart-maker: tap a name then a seat places it');
  await page.fill('.scm [data-k="seats"]', '1');
  check((await line()).includes('You need 5 more seats'), 'seating-chart-maker: 3 seats for 8 guests asks for 5 more');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.scm .scm-pdf')]);
  check(dl.suggestedFilename() === 'seating-chart.pdf', 'seating-chart-maker: PDF downloads');
  await page.fill('.scm [data-k="guests"]', '');
  check((await page.textContent('.scm .scm-msg')).includes('at least one guest') && !(await page.textContent('.scm')).includes('NaN'), 'seating-chart-maker: no guests gives a message');
  check((await page.evaluate(() => localStorage.getItem('fibub-seating-v1'))) === null, 'seating-chart-maker: nothing stored unless ticked');
};
