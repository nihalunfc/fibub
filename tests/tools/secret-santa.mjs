// #T1454 Secret Santa
export const path = '/everyday/secret-santa/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/secret-santa/`); await page.waitForTimeout(300);
  await page.click('.st .st-go');
  check(await page.isVisible('.st .st-out'), 'secret-santa: draw shows the result panel');
  await page.click('.st [data-t="links"]');
  check((await page.locator('.st .st-links li').count()) === 5, 'secret-santa: five private links');
  await page.click('.st [data-t="org"]');
  const rows = await page.locator('.st .st-tbl tbody tr').allInnerTexts();
  check(rows.length === 5 && rows.every((r) => { const [a, b] = r.split('\t'); return a.trim() !== b.trim(); }), 'secret-santa: nobody gets themselves');
  await page.click('.st [data-t="pass"]'); await page.click('.st .st-show');
  check(await page.isVisible('.st .st-pass-res'), 'secret-santa: pass-around reveals a name');
  await page.fill('.st .st-names', 'Asha\nBen'); await page.fill('.st .st-ex', 'x');
  await page.fill('.st .st-ex', ''); await page.click('.st .st-go');
  check((await page.innerText('.st .st-err')).includes('at least 3'), 'secret-santa: needs 3 names');
};
