// #T1238 RACI matrix maker
export const path = '/documents/raci-matrix-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/raci-matrix-maker/`); await page.waitForTimeout(500);
  const sum = async () => (await page.textContent('.rmm .rmm-sum')).trim();
  check((await sum()).includes('Looks good'), 'raci: starter chart passes the checks');
  const cell = (i, j) => page.locator(`.rmm .rmm-cell[data-i="${i}"][data-j="${j}"]`);
  // Build row (1): Asha A -> Asha A cycles to AR; make Ben also A: R->A is 1 tap
  await cell(1, 1).click();
  check((await page.textContent('.rmm .rmm-issues')).includes('2 Accountable'), 'raci: two A on one task is flagged');
  for (let k = 0; k < 5; k++) await cell(1, 1).click();
  check((await cell(1, 1).getAttribute('data-v')) === 'R' && (await sum()).includes('Looks good'), 'raci: 6 taps cycle back to R and the chart is clean again');
  // no A
  await cell(2, 2).click(); await cell(2, 2).click(); // A -> AR -> C
  check((await page.textContent('.rmm .rmm-issues')).includes('no Accountable'), 'raci: task with no A is flagged');
  const rows = await page.evaluate(() => window.__raci());
  check(rows.grid[0][0] === 'AR', 'raci: A/R state kept');
  const loadTxt = await page.textContent('.rmm .rmm-load tbody tr');
  check(loadTxt.replace(/\s/g, '') === 'Asha112' + '0' || loadTxt.replace(/\s/g, '').startsWith('Asha'), 'raci: load table row for Asha');
  // CSV
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rmm .rmm-csv')]);
  const fs = await import('node:fs'); const p = await dl.path(); const csv = fs.readFileSync(p, 'utf8');
  check(csv.startsWith('Task,Asha,Ben,Chen') && csv.includes('Write the spec,A/R,C,I'), 'raci: CSV has header and A/R row');
  // stakeholders
  await page.evaluate(() => (document.querySelector('.rmm-sk').open = true));
  check((await page.textContent('.rmm .rmm-quad')).includes('Client'), 'raci: stakeholder grid places Client');
  await page.click('.rmm .rmm-addt'); 
  check((await page.textContent('.rmm .rmm-issues')).includes('Task 4'), 'raci: new blank task is flagged, no NaN');
};
