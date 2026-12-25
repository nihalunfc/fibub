// #T1239 SWOT and Lean Canvas maker
export const path = '/documents/swot-analysis-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/swot-analysis-maker/`); await page.waitForTimeout(500);
  const sum = async () => (await page.textContent('.swt .swt-sum')).trim();
  check((await sum()).startsWith('Empty'), 'swot: empty board says so');
  const ta = (id) => page.locator(`.swt textarea[data-id="${id}"]`);
  await ta('s').fill('- Loyal customers\n- Low rent'); await ta('w').fill('One oven'); await ta('o').fill('Office catering'); await ta('t').fill('Rising flour prices');
  check((await sum()) === '5 points in 4 of 4 boxes. Every box has something.', 'swot: 5 points in 4 boxes');
  await page.click('.swt [data-mode="lean"]');
  check((await page.locator('.swt textarea').count()) === 9 && (await sum()).startsWith('Empty'), 'swot: lean canvas has 9 boxes and its own text');
  await ta('problem').fill('Slow invoices'); await ta('segments').fill('Freelancers\n\n');
  check((await sum()).startsWith('2 points in 2 of 9 boxes.') && (await sum()).includes('Still empty: Solution'), 'swot: lean 2 points in 2 of 9, blank lines ignored');
  // opt-in storage
  check(await page.evaluate(() => localStorage.getItem('fibub-swot-v1')) === null, 'swot: nothing stored before ticking the box');
  await page.check('.swt .swt-ck'); await ta('problem').fill('Slow invoices!');
  check(await page.evaluate(() => (localStorage.getItem('fibub-swot-v1') || '').includes('Slow invoices!')), 'swot: stored after ticking');
  await page.click('.swt .swt-clear');
  check(await page.evaluate(() => localStorage.getItem('fibub-swot-v1')) === null && (await sum()).startsWith('Empty'), 'swot: Clear removes storage and text');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.swt .dl [data-f="pdf"]')]);
  check((await dl.suggestedFilename()).endsWith('.pdf'), 'swot: PDF downloads');
};
