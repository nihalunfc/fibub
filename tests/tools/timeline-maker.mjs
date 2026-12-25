// #T1488 Timeline maker
export const path = '/documents/timeline-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/timeline-maker/`); await page.waitForTimeout(400);
  await page.selectOption('.tlm-dir', 'h'); await page.waitForTimeout(150);
  let t = (await page.innerText('.tlm-view')).replace(/\s+/g, ' ');
  check(t.includes('Moon landing') && t.includes('Penicillin discovered'), 'timeline-maker: example events appear');
  check(await page.locator('.tlm-view svg circle').count() === 5, 'timeline-maker: one dot per event');
  await page.locator('.tlm-body tr').first().locator('[data-f="d"]').fill('44 BC'); await page.waitForTimeout(150);
  t = await page.innerText('.tlm-view');
  check(t.includes('44 BC'), 'timeline-maker: BC year is accepted');
  await page.locator('.tlm-body tr').first().locator('[data-f="d"]').fill('nonsense'); await page.waitForTimeout(150);
  check((await page.innerText('.tlm-err')).includes('Row 1'), 'timeline-maker: bad date is reported');
  await page.click('.tlm-add'); await page.waitForTimeout(100);
  check(await page.locator('.tlm-body tr').count() === 6, 'timeline-maker: add a row');
  await page.selectOption('.tlm-dir', 'v'); await page.waitForTimeout(150);
  check(await page.locator('.tlm-view svg').count() === 1, 'timeline-maker: vertical layout draws');
};
