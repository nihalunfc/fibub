// #T1262 Baby name shortlist
export const path = '/everyday/baby-name-shortlist/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-name-shortlist/`); await page.waitForTimeout(300);
  const rank = async () => (await page.locator('.bns-rank li').allInnerTexts()).map((s) => s.split(':')[0]);
  check(JSON.stringify(await rank()) === JSON.stringify(['Aria Smith', 'Noah Smith', 'Maya Smith']), 'baby-name-shortlist: ranking Aria, Noah, Maya (9, 9, 8)');
  const info0 = await page.locator('.bns-card .bns-info').first().innerText();
  check(info0.includes('initials A. S.') && info0.includes('about 3 syllables'), 'baby-name-shortlist: Aria Smith initials A. S., 3 syllables');
  await page.locator('.bns-card').nth(2).locator('[data-f="a"]').selectOption('5');
  check((await rank())[0] === 'Maya Smith', 'baby-name-shortlist: Maya 5+5=10 moves to the top');
  await page.fill('.bns [data-k="mid"]', 'Rose');
  check((await page.locator('.bns-card .bns-info').first().innerText()).includes('Aria Rose Smith') && (await page.locator('.bns-card .bns-info').first().innerText()).includes('A. R. S.'), 'baby-name-shortlist: middle name in full name and initials');
  await page.fill('.bns [data-k="sur"]', 'Annan'); await page.locator('.bns-card').nth(0).locator('[data-f="name"]').fill('Ellen'); await page.fill('.bns [data-k="sur"]', 'Nelson');
  check((await page.locator('.bns-card .bns-info').first().innerText()).includes('run together'), 'baby-name-shortlist: Ellen Nelson flagged as running together');
  await page.click('.bns-add'); check((await page.locator('.bns-card').count()) === 4 && (await page.locator('.bns-rank li').count()) === 3, 'baby-name-shortlist: new unrated name is not in the ranking');
  check((await page.evaluate(() => localStorage.getItem('fibub-baby-names-v1'))) === null, 'baby-name-shortlist: nothing stored unless ticked');
  await page.check('.bns [data-k="keep"]'); page.once('dialog', (d) => d.accept()); await page.click('.bns-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-baby-names-v1'))) === null && (await page.locator('.bns-card').count()) === 0 && (await page.textContent('.bns-msg')).includes('Add a name') && !(await page.textContent('.bns')).includes('NaN'), 'baby-name-shortlist: clear empties everything');
};
