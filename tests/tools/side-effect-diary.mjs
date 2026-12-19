// #T2235 Treatment side-effect diary
export const path = '/documents/side-effect-diary/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.sed ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  check(await page.isHidden(R + '.sed-out'), 'diary: empty at first, nothing stored');
  await page.fill(R + '.sed-date', '2027-01-06'); await page.fill(R + '.sed-temp', '37.1'); await page.selectOption(R + 'select[data-s="Nausea"]', '2'); await page.selectOption(R + 'select[data-s="Tiredness"]', '1'); await page.click(R + '.sed-add'); await page.waitForTimeout(200);
  check((await txt('.sed-msg')).startsWith('Saved') && await page.isHidden(R + '.sed-flags'), 'diary: a normal day saves with no warning');
  await page.fill(R + '.sed-date', '2027-01-12'); await page.fill(R + '.sed-temp', '100.8'); await page.selectOption(R + 'select[data-s="Nausea"]', '3'); await page.click(R + '.sed-add'); await page.waitForTimeout(200);
  check(await page.isVisible(R + '.sed-flags') && (await txt('.sed-flags')).includes('100.4 °F') && (await txt('.sed-flags')).includes('Nausea'), 'diary: fever and severe nausea warnings');
  check((await page.locator(R + '.sed-tab tbody tr').count()) === 2 && (await page.locator(R + '.sed-tab td.hi').count()) === 2, 'diary: two days, high values marked');
  check(await page.evaluate(() => !localStorage.getItem('fibub-side-effects-v1')), 'diary: nothing stored unless asked');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.sed-csv')]); const f = OUT + 'diary.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows.length === 3 && rows[0].startsWith('date,temperature,Tiredness'), 'diary: CSV'); }
  await page.fill(R + '.sed-temp', '45'); await page.click(R + '.sed-add'); await page.waitForTimeout(200);
  check((await txt('.sed-msg')).includes('looks wrong'), 'diary: impossible temperature');
  await page.locator(R + '.sed-tab tbody tr button').first().click(); await page.waitForTimeout(200);
  check((await page.locator(R + '.sed-tab tbody tr').count()) === 1, 'diary: delete a day');
};
