// #T1257 Habit tracker
export const path = '/everyday/habit-tracker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/habit-tracker/`); await page.waitForTimeout(400);
  const stored = () => page.evaluate(() => localStorage.getItem('fibub-habits-v1'));
  check((await page.locator('.hb .hb-grid tbody tr').count()) === 2 && (await page.textContent('.hb .hb-grid tbody tr .hb-st')).includes('best 3'), 'habit-tracker: two example habits, first one has a 3-day streak');
  await page.click('.hb .hb-clear');
  check((await page.locator('.hb .hb-grid tbody tr').count()) === 0 && (await page.locator('.hb .hb-empty').isVisible()), 'habit-tracker: clear removes habits and says none yet');
  await page.click('.hb .hb-add button'); 
  check((await page.textContent('.hb .hb-err')).includes('Type a name'), 'habit-tracker: blank name gives a message');
  await page.fill('.hb [data-k="name"]', 'Run'); await page.click('.hb .hb-add button');
  const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  await page.click(`.hb [data-d="${today}"]`);
  check((await page.textContent('.hb .hb-grid tbody .hb-st')).includes('1 day now'), 'habit-tracker: ticking today gives a 1-day streak');
  const day = Number(today.slice(8));
  if (day >= 2) {
    const y = new Date(); y.setDate(y.getDate() - 1); const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    await page.click(`.hb [data-d="${ys}"]`);
    check((await page.textContent('.hb .hb-grid tbody .hb-st')).includes('2 days now'), 'habit-tracker: yesterday and today make a 2-day streak');
  }
  check((await stored()) === null, 'habit-tracker: nothing stored until the box is ticked');
  await page.check('.hb [data-k="keep"]');
  check(!!(await stored()) && (await stored()).includes('Run'), 'habit-tracker: ticking Keep on this device stores the data');
  await page.reload(); await page.waitForTimeout(400);
  check((await page.locator('.hb .hb-grid tbody tr').count()) === 1 && await page.isChecked('.hb [data-k="keep"]'), 'habit-tracker: kept data is back after reload');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.hb .hb-export')]);
  check(dl.suggestedFilename() === 'habits.json', 'habit-tracker: export JSON downloads');
  await page.click('.hb .hb-clear');
  check((await stored()) === null && !(await page.isChecked('.hb [data-k="keep"]')), 'habit-tracker: Clear everything wipes the stored copy');
  // A shared file with HTML hidden in a habit's id must come in as plain data (2027-01-01).
  const evil = 'x"><b class="hb-evil">hi</b>';
  await page.setInputFiles('.hb .hb-import input', { name: 'habits.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ habits: [{ id: evil, name: 'Walk' }, { id: 'b', name: 'Read' }], ticks: { [evil]: [today] } })) });
  await page.waitForTimeout(200);
  check((await page.locator('.hb .hb-grid tbody tr').count()) === 2 && (await page.textContent('.hb .hb-grid tbody .hb-st')).includes('1 day now') && (await page.locator('.hb-evil').count()) === 0, 'habit-tracker: an imported file keeps its ticks and cannot add HTML');
  await page.click('.hb .hb-next');
  check((await page.textContent('.hb .hb-month')).length > 5, 'habit-tracker: next month shows another month');
};
