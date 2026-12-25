// #T1869 Credit note maker
export const path = '/documents/credit-note-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/credit-note-maker/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.cnm ${c}`)).trim();
  await page.fill('.cnm [data-k="seller.name"]', 'Oak Furniture'); await page.fill('.cnm [data-k="buyer.name"]', 'Sam Lee');
  await page.fill('.cnm [data-c="origNumber"]', '1042');
  await page.fill('.cnm [data-f="desc"]', 'Chair'); await page.fill('.cnm [data-f="qty"]', '2'); await page.fill('.cnm [data-f="rate"]', '120');
  await page.selectOption('.cnm [data-k="taxMode"]', 'one'); await page.fill('.cnm [data-k="taxName"]', 'HST'); await page.fill('.cnm [data-k="taxRate"]', '13'); await page.waitForTimeout(100);
  check((await t('.cnm-total')) === '$271.20', 'credit-note-maker: 2 x 120 + 13% HST = 271.20 (' + (await t('.cnm-total')) + ')');
  const doc = await t('.cnm-doc');
  check(/Credit note/i.test(doc) && doc.includes('Against invoice: 1042') && doc.includes('Goods returned'), 'credit-note-maker: shows title, original invoice and reason');
  check(doc.includes('Refund to the original payment method') && doc.includes('Two Hundred'), 'credit-note-maker: refund method and amount in words');
  await page.selectOption('.cnm [data-c="reason"]', 'Wrong price charged'); await page.waitForTimeout(100);
  check((await t('.cnm-doc')).includes('Wrong price charged'), 'credit-note-maker: reason changes');
  await page.fill('.cnm [data-f="rate"]', ''); await page.waitForTimeout(100);
  check(!/NaN/.test(await t('.cnm-doc')) && (await t('.cnm-total')) === '$0.00', 'credit-note-maker: blank price -> $0.00, no NaN');
  const dl = page.waitForEvent('download', { timeout: 8000 });
  await page.click('.cnm .cnm-pdf');
  const f = await dl; check(/credit-note-CN-1001\.pdf$/.test(f.suggestedFilename()), 'credit-note-maker: PDF downloads (' + f.suggestedFilename() + ')');
};
