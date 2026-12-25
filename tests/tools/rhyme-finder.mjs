// #T1584 Rhyme finder
export const path = '/everyday/rhyme-finder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rhyme-finder/`);
  await page.waitForSelector('.rf .rf-res h3', { timeout: 15000 });
  await page.fill('.rf .rf-word', 'cat');
  await page.waitForTimeout(200);
  const r = await page.innerText('.rf .rf-res');
  check(r.includes('Perfect rhymes') && /\bhat\b/.test(r) && /\bbat\b/.test(r), 'rhyme-finder: cat rhymes with hat and bat');
  check(r.includes('1 syllable.'), 'rhyme-finder: cat has 1 syllable');
  await page.fill('.rf .rf-word', 'qzxvbn');
  await page.waitForTimeout(200);
  check((await page.innerText('.rf .rf-res')).includes('not in the dictionary'), 'rhyme-finder: unknown word message');
  await page.click('.rf [data-mode="count"]');
  await page.fill('.rf .rf-text', 'banana split\nzorblax');
  await page.waitForTimeout(200);
  const c = await page.innerText('.rf .rf-cres');
  check(c.includes('Total: 6 syllables') && c.includes('estimated'), 'rhyme-finder: banana split + zorblax = 6, one estimated');
};
