// #T1093 Text encoder
export const path = '/everyday/text-encoder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/text-encoder/`); await page.waitForTimeout(400);
  const rows = async () => await page.locator('.te .te-code').allTextContents();
  const say = async () => (await page.textContent('.te .te-say')).trim();
  let r = await rows();
  check(r[0] === 'H&#xE9;llo &euro;' && r[1] === 'U+0048 U+00E9 U+006C U+006C U+006F U+0020 U+20AC', 'text-encoder: entities and code points of "Héllo €"');
  check(r[3] === '48 c3 a9 6c 6c 6f 20 e2 82 ac' && r[4] === '72 195 169 108 108 111 32 226 130 172' && r[2].startsWith('01001000 11000011 10101001'), 'text-encoder: hex, decimal and binary bytes');
  check((await say()) === '7 characters (code points), 10 bytes in UTF-8.', 'text-encoder: 7 characters, 10 bytes');
  await page.uncheck('.te .te-names'); r = await rows();
  check(r[0] === 'H&#xE9;llo &#x20AC;', 'text-encoder: numeric entities without names');
  await page.fill('.te .te-in', '😀 <b>'); r = await rows();
  check(r[1] === 'U+1F600 U+0020 U+003C U+0062 U+003E' && r[3] === 'f0 9f 98 80 20 3c 62 3e' && (await say()).startsWith('5 characters (code points), 8 bytes'), 'text-encoder: emoji is 4 bytes');
  await page.click('.te [data-d="dec"]'); await page.fill('.te .te-in', '48 c3 a9 6c 6c 6f 20 e2 82 ac');
  check((await page.textContent('.te .te-dtxt')) === 'Héllo €' && (await say()).includes('hex (detected)'), 'text-encoder: hex decodes to Héllo €');
  await page.fill('.te .te-in', 'U+0048 U+00E9'); check((await page.textContent('.te .te-dtxt')) === 'Hé', 'text-encoder: U+ code points decode');
  await page.fill('.te .te-in', '&eacute;&#x20AC; &amp;'); check((await page.textContent('.te .te-dtxt')) === 'é€ &', 'text-encoder: entities decode');
  await page.fill('.te .te-in', '01001000 01101001'); check((await page.textContent('.te .te-dtxt')) === 'Hi', 'text-encoder: binary decodes');
  await page.fill('.te .te-in', '195'); await page.selectOption('.te .te-kind', 'decimal'); check((await say()).includes('not valid UTF-8'), 'text-encoder: cut-off UTF-8 gives a message');
  await page.fill('.te .te-in', '999'); check((await say()).includes('not a byte'), 'text-encoder: 999 is not a byte');
  await page.fill('.te .te-in', ''); check((await say()).includes('Paste codes') && !(await page.textContent('.te')).includes('NaN'), 'text-encoder: blank is friendly');
};
