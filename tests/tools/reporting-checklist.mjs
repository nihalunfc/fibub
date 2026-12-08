// #T1561 Reporting checklist
export const path = '/science/reporting-checklist/';
export default async ({ page, check, BASE, readFileSync }) => {
  const R = '.rc ';
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  await page.evaluate(async () => { for (const d of (await indexedDB.databases?.()) ?? []) indexedDB.deleteDatabase(d.name); });
  const prog = async () => (await page.textContent(R + '.rc-prog')).replace(/\s+/g, '');
  check((await page.locator(R + '.rc-it').count()) === 37 && (await prog()).includes('Reported0of37'), 'reporting-checklist: CONSORT has 37 items, 0 reported');
  check(!(await page.isChecked(R + '.rc-keep')) && (await page.textContent(R + '.rc-secs')).length > 0 && (await page.textContent(R + '.ax-card:last-child')).includes('never sent anywhere'), 'reporting-checklist: keep box starts unticked with a privacy sentence');
  const ticks = async (n) => { for (let i = 0; i < n; i++) { const c = page.locator(R + '.rc-done').nth(i); await c.scrollIntoViewIfNeeded(); await c.check(); } };
  await ticks(10);
  check((await prog()).includes('Reported10of37') && (await prog()).includes('Done27%'), `reporting-checklist: 10 of 37 is 27% (${await prog()})`);
  const na = page.locator(R + '.rc-na').nth(10); await na.scrollIntoViewIfNeeded(); await na.check();
  check((await prog()).includes('Reported10of36') && (await prog()).includes('Notapplicable1'), 'reporting-checklist: N/A takes an item out of the total');
  const loc = page.locator(R + '.rc-loc').first(); await loc.scrollIntoViewIfNeeded(); await loc.fill('p. 1, title');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.rc-csv')]);
  const csv = readFileSync(await d.path(), 'utf8');
  check(csv.includes('1a,') && csv.includes('p. 1, title') && csv.includes('Not applicable') && csv.trim().split('\n').length === 39, 'reporting-checklist: CSV has all 37 items, status and page note');
  await page.selectOption(R + '.rc-g', 'prisma'); await page.waitForTimeout(100);
  check((await page.locator(R + '.rc-it').count()) === 42 && (await prog()).includes('Reported0of42'), 'reporting-checklist: PRISMA 2020 has 42 items, separate progress');
  check((await page.textContent(R + '.rc-src')).includes('CC BY 4.0') && (await page.locator(R + '.rc-src a').getAttribute('href')).includes('prisma-statement.org'), 'reporting-checklist: PRISMA shows its licence and official link');
  await page.selectOption(R + '.rc-g', 'strobe');
  check((await page.textContent(R + '.rc-src')).includes('names no licence'), 'reporting-checklist: STROBE says no licence is named');
  for (const [id, n] of [['arrive', 22], ['stard', 34], ['care', 27]]) { await page.selectOption(R + '.rc-g', id); check((await page.locator(R + '.rc-it').count()) === n, `reporting-checklist: ${id} has ${n} items`); }
  await page.selectOption(R + '.rc-g', 'consort');
  check((await prog()).includes('Reported10of36'), 'reporting-checklist: CONSORT progress kept when switching back');
  await page.fill(R + '.rc-proj', 'My trial');
  const dp = page.waitForEvent('download'); await page.click(R + '.dl [data-f=docx]'); const dd = await dp;
  check(dd.suggestedFilename().startsWith('consort-checklist') && dd.suggestedFilename().endsWith('.docx'), 'reporting-checklist: Word download works');
  // storage
  await page.locator(R + '.rc-keep').scrollIntoViewIfNeeded(); await page.check(R + '.rc-keep'); await page.waitForTimeout(700);
  await page.reload(); await page.waitForTimeout(900);
  check((await page.isChecked(R + '.rc-keep')) && (await prog()).includes('Reported10of36') && (await page.inputValue(R + '.rc-proj')) === 'My trial', 'reporting-checklist: opt-in save restores after reload');
  await page.locator(R + '.rc-clear').scrollIntoViewIfNeeded(); await page.click(R + '.rc-clear'); await page.click(R + '.rc-clear'); await page.waitForTimeout(500);
  check((await prog()).includes('Reported0of37') && !(await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).includes('fibub-reporting-checklist'), 'reporting-checklist: Clear removes everything');
};
