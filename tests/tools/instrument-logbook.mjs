// #T1562 Instrument logbook
export const path = '/science/instrument-logbook/';
export default async ({ page, check, BASE, readFileSync }) => {
  const R = '.il ';
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  await page.evaluate(async () => { for (const d of (await indexedDB.databases?.()) ?? []) indexedDB.deleteDatabase(d.name); });
  const facts = async (s) => page.$$eval(`${R}${s} > div`, (ds) => Object.fromEntries(ds.map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent])));
  check(!(await page.isChecked(R + '.il-keep')) && (await page.textContent(R + '.ax-card:last-child')).includes('never sent anywhere'), 'instrument-logbook: keep box starts unticked with a privacy sentence');
  await page.click(R + '.il-ex'); await page.waitForTimeout(200);
  let f = await facts('.il-facts');
  check(f.Instruments === '3' && f.Overdue === '1' && f['Due soon'] === '1' && f['Log entries'] === '6', `instrument-logbook: example has 1 overdue, 1 due soon (${JSON.stringify(f)})`);
  const first = await page.textContent(R + '.il-card');
  check(first.includes('Ultracentrifuge') && first.includes('days overdue') && first.includes('Rotor warm') && first.includes('cert CAL-0001'), 'instrument-logbook: overdue maintenance, certificate and last issue shown');
  const s = await facts('.il-sfacts');
  check(s.Uses === '6' && s.Hours === '17.5' && s.Samples === '59' && s.Users === '3', `instrument-logbook: usage totals 6 uses, 17.5 h, 59 samples (${JSON.stringify(s)})`);
  const users = await page.$$eval(R + '.il-utab tbody tr', (rs) => rs.map((r) => [...r.cells].slice(0, 4).map((c) => c.textContent).join('|')));
  check(users[0] === 'Ana|3|6|34' && users.length === 3, `instrument-logbook: per-user table (${users.join(' ; ')})`);
  check((await page.locator(R + '.il-chart rect').count()) === 12, 'instrument-logbook: chart has 12 month bars');
  // maintenance done today resets the schedule
  await page.selectOption(R + '.il-einst', 'ex-ultra'); await page.selectOption(R + '.il-ekind', 'maint');
  await page.fill(R + '.il-e[data-k=user]', 'Dana');
  await page.click(R + '.il-esave'); await page.waitForTimeout(150);
  f = await facts('.il-facts');
  check(f.Overdue === '0' && (await page.textContent(R + '.il-card')).includes('Maintenance: Due in 180 days'), `instrument-logbook: maintenance entry resets the due date (${JSON.stringify(f)})`);
  // validation
  await page.selectOption(R + '.il-ekind', 'use'); await page.fill(R + '.il-e[data-k=user]', ''); await page.click(R + '.il-esave');
  check((await page.textContent(R + '.il-eerr')).includes('name'), 'instrument-logbook: blank name gives a message');
  await page.fill(R + '.il-e[data-k=user]', 'Dana'); await page.fill(R + '.il-e[data-k=hours]', '-3'); await page.click(R + '.il-esave');
  check((await page.textContent(R + '.il-eerr')).includes('0 to 744') && !(await page.textContent('.il')).includes('NaN'), 'instrument-logbook: negative hours refused, no NaN');
  await page.fill(R + '.il-e[data-k=hours]', '3'); await page.fill(R + '.il-e[data-k=samples]', '5'); await page.click(R + '.il-esave'); await page.waitForTimeout(150);
  const s2 = await facts('.il-sfacts');
  check(s2.Hours === '20.5' && s2.Uses === '7' && s2.Users === '4', `instrument-logbook: new use adds 3 h (${JSON.stringify(s2)})`);
  // add instrument by hand with no schedule
  await page.click(R + '.il-add'); await page.fill(R + '.il-i[data-k=name]', 'Plate reader'); await page.click(R + '.il-isave'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.il-list')).includes('Plate reader') && (await page.textContent(R + '.il-list')).includes('No schedule'), 'instrument-logbook: instrument without schedule says No schedule');
  // CSV and backup / merge
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click(R + '.il-csv')]);
  const csv = readFileSync(await d1.path(), 'utf8');
  check(csv.split(/\r?\n/)[0] === 'Date,Instrument,Type,User,Hours,Samples,Notes,Issues' && csv.trim().split('\n').length === 9 && csv.includes('Maintenance'), 'instrument-logbook: log CSV has 8 entries');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click(R + '.il-backup')]);
  const bak = readFileSync(await d2.path(), 'utf8');
  check(JSON.parse(bak).fibub === 'instrument-logbook' && JSON.parse(bak).entries.length === 8, 'instrument-logbook: JSON backup holds 8 entries');
  await page.locator(R + '.il-del').first().scrollIntoViewIfNeeded(); await page.locator(R + '.il-del').first().click();
  check((await facts('.il-facts'))['Log entries'] === '7', 'instrument-logbook: delete an entry');
  const ch = page.waitForEvent('filechooser'); await page.click(R + '.il-merge'); (await ch).setFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(bak) }); await page.waitForTimeout(300);
  check((await facts('.il-facts'))['Log entries'] === '8' && (await page.textContent(R + '.il-status')).includes('Merged'), 'instrument-logbook: merging a backup restores the entry without doubling');
  await page.setInputFiles(R + '.il-bfile', { name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"x":1}') }); await page.waitForTimeout(200);
  // PDF
  const dp = page.waitForEvent('download'); await page.locator(R + '.dl [data-f=pdf]').scrollIntoViewIfNeeded(); await page.click(R + '.dl [data-f=pdf]'); const pd = await dp;
  check(pd.suggestedFilename().endsWith('.pdf'), 'instrument-logbook: PDF summary downloads');
  // storage
  await page.locator(R + '.il-keep').scrollIntoViewIfNeeded(); await page.check(R + '.il-keep'); await page.waitForTimeout(700);
  await page.reload(); await page.waitForTimeout(900);
  check((await page.isChecked(R + '.il-keep')) && (await facts('.il-facts'))['Log entries'] === '8' && (await facts('.il-facts')).Instruments === '4', 'instrument-logbook: opt-in save restores after reload');
  await page.locator(R + '.il-clear').scrollIntoViewIfNeeded(); await page.click(R + '.il-clear'); await page.click(R + '.il-clear'); await page.waitForTimeout(500);
  check((await facts('.il-facts')).Instruments === '0' && !(await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).includes('fibub-instrument-logbook'), 'instrument-logbook: Clear removes everything');
};
