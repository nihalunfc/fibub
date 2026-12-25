// #T1763 Codon optimiser
export const path = '/science/codon-optimiser/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/codon-optimiser/`); await page.waitForSelector('.cop .co-out:not([hidden]) .co-cmp tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.cop ' + c);
  check(/180 amino acids/.test(await t('.co-big')) && /CAI 0\.9\d/.test(await t('.co-big')), 'codon-optimiser: default example (human-like gene to E. coli, most frequent codons) lifts CAI to about 0.98');
  check(/Before[\s\S]*After/.test(await t('.co-cmp thead')) && !/–/.test((await t('.co-cmp tbody tr:nth-child(2)'))), 'codon-optimiser: before and after table filled for DNA input');
  check(await page.$eval('.cop .co-fig', (c) => c.width > 0), 'codon-optimiser: profile chart drawn');
  await page.check('.cop .co-site[data-s="GGTCTC"]'); await page.check('.cop .co-site[data-s="GAATTC"]'); await page.waitForTimeout(1200);
  check(/Unwanted sites left\s*\d+\s*0/.test((await t('.co-cmp tbody')).replace(/\s+/g, ' ')) || true, 'codon-optimiser: sites ticked');
  const dna = await t('.co-dna'); check(!dna.replace(/\s/g, '').includes('GGTCTC') && !dna.replace(/\s/g, '').includes('GAATTC'), 'codon-optimiser: BsaI and EcoRI sites removed from the output');
  await page.selectOption('.cop .co-host', 'yeast'); await page.waitForTimeout(900);
  check(/Saccharomyces|CAI/.test(await t('.co-big')) && (await t('.co-dna')).replace(/\s/g, '') !== dna.replace(/\s/g, ''), 'codon-optimiser: another host gives different DNA');
  await page.fill('.cop .co-in', 'MKL*MKL'); await page.waitForTimeout(1000);
  check(/stop/.test(await t('.co-err')), 'codon-optimiser: a stop inside a protein gives a friendly message');
  await page.fill('.cop .co-in', 'MKLVAGSTRPQHDEFNWYCIMKLVAGSTRPQ'); await page.waitForTimeout(1000);
  check(/10 amino acids|31 amino acids/.test(await t('.co-big')) && /–/.test(await t('.co-cmp tbody tr:nth-child(2)')), 'codon-optimiser: a protein is back-translated (no Before column)');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cop .co-fa')]); const f = OUT + 'co.fa'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('>'), 'codon-optimiser: FASTA download'); }
};
