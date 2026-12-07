// #T1356 Lab notebook
export const path = '/science/lab-notebook/';
export default async ({ page, check, BASE, readFileSync, writeFileSync, OUT }) => {
  await page.goto(`${BASE}/science/lab-notebook/`); await page.waitForTimeout(800);
  const T = async (s) => (await page.innerText(`.ln ${s}`)).replace(/\s+/g, ' ').trim();
  check((await T('.ln-count')) === 'empty' && !(await page.isChecked('.ln-keep')), 'lab-notebook: starts empty with the keep box unticked');
  // Project and first entry
  await page.fill('.ln-newname', 'PCR optimisation'); await page.click('.ln-newproj'); await page.waitForTimeout(200);
  check((await T('.ln-count')) === '1 project, 0 entries', 'lab-notebook: a project is added');
  await page.click('.ln-new'); await page.waitForTimeout(200);
  await page.fill('.ln-title', 'Buffer pH check'); await page.fill('.ln-aim', 'Check the pH of the new buffer.');
  await page.fill('.ln-obs', '| Sample | pH |\n|---|---|\n| A | 7.41 |\n| B | 7.38 |\n\n- looked clear');
  await page.fill('.ln-tags', 'buffer, ph');
  await page.click('.ln-prevd summary');
  check((await page.locator('.ln-prev table td').count()) === 4, 'lab-notebook: preview shows the Markdown table (4 cells)');
  // Sign needs a name
  await page.click('.ln-sign'); 
  check((await T('.ln-sgerr')).includes('Type your name'), 'lab-notebook: signing without a name says what to do');
  await page.fill('.ln-signer', 'A. Rahman'); await page.click('.ln-sign'); await page.click('.ln-sign'); await page.waitForTimeout(500);
  let list = await T('.ln-list');
  check(list.includes('#1 Buffer pH check') && list.includes('Signed by A. Rahman, locked') && !(await page.locator('.ln-list [data-act="edit"]').count()), 'lab-notebook: entry 1 is signed and locked (no Edit button)');
  // Second entry and hash chain
  await page.click('.ln-new'); await page.fill('.ln-title', 'Gel run'); await page.fill('.ln-obs', 'Bands at 500 bp.'); await page.fill('.ln-signer', 'A. Rahman');
  await page.click('.ln-sign'); await page.click('.ln-sign'); await page.waitForTimeout(500);
  await page.click('.ln-check'); await page.waitForTimeout(500);
  check((await T('.ln-checkres')) === 'All 2 signed entries check out.' && /Chain head \(last hash\): [0-9a-f]{64}/.test(await T('.ln-head')), 'lab-notebook: the chain of 2 signed entries checks out and shows the 64-character head hash');
  // Amendment
  await page.locator('.ln-item', { hasText: 'Buffer pH check' }).locator('[data-act="amend"]').click(); await page.waitForTimeout(200);
  check((await page.inputValue('.ln-title')).startsWith('Amendment to #1: Buffer pH check'), 'lab-notebook: an amendment starts as a new entry pointing at #1');
  await page.fill('.ln-obs', 'Sample B was 7.36, not 7.38 (typing error).'); await page.fill('.ln-signer', 'A. Rahman'); await page.click('.ln-sign'); await page.click('.ln-sign'); await page.waitForTimeout(500);
  list = await T('.ln-list');
  check(list.includes('#3 Amendment to #1') && list.includes('amends #1'), 'lab-notebook: amendment #3 is signed and says it amends #1');
  // Draft saved and deleted
  await page.click('.ln-new'); await page.fill('.ln-title', 'Draft only'); await page.click('.ln-savedraft'); await page.waitForTimeout(200);
  check((await T('.ln-list')).includes('Draft') && (await page.locator('.ln-item', { hasText: 'Draft only' }).locator('[data-act="edit"]').count()) === 1, 'lab-notebook: a saved draft can still be edited');
  // Search
  await page.fill('.ln-q', 'tag:ph'); await page.waitForTimeout(200);
  check((await page.locator('.ln-item').count()) === 1, 'lab-notebook: tag:ph finds one entry');
  await page.fill('.ln-q', 'bands'); await page.waitForTimeout(200);
  check((await page.locator('.ln-item').count()) === 1 && (await T('.ln-list')).includes('Gel run'), 'lab-notebook: searching the observations finds "Gel run"');
  await page.fill('.ln-q', '');
  // Backup then tamper: change an observation of entry 1 in the file, import into a fresh notebook, check fails
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ln-backup')]);
  const raw = readFileSync(await dl.path()).toString();
  const j = JSON.parse(raw);
  check(j.fibub === 'lab-notebook' && j.entries.length === 4 && j.entries.filter((e) => e.signed).length === 3 && j.entries.find((e) => e.no === 2).prev === j.entries.find((e) => e.no === 1).hash, 'lab-notebook: backup has 4 entries, 3 signed, entry 2 pointing at entry 1\'s hash');
  j.entries.find((e) => e.no === 1).observations += ' tampered'; writeFileSync(`${OUT}ln-tampered.json`, JSON.stringify(j)); writeFileSync(`${OUT}ln-good.json`, raw);
  await page.click('.ln-clear'); await page.click('.ln-clear'); await page.waitForTimeout(300);
  check((await T('.ln-count')) === 'empty', 'lab-notebook: Clear (pressed twice) empties the notebook');
  await page.setInputFiles('.ln-file', `${OUT}ln-tampered.json`); await page.waitForTimeout(800);
  check((await T('.ln-list')).includes('CHANGED AFTER SIGNING: The content no longer matches its fingerprint'), 'lab-notebook: an entry changed after signing is flagged on import');
  await page.click('.ln-check'); await page.waitForTimeout(500);
  check((await T('.ln-checkres')).startsWith('1 of 3 signed entries failed the check'), 'lab-notebook: Check the chain reports 1 of 3 failed');
  await page.click('.ln-clear'); await page.click('.ln-clear'); await page.waitForTimeout(300);
  await page.setInputFiles('.ln-file', `${OUT}ln-good.json`); await page.waitForTimeout(800);
  await page.click('.ln-check'); await page.waitForTimeout(500);
  check((await T('.ln-checkres')) === 'All 3 signed entries check out.', 'lab-notebook: the untouched backup restores and all 3 signed entries check out');
  // Exports
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.ln-pdf')]);
  const pdf = readFileSync(await d1.path());
  check(pdf.slice(0, 5).toString() === '%PDF-' && pdf.length > 1500, 'lab-notebook: printable PDF downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.ln-zip')]);
  const zip = readFileSync(await d2.path());
  check(zip.slice(0, 2).toString() === 'PK' && zip.includes(Buffer.from('001-buffer-ph-check.md')) && zip.includes(Buffer.from('README.md')), 'lab-notebook: Markdown ZIP has one file per entry and a README');
  // Bad backup
  writeFileSync(`${OUT}ln-bad.json`, '{"hello":1}'); await page.setInputFiles('.ln-file', `${OUT}ln-bad.json`); await page.waitForTimeout(300);
  check((await T('.ln-err')).includes('not a fibub lab notebook backup') && !(await page.textContent('.ln')).includes('NaN'), 'lab-notebook: a wrong file gives a friendly message');
  // Opt-in storage survives a reload, Clear removes it
  await page.check('.ln-keep'); await page.waitForTimeout(1000);
  await page.reload(); await page.waitForTimeout(1500);
  check((await page.isChecked('.ln-keep')) && (await T('.ln-count')).includes('1 project, 4 entries') && (await T('.ln-list')).includes('Signed by A. Rahman'), 'lab-notebook: ticking "Keep" saves the notebook and it is back after a reload');
  await page.click('.ln-clear'); await page.click('.ln-clear'); await page.waitForTimeout(500);
  await page.reload(); await page.waitForTimeout(1000);
  check(!(await page.isChecked('.ln-keep')) && (await T('.ln-count')) === 'empty', 'lab-notebook: Clear removes it from the browser too');
};
