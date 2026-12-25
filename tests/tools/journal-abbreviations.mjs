// #T1710 Journal abbreviator
import fs from 'node:fs';
export const path = '/science/journal-abbreviations/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/journal-abbreviations/`); await page.waitForTimeout(600);
  check((await page.textContent('.jab .jab-facts')).includes('J. Am. Chem. Soc.'), 'journal-abbreviations: default title gives J. Am. Chem. Soc.');
  await page.fill('.jab .jab-in', 'Proceedings of the National Academy of Sciences of the United States of America'); await page.waitForTimeout(200);
  check((await page.textContent('.jab .jab-facts')).includes('Proc Natl Acad Sci U S A'), 'journal-abbreviations: PNAS shows its NLM form');
  await page.fill('.jab .jab-in', 'Phys. Rev. Lett.'); await page.waitForTimeout(200);
  check((await page.textContent('.jab .jab-facts')).includes('Physical Review Letters'), 'journal-abbreviations: an abbreviation is expanded to the full title');
  await page.fill('.jab .jab-in', 'Nature'); await page.waitForTimeout(200);
  check((await page.textContent('.jab .jab-facts')).includes('One word'), 'journal-abbreviations: a one-word title is kept whole');
  await page.click('.jab .jab-mode button[data-m=bulk]'); await page.waitForTimeout(200);
  check((await page.textContent('.jab .jab-sum')).includes('4 journal fields changed'), 'journal-abbreviations: the example .bib changes 4 journal fields');
  check((await page.inputValue('.jab .jab-res')).includes('journal = {J. Am. Chem. Soc.}'), 'journal-abbreviations: the result keeps the file layout');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.jab .jab-dl')]);
  check(dl.suggestedFilename().endsWith('.bib') && fs.readFileSync(await dl.path(), 'utf8').includes('Phys. Rev. Lett.'), 'journal-abbreviations: the .bib download works');
  await page.fill('.jab .jab-bulk', ''); await page.waitForTimeout(200);
  check((await page.textContent('.jab .jab-sum')).includes('Paste'), 'journal-abbreviations: empty input gives a friendly message');
};
