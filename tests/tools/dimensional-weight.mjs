// #T1428 Dimensional weight
export const path = '/money/dimensional-weight/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/dimensional-weight/`); await page.waitForTimeout(300);
  check((await page.textContent('.dw .dw-total')).includes('Chargeable total: 12 kg'), 'dimensional-weight: 50x40x30 at 5000 is 12 kg');
  await page.fill('.dw .dw-body tr:first-child [data-f=weight]', '20'); await page.waitForTimeout(100);
  check((await page.textContent('.dw .dw-total')).includes('20 kg'), 'dimensional-weight: heavier real weight is charged');
  await page.fill('.dw .dw-div', '6000'); await page.waitForTimeout(100);
  await page.fill('.dw .dw-body tr:first-child [data-f=weight]', '1'); await page.waitForTimeout(100);
  check((await page.textContent('.dw .dw-total')).includes('Chargeable total: 10 kg'), 'dimensional-weight: divisor 6000 gives 10 kg');
  await page.click('.dw .dw-add'); await page.fill('.dw .dw-body tr:nth-child(2) [data-f=l]', '10'); await page.fill('.dw .dw-body tr:nth-child(2) [data-f=w]', '10'); await page.fill('.dw .dw-body tr:nth-child(2) [data-f=h]', '10'); await page.fill('.dw .dw-body tr:nth-child(2) [data-f=weight]', '3'); await page.waitForTimeout(100);
  check((await page.textContent('.dw .dw-total')).includes('Chargeable total: 13 kg'), 'dimensional-weight: second box adds 3 kg');
};
