// #T1473 Random words
export const path = '/everyday/random-word-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/random-word-generator/`); await page.waitForSelector('.rw .rw-list li', { timeout: 10000 });
  const words = async () => (await page.$$eval('.rw .rw-list li', (l) => l.map((x) => x.textContent)));
  let w = await words();
  check(w.length === 10 && w.every((x) => x.length >= 4 && x.length <= 8), 'random-words: 10 words of 4 to 8 letters');
  await page.fill('.rw [data-k="starts"]', 'qu'); await page.fill('.rw [data-k="count"]', '5');
  w = await words();
  check(w.length === 5 && w.every((x) => x.startsWith('qu')) && new Set(w).size === 5, 'random-words: 5 different words starting with qu');
  await page.fill('.rw [data-k="starts"]', 'zzzz');
  check((await page.textContent('.rw .rw-status')).includes('No words match'), 'random-words: impossible filter says so');
  await page.fill('.rw [data-k="starts"]', ''); await page.fill('.rw [data-k="min"]', '3'); await page.fill('.rw [data-k="max"]', '3'); await page.fill('.rw [data-k="ends"]', 'ox'); await page.fill('.rw [data-k="count"]', '10');
  w = await words();
  check(w.length >= 1 && w.every((x) => x.endsWith('ox')) && w.includes('box'), 'random-words: 3-letter words ending ox include box');
};
