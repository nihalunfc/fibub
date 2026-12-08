// #T1561 Petty cash log
export const path = '/money/petty-cash-log/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/petty-cash-log/`); await page.waitForTimeout(300);
  const bal = async () => (await page.textContent('.pcl .pcl-bal')).trim();
  const add = async (kind, amt, desc, rec) => { await page.selectOption('.pcl .pcl-kind', kind); await page.fill('.pcl .pcl-amt', amt); await page.fill('.pcl .pcl-desc', desc); await page.fill('.pcl .pcl-rec', rec); await page.click('.pcl .pcl-add'); };
  check((await bal()) === 'Balance in the book: 200.00', 'petty-cash-log: starts at the 200.00 float');
  await add('out', '12.50', 'Stamps', 'R1'); await add('out', '45', 'Courier', 'R2'); await add('in', '50', 'Refill', ''); await add('out', '8.25', 'Tea', 'R4');
  check((await bal()) === 'Balance in the book: 184.25', 'petty-cash-log: 200 - 12.50 - 45 + 50 - 8.25 = 184.25');
  check((await page.textContent('.pcl .pcl-meaning')).includes('top up 15.75'), 'petty-cash-log: refill to float is 15.75');
  await page.fill('.pcl .pcl-count', '180');
  check((await page.textContent('.pcl .pcl-rc')).includes('short by 4.25'), 'petty-cash-log: count 180 is short by 4.25');
  await page.fill('.pcl .pcl-count', '184.25');
  check((await page.textContent('.pcl .pcl-rc')).includes('matches'), 'petty-cash-log: exact count matches');
  await page.fill('.pcl .pcl-amt', '0'); await page.click('.pcl .pcl-add');
  check((await page.textContent('.pcl .pcl-say')).includes('above 0') && (await page.locator('.pcl .pcl-tbl tbody tr').count()) === 4, 'petty-cash-log: zero amount rejected');
  await add('out', '500', 'Big', '');
  check((await bal()) === 'Balance in the book: -315.75' && (await page.textContent('.pcl .pcl-meaning')).includes('spent more'), 'petty-cash-log: negative balance warns');
  check(!(await page.textContent('.pcl')).includes('NaN'), 'petty-cash-log: no NaN');
  // Opt-in keep: nothing stored until ticked
  check((await page.evaluate(() => localStorage.getItem('fibub-petty-cash-v1'))) === null && !(await page.isChecked('.pcl .pcl-keep')), 'petty-cash-log: keep box unticked, nothing stored');
  await page.check('.pcl .pcl-keep');
  check((await page.evaluate(() => localStorage.getItem('fibub-petty-cash-v1'))) !== null, 'petty-cash-log: ticking keeps the log');
  await page.click('.pcl .pcl-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-petty-cash-v1'))) === null, 'petty-cash-log: Clear removes it');
};
