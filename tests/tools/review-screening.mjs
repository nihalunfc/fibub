// #T1648 Review screening
export const path = '/science/review-screening/';
export default async ({ page, check, BASE, readFileSync }) => {
  const R = '.rs ';
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  await page.evaluate(async () => { for (const d of (await indexedDB.databases?.()) ?? []) indexedDB.deleteDatabase(d.name); });
  const facts = async (sel) => page.$$eval(`${R}${sel} > div`, (ds) => Object.fromEntries(ds.map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent])));
  // nothing stored before ticking
  check(!(await page.isChecked(R + '.rs-keep')) && (await page.textContent(R + '.ax-help')).includes('never sent anywhere'), 'review-screening: keep box starts unticked with a plain privacy sentence');
  check(((await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).filter((n) => n.includes('review'))).length === 0, 'review-screening: nothing stored before the box is ticked');
  await page.click(R + '.rs-ex'); await page.waitForTimeout(300);
  let f = await facts('.rs-facts');
  check(f['Records identified'] === '8' && f['Duplicates removed'] === '1' && f['Records screened'] === '7', `review-screening: example 8 records, 1 duplicate, 7 to screen (${JSON.stringify(f)})`);
  check((await page.locator(R + '.rs-abs mark.inc').count()) > 0 && (await page.textContent(R + '.rs-pos')).startsWith('Record 1 of 7'), 'review-screening: first record shown with include words highlighted');
  // screen with the keyboard: A = inc, exc, inc, exc, maybe, exc, inc
  await page.selectOption(R + '.rs-reason', 'Wrong population');
  const seq = ['i', 'e', 'i', 'e', 'm', 'e', 'i'];
  for (const k of seq) { await page.locator(R + '.rs-rec').click(); await page.keyboard.press(k); }
  f = await facts('.rs-facts');
  check(f['Included'] === '3' && f['Maybe'] === '1' && f['Excluded'] === '3' && f['Not decided'] === '0', `review-screening: keyboard decisions counted (${JSON.stringify(f)})`);
  check((await page.textContent(R + '.rs-exlist')).includes('Wrong population: 3'), 'review-screening: exclusion reasons tallied');
  const href = await page.getAttribute(R + '.rs-prisma', 'href');
  check(href === '/science/prisma-flow-diagram/?identified=8&duplicates=1&excluded=3', `review-screening: PRISMA link carries the counts (${href})`);
  // second reviewer: B = inc, exc, inc, exc, exc, exc, maybe
  const keys = await page.evaluate(() => null);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + '.rs-mydec')]);
  const mine = JSON.parse(readFileSync(await dl.path(), 'utf8'));
  const ks = Object.keys(mine.decisions);
  check(mine.fibub === 'review-screening-decisions' && ks.length === 7, 'review-screening: my decisions file has 7 decisions');
  const B = ['include', 'exclude', 'include', 'exclude', 'exclude', 'exclude', 'maybe'];
  const order = ks; // insertion order is screening order
  const other = { fibub: 'review-screening-decisions', version: 1, reviewer: 'Reviewer B', decisions: Object.fromEntries(order.map((k, i) => [k, { d: B[i] }])) };
  await page.setInputFiles(R + '.rs-ofile', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(other)) }); await page.waitForTimeout(300);
  const kp = await facts('.rs-kap');
  check(kp['Decided by both'] === '7' && kp['They agree'].startsWith('5 (71.4%') && kp["Cohen's kappa"] === '0.53' && kp['Strength'] === 'Moderate', `review-screening: kappa 0.53, 5 of 7 agree (${JSON.stringify(kp)})`);
  check((await page.locator(R + '.rs-conflist li').count()) === 2, 'review-screening: two conflicts listed');
  f = await facts('.rs-facts');
  check(f['Conflicts'] === '2' && f['Included'] === '2', `review-screening: conflicts leave the counts (${JSON.stringify(f)})`);
  await page.locator(R + '.rs-conflist li').first().locator('button[data-d=include]').click();
  await page.locator(R + '.rs-conflist li').last().locator('button[data-d=include]').click(); await page.waitForTimeout(100);
  f = await facts('.rs-facts');
  check(f['Conflicts'] === '0' && f['Included'] === '4' && f['Excluded'] === '3', `review-screening: settled conflicts counted (${JSON.stringify(f)})`);
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click(R + '.rs-csv')]);
  const csv = readFileSync(await d2.path(), 'utf8');
  check(csv.split('\n')[0].startsWith('Key,Title') && csv.includes('duplicate') && csv.includes('Reviewer') === false && csv.trim().split('\n').length === 9, 'review-screening: decisions CSV has 8 rows and marks the duplicate');
  const [d3] = await Promise.all([page.waitForEvent('download'), page.click(R + '.rs-ris')]);
  const ris = readFileSync(await d3.path(), 'utf8');
  check((ris.match(/^TY  - JOUR/gm) ?? []).length === 4 && ris.includes('DO  - 10.5555/ex.001'), 'review-screening: RIS holds the 4 included records');
  // PubMed text, and a bad file
  await page.setInputFiles(R + '.rs-file', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('hello there') }); await page.waitForTimeout(200);
  check((await page.textContent(R + '.rs-ierr')).includes('x.txt'), 'review-screening: unreadable file gives a friendly message');
  await page.setInputFiles(R + '.rs-file', { name: 'p.nbib', mimeType: 'text/plain', buffer: Buffer.from('PMID- 1\nTI  - Yoga for back pain\n      in adults\nAB  - Short.\nDP  - 2019 Jan\nLID - 10.9/y [doi]\n\nPMID- 2\nTI  - Yoga for back pain in adults.\nDP  - 2019\n') }); await page.waitForTimeout(300);
  check((await page.textContent(R + '.rs-imsg')).includes('PubMed') && (await facts('.rs-facts'))['Records identified'] === '10', 'review-screening: PubMed text read, its duplicate marked');
  // storage opt-in
  await page.check(R + '.rs-keep'); await page.waitForTimeout(700);
  check((await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).includes('fibub-review-screening'), 'review-screening: ticking the box saves in IndexedDB');
  await page.reload(); await page.waitForTimeout(900);
  check((await page.isChecked(R + '.rs-keep')) && (await facts('.rs-facts'))['Records identified'] === '10', 'review-screening: review is back after reload');
  await page.click(R + '.rs-clear'); await page.click(R + '.rs-clear'); await page.waitForTimeout(500);
  check(!(await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).includes('fibub-review-screening') && (await facts('.rs-facts'))['Records identified'] === '0', 'review-screening: Clear removes the saved review');
  // PRISMA tool reads the numbers
  await page.goto(`${BASE}/science/prisma-flow-diagram/?identified=8&duplicates=1&excluded=3`); await page.waitForTimeout(600);
  check((await page.textContent('.pr .pr-calc')).replace(/\s+/g, '').includes('Recordsscreened7'), 'review-screening: PRISMA tool filled from the link (7 screened)');
};
