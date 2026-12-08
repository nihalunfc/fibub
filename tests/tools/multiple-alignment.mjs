// #T1595 Multiple alignment
export const path = '/science/multiple-alignment/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/multiple-alignment/`); await page.waitForFunction(() => document.querySelector('.ma .ma-big')?.textContent, null, { timeout: 30000 }); await page.waitForTimeout(300);
  const txt = async (s) => (await page.textContent(`.ma ${s}`)).trim();
  check((await txt('.ma-big')).startsWith('10 sequences,'), 'multiple-alignment: example aligns 10 sequences (' + (await txt('.ma-big')) + ')');
  check((await page.locator('.ma .ma-blk').count()) >= 2 && (await txt('.ma-view')).includes('Consensus') && (await txt('.ma-view')).includes('seq1'), 'multiple-alignment: coloured blocks with names, consensus and conservation');
  check((await page.locator('.ma .ma-blk span[style*="background"]').count()) > 50, 'multiple-alignment: residues are coloured');
  await page.locator('.ma .ma-colour').scrollIntoViewIfNeeded(); await page.uncheck('.ma .ma-colour');
  check((await page.locator('.ma .ma-blk span[style*="background"]').count()) === 0, 'multiple-alignment: colour can be switched off');
  check((await page.locator('.ma .ma-id tbody tr').count()) === 10 && (await page.locator('.ma .ma-id tbody tr:first-child td').first().textContent()) === '100', 'multiple-alignment: 10 x 10 identity matrix with 100 on the diagonal');
  await page.locator('[data-ex="dna"]').scrollIntoViewIfNeeded(); await page.click('[data-ex="dna"]'); await page.waitForTimeout(2500);
  check((await txt('.ma-big')).startsWith('8 sequences,') && (await txt('.ma-sub')).startsWith('DNA.'), 'multiple-alignment: DNA example is detected as DNA');
  await page.fill('.ma .ma-in', '>a\nMKV\n'); await page.click('.ma-go'); await page.waitForTimeout(300);
  check((await txt('.ma-err')).includes('at least 2 sequences') && !(await page.textContent('.ma')).includes('NaN'), 'multiple-alignment: one sequence gives a plain message');
  await page.fill('.ma .ma-in', '>a\nMKVLAAGIVALLL\n>b\nMKVLAAGIVALLL\n>c\nMKVLAGIVALLL\n'); await page.fill('.ma [data-k="open"]', '-3'); await page.click('.ma-go'); await page.waitForTimeout(300);
  check((await txt('.ma-err')).includes('Gap costs'), 'multiple-alignment: negative gap cost gives a message');
  await page.fill('.ma [data-k="open"]', '10'); await page.click('.ma-go'); await page.waitForTimeout(2000);
  check((await txt('.ma-big')).startsWith('3 sequences,') && (await page.locator('.ma .ma-blk').innerText()).includes('-'), 'multiple-alignment: three short sequences align with a gap');
};
