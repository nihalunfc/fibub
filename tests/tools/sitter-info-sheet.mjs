// #T1567 Sitter info sheet
export const path = '/documents/sitter-info-sheet/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/sitter-info-sheet/`); await page.waitForTimeout(300);
  await page.evaluate(() => localStorage.clear());
  const prev = async () => ((await page.textContent('.si .si-prev')) || '');
  check((await prev()).includes('Babysitter information') && (await prev()).includes('Fill in the boxes'), 'sitter-info-sheet: empty sheet shows a hint');
  await page.fill('.si [data-k="family"]', 'The Lees'); await page.fill('.si [data-k="emergency"]', '911');
  await page.locator('.si .si-c').first().locator('input').nth(1).fill('Jo Lee'); await page.locator('.si .si-c').first().locator('input').nth(2).fill('555-0101');
  await page.locator('.si .si-d').first().locator('input').nth(0).fill('Mia'); await page.locator('.si .si-d').first().locator('input').nth(1).fill('4');
  await page.locator('.si .si-d').first().locator('input').nth(2).fill('peanut allergy');
  const p = await prev();
  check(p.includes('Emergency number: 911') && p.includes('Parent or guardian 1: Jo Lee, 555-0101') && p.includes('Mia (4): Child') === false, 'sitter-info-sheet: contacts and emergency number on the sheet');
  check(p.includes('Mia (4): Allergies and medicines: peanut allergy') && p.includes('Children'), 'sitter-info-sheet: child with age and allergy');
  await page.selectOption('.si [data-k="mode"]', 'pet');
  const p2 = await prev();
  check(p2.includes('Pet sitter information') && p2.includes('Owner 1: Jo Lee, 555-0101') && p2.includes('Health, allergies and medicines: peanut allergy'), 'sitter-info-sheet: pet mode renames the sheet and the contact roles');
  check(await page.evaluate(() => localStorage.getItem('fibub-sitter-sheet-v1')) === null, 'sitter-info-sheet: nothing stored by default');
  await page.check('.si .si-keepchk');
  check(await page.evaluate(() => (localStorage.getItem('fibub-sitter-sheet-v1') || '').includes('The Lees')), 'sitter-info-sheet: stored after the box is ticked');
  const dl = page.waitForEvent('download'); await page.click('.si .si-pdf'); const d = await dl;
  const fs = await import('node:fs'); const buf = fs.readFileSync(await d.path());
  check(buf.subarray(0, 5).toString() === '%PDF-' && buf.length > 1000, 'sitter-info-sheet: PDF downloads');
  await page.fill('.si [data-k="notes"]', '中文 note');
  check(!(await page.textContent('.si')).includes('NaN'), 'sitter-info-sheet: no NaN with odd characters');
  page.once('dialog', (x) => x.accept());
  await page.click('.si .si-clear'); await page.waitForTimeout(100);
  check((await prev()).includes('Fill in the boxes') && await page.evaluate(() => localStorage.getItem('fibub-sitter-sheet-v1')) === null, 'sitter-info-sheet: Clear empties the sheet and the saved copy');
};
