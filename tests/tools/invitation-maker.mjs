// #T1489 Invitation maker
export const path = '/documents/invitation-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/invitation-maker/`); await page.waitForTimeout(400);
  check(await page.inputValue('.inv [data-k="title"]') === 'Sam is turning 10', 'invitation-maker: birthday template fills the title');
  const d0 = await page.evaluate(() => { const c = document.querySelector('.inv-cv'); return [c.width, c.height]; });
  check(d0[0] === 1500 && d0[1] === 2100, 'invitation-maker: 5x7 canvas is 1500x2100, got ' + d0);
  await page.selectOption('.inv-size', 'story'); await page.waitForTimeout(150);
  const d1 = await page.evaluate(() => { const c = document.querySelector('.inv-cv'); return [c.width, c.height]; });
  check(d1[0] === 1080 && d1[1] === 1920, 'invitation-maker: story size is 1080x1920');
  await page.selectOption('.inv-tpl', 'wedding'); await page.waitForTimeout(150);
  check(await page.inputValue('.inv [data-k="title"]') === 'Asha and Daniel', 'invitation-maker: wedding template changes the words');
  const before = await page.evaluate(() => document.querySelector('.inv-cv').toDataURL().length);
  await page.selectOption('.inv-des', 'night'); await page.waitForTimeout(150);
  const after = await page.evaluate(() => document.querySelector('.inv-cv').toDataURL().length);
  check(before !== after, 'invitation-maker: changing the design changes the picture');
};
