// #T1355 Reference library
export const path = '/science/reference-library/';
export default async ({ page, check, BASE, readFileSync, writeFileSync, OUT }) => {
  await page.goto(`${BASE}/science/reference-library/`); await page.waitForTimeout(800);
  const T = async (s) => (await page.innerText(`.rl ${s}`)).replace(/\s+/g, ' ').trim();
  check((await T('.rl-count')) === 'empty' && !(await page.isChecked('.rl-keep')), 'reference-library: starts empty with the keep box unticked');
  // Import the sample BibTeX from the paste box, then the same again: duplicates
  await page.click('.rl-more summary'); await page.click('.rl-pasteadd'); await page.waitForTimeout(300);
  check((await T('.rl-count')) === '2 references' && (await T('.rl-list')).includes('Tidal heating in small moons') && (await T('.rl-list')).includes('Okafor and Lindqvist'), 'reference-library: pasted BibTeX gives 2 references');
  await page.click('.rl-pasteadd'); await page.waitForTimeout(300);
  check((await T('.rl-count')) === '4 references', 'reference-library: importing the same text again adds 4 (keys made unique)');
  await page.click('.rl-dups'); await page.waitForTimeout(300);
  check((await T('.rl-dupsay')).startsWith('2 groups found'), 'reference-library: duplicate finder reports 2 groups (same DOI, same title)');
  const merges = await page.$$('.rl-dupl button'); await merges[0].click(); await page.waitForTimeout(200); await (await page.$('.rl-dupl button')).click(); await page.waitForTimeout(200);
  check((await T('.rl-count')) === '2 references', 'reference-library: merging both groups leaves 2');
  // Search, tag, collection, star, read
  await page.fill('.rl-q', 'fluid'); await page.waitForTimeout(200);
  check((await page.locator('.rl-item').count()) === 1 && (await T('.rl-list')).includes('Doe'), 'reference-library: search "fluid" finds the book');
  await page.fill('.rl-q', 'year:2020'); await page.waitForTimeout(200);
  check((await page.locator('.rl-item').count()) === 1 && (await T('.rl-list')).includes('Tidal'), 'reference-library: year:2020 finds the article');
  await page.fill('.rl-q', 'zzzz'); await page.waitForTimeout(200);
  check((await T('.rl-list')).includes('Nothing matches'), 'reference-library: no match gives a message');
  await page.fill('.rl-q', '');
  await page.click('.rl-selall'); await page.fill('.rl-coll', 'Thesis'); await page.click('.rl-addcoll'); await page.fill('.rl-tag', 'moons'); await page.click('.rl-addtag'); await page.waitForTimeout(200);
  await page.selectOption('.rl-fcoll', 'Thesis'); await page.selectOption('.rl-ftag', 'moons'); await page.waitForTimeout(200);
  check((await page.locator('.rl-item').count()) === 2, 'reference-library: collection and tag filters list the 2 tagged references');
  await page.selectOption('.rl-fcoll', ''); await page.selectOption('.rl-ftag', '');
  await page.locator('.rl-item [data-act="star"]').first().click(); await page.selectOption('.rl-fstat', 'starred'); await page.waitForTimeout(200);
  check((await page.locator('.rl-item').count()) === 1, 'reference-library: starring then filtering "Starred" shows 1');
  await page.selectOption('.rl-fstat', 'unread'); await page.waitForTimeout(200);
  check((await page.locator('.rl-item').count()) === 2, 'reference-library: both are unread');
  await page.selectOption('.rl-fstat', 'all');
  // Exports
  await page.selectOption('.rl-scope', 'all');
  await page.selectOption('.rl-fmt', 'list'); await page.selectOption('.rl-style', 'vancouver'); await page.waitForTimeout(200);
  const out = await page.inputValue('.rl-out');
  check(out.includes('Okafor N, Lindqvist S. Tidal heating in small moons. Journal of Example Planetary Science. 2020;12(3):123-30. doi:10.5555/example.0001') && out.includes('Doe J. Fluid Mechanics for Everyone. London: Example Press; 2015.'), 'reference-library: Vancouver list, end page shortened to 123-30');
  await page.selectOption('.rl-style', 'apa'); await page.waitForTimeout(200);
  check((await page.inputValue('.rl-out')).includes('Okafor, N., & Lindqvist, S. (2020). Tidal heating in small moons.'), 'reference-library: APA 7 list');
  await page.selectOption('.rl-style', 'ieee'); await page.waitForTimeout(200);
  check((await page.inputValue('.rl-out')).includes('[1] N. Okafor and S. Lindqvist, "Tidal heating in small moons,"') || (await page.inputValue('.rl-out')).includes('[2] N. Okafor'), 'reference-library: IEEE numbered list');
  await page.selectOption('.rl-fmt', 'ris'); await page.waitForTimeout(200);
  const ris = await page.inputValue('.rl-out');
  check(ris.includes('TY  - JOUR') && ris.includes('AU  - Okafor, Ngozi') && ris.includes('KW  - moons') && ris.includes('SP  - 123') && ris.includes('EP  - 130'), 'reference-library: RIS has type, author, keyword (tag) and pages');
  await page.selectOption('.rl-fmt', 'csl'); await page.waitForTimeout(200);
  const csl = JSON.parse(await page.inputValue('.rl-out'));
  check(csl.length === 2 && csl.some((c) => c.type === 'article-journal' && c.page === '123-130' && c.DOI === '10.5555/example.0001'), 'reference-library: CSL-JSON is valid with article-journal, page and DOI');
  await page.selectOption('.rl-fmt', 'bib'); await page.waitForTimeout(200);
  const bib = await page.inputValue('.rl-out');
  check(bib.includes('@article{tidal2020') && bib.includes('keywords = {moons}'), 'reference-library: BibTeX keeps the key and writes tags as keywords');
  // Edit by hand, add one
  await page.click('.rl-add'); await page.fill('.rl-f[data-k="title"]', 'A hand-made note'); await page.fill('.rl-f[data-k="@authors"]', 'Rahman, Aisha'); await page.fill('.rl-f[data-k="year"]', '2024'); await page.click('.rl-save'); await page.waitForTimeout(200);
  check((await T('.rl-count')) === '3 references' && (await T('.rl-list')).includes('Rahman'), 'reference-library: adding a reference by hand');
  // Backup, clear, restore
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rl-backup')]);
  const backup = readFileSync(await dl.path());
  await page.click('.rl-clear'); await page.click('.rl-clear'); await page.waitForTimeout(300);
  check((await T('.rl-count')) === 'empty', 'reference-library: Clear (pressed twice) empties the library');
  const f = `${OUT}rl-backup.json`; writeFileSync(f, backup);
  await page.setInputFiles('.rl-file', f); await page.waitForTimeout(500);
  const back = await T('.rl-list');
  check((await T('.rl-count')) === '3 references' && back.includes('#moons') && back.includes('Thesis'), 'reference-library: restoring the backup brings back 3 references with their tags and collection');
  // RIS import
  writeFileSync(`${OUT}rl.ris`, 'TY  - JOUR\nAU  - Lee, Wei\nAU  - Park, Min-jun\nTI  - Ice cores\nJO  - Nature\nPY  - 2019\nVL  - 5\nSP  - 10\nEP  - 19\nDO  - 10.1/ice\nKW  - ice\nER  - \n');
  await page.setInputFiles('.rl-file', `${OUT}rl.ris`); await page.waitForTimeout(500);
  check((await T('.rl-count')) === '4 references' && (await T('.rl-list')).includes('Ice cores') && (await T('.rl-list')).includes('Lee and Park'), 'reference-library: RIS file imports');
  // Bad file
  writeFileSync(`${OUT}rl-bad.txt`, 'hello there'); await page.setInputFiles('.rl-file', `${OUT}rl-bad.txt`); await page.waitForTimeout(400);
  check((await T('.rl-err')).includes('not BibTeX, RIS or CSL-JSON') && !(await page.textContent('.rl')).includes('NaN'), 'reference-library: a non-reference file gives a friendly message');
  // Keep in this browser: opt-in persistence
  await page.check('.rl-keep'); await page.waitForTimeout(800);
  await page.reload(); await page.waitForTimeout(1200);
  check((await page.isChecked('.rl-keep')) && (await T('.rl-count')) === '4 references', 'reference-library: ticking "Keep" saves the library and it is back after a reload');
  await page.click('.rl-clear'); await page.click('.rl-clear'); await page.waitForTimeout(500);
  await page.reload(); await page.waitForTimeout(1000);
  check(!(await page.isChecked('.rl-keep')) && (await T('.rl-count')) === 'empty', 'reference-library: Clear removes it from the browser too');
};
