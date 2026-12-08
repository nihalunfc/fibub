// #T2245 Moving checklist
export const path = '/everyday/moving-checklist/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/moving-checklist/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.mc .${s}`)).trim();
  check((await t('mc-big')).startsWith('56 days to moving day'), 'moving-checklist: default move is 8 weeks from today');
  await page.fill('.mc [data-k="move"]', '2027-03-01');
  const heads = await page.locator('.mc .mc-phase h4').allTextContents();
  check(heads[0].includes('Mon 4 Jan 2027') && heads[3].includes('Mon 15 Feb 2027') && heads[6].includes('Mon 1 Mar 2027') && heads[7].includes('Mon 8 Mar 2027'), 'moving-checklist: phases dated back from 1 Mar 2027');
  const gap = await page.evaluate(() => { const d = new Date(); const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return Math.round((Date.UTC(2027, 2, 1) - a) / 86400000); });
  check(gap <= 1 || (await t('mc-big')).startsWith(`${gap} days to moving day (Mon 1 Mar 2027)`), `moving-checklist: ${gap} days to go`);
  check((await t('mc-mean')).startsWith('0 of 53 ticked'), 'moving-checklist: renting with movers = 34 tasks + 12 addresses + 7 utilities = 53');
  await page.check('.mc [data-o="kids"]');
  check((await t('mc-mean')).startsWith('0 of 56 ticked') && (await page.textContent('.mc .mc-addr')).includes('School or nursery'), 'moving-checklist: children add 2 tasks and the school address');
  await page.uncheck('.mc [data-o="renting"]');
  const txt = await page.textContent('.mc .mc-list');
  check(txt.includes('closing date') && !txt.includes('notice to your landlord') && txt.includes('rekey the locks'), 'moving-checklist: owners get closing and locks, not landlord notice');
  await page.fill('.mc [data-k="move"]', '');
  check((await t('mc-big')).includes('Pick your moving day') && !(await page.textContent('.mc')).includes('NaN'), 'moving-checklist: no date gives a message');
  await page.fill('.mc [data-k="move"]', '2027-03-01');
  await page.click('.mc .mc-list li >> nth=0 >> input');
  check((await t('mc-mean')).startsWith('1 of '), 'moving-checklist: ticking counts');
  check((await page.evaluate(() => localStorage.getItem('fibub-moving-v1'))) === null, 'moving-checklist: nothing stored until the box is ticked');
  await page.check('.mc [data-k="keep"]');
  await page.reload(); await page.waitForTimeout(400);
  check((await page.inputValue('.mc [data-k="move"]')) === '2027-03-01' && (await t('mc-mean')).startsWith('1 of ') && (await page.isChecked('.mc [data-o="kids"]')), 'moving-checklist: kept date, choices and tick are back after reload');
  await page.click('.mc .mc-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-moving-v1'))) === null && (await t('mc-big')).startsWith('56 days'), 'moving-checklist: Clear removes it');
};
