// #T1762 Guide RNA finder
export const path = '/science/guide-rna-finder/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/guide-rna-finder/`); await page.waitForSelector('.grf .gr-out:not([hidden]) .gr-tab tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.grf ' + c);
  check(/\d+ guides? found for SpCas9 \(NGG\)/.test(await t('.gr-big')), 'guide-rna-finder: default example lists SpCas9 guides');
  const first = await t('.gr-tab tbody tr'); check(/[ACGT]{20}/.test(first) && /[ACGT]GG/.test(first), 'guide-rna-finder: rows show a 20-base guide and an NGG PAM');
  check(await page.$eval('.grf .gr-fig', (c) => c.width > 0) && (await t('.gr-win')).includes('|'), 'guide-rna-finder: map drawn and the repair window shows the cut');
  await page.selectOption('.grf .gr-nuc', 'cas12a'); await page.waitForFunction(() => /Cas12a/.test(document.querySelector('.grf .gr-big')?.textContent || ''), null, { timeout: 20000 });
  check(/TTT[ACG]/.test(await t('.gr-tab tbody')) || /No guides/.test(await t('.gr-big')) || /0 pass/.test(await t('.gr-big')), 'guide-rna-finder: Cas12a switches to the TTTV PAM');
  await page.selectOption('.grf .gr-nuc', 'spcas9'); await page.waitForTimeout(900);
  await page.fill('.grf .gr-seq', 'ACGT'); await page.waitForTimeout(1000);
  check(/at least 30 bases/.test(await t('.gr-err')), 'guide-rna-finder: a too-short sequence gives a friendly message');
  await page.fill('.grf .gr-seq', 'ACGTAGCTAGCTAGGATCGATCGGATCGGCTAGCTAGGCTAGCTAGGATCGAGGCTAGGCTAGGACGATCGGGATCGAGCTAGCATGGCATCGAGGCCTAGGATCGAT'); await page.fill('.grf .gr-edit', '40'); await page.waitForTimeout(1200);
  check(/Cut to edit/.test(await t('.gr-tab')) || /No guides/.test(await t('.gr-big')) || !(await page.$('.grf .gr-tab tbody tr')), 'guide-rna-finder: edit position adds a cut-to-edit column');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.grf .gr-csv')]); const f = OUT + 'gr.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('guide_5to3'), 'guide-rna-finder: CSV download'); }
};
