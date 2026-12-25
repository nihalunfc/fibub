// #T1259 NATO phonetic alphabet
export const path = '/everyday/nato-phonetic-alphabet/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/nato-phonetic-alphabet/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.na .na-line')).trim();
  check((await line()) === 'Hotel Echo Lima Lima Oscar Four Two', 'nato-phonetic-alphabet: "Hello 42" spells Hotel Echo Lima Lima Oscar Four Two');
  await page.check('.na [data-k="icao"]');
  check((await line()).endsWith('Fower Too'), 'nato-phonetic-alphabet: ICAO digits say Fower Too');
  await page.fill('.na [data-k="text"]', 'Jax, X.Y');
  check((await line()) === 'Juliett Alfa X-ray Comma X-ray Stop Yankee', 'nato-phonetic-alphabet: Juliett, Alfa, X-ray, punctuation words');
  await page.fill('.na [data-k="text"]', 'Café Ñ ☺');
  check((await line()) === 'Charlie Alfa Foxtrot Echo November' && (await page.textContent('.na .na-say')).includes('1 other symbol was skipped'), 'nato-phonetic-alphabet: accents stripped, unknown symbol skipped and said so');
  await page.fill('.na [data-k="text"]', '   ');
  check((await line()).includes('Type some') && !(await page.textContent('.na')).includes('NaN'), 'nato-phonetic-alphabet: blank text gives a message');
  check((await page.locator('.na .na-chart tbody tr').count()) === 23 && (await page.textContent('.na .na-chart')).includes('Niner') === false, 'nato-phonetic-alphabet: chart lists 13 letter rows and 10 digit rows');
};
