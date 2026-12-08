// #T1530 Braille translator
export const path = '/everyday/braille-translator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/braille-translator/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.bt .bt-out')).trim();
  await page.fill('.bt .bt-in', 'Hello 42');
  check((await out()) === '⠠⠓⠑⠇⠇⠕⠀⠼⠙⠃', 'braille-translator: Hello 42 -> capital, h e l l o, blank, number sign d b');
  await page.fill('.bt .bt-in', 'NASA');
  check((await out()) === '⠠⠠⠝⠁⠎⠁', 'braille-translator: NASA uses the capital word sign');
  await page.fill('.bt .bt-in', '3.5a (ok)?');
  check((await out()) === '⠼⠉⠨⠑⠰⠁⠀⠐⠣⠕⠅⠐⠜⠦', 'braille-translator: decimal, letter sign after number, brackets, question mark');
  check((await page.locator('.bt .bt-cells .bt-c').count()) === 14, 'braille-translator: dot chart has one cell per braille character');
  await page.fill('.bt .bt-in', 'café \u{1F600}');
  check((await page.textContent('.bt .bt-msg')).includes('é') && !(await page.textContent('.bt')).includes('NaN'), 'braille-translator: unsupported characters are listed');
  await page.selectOption('.bt .bt-dir', 'b2t');
  await page.fill('.bt .bt-in', '⠠⠓⠑⠇⠇⠕⠀⠼⠙⠃ ⠠⠠⠝⠁⠎⠁');
  check((await out()) === 'Hello 42 NASA', 'braille-translator: braille to text round trip');
  await page.fill('.bt .bt-in', '');
  check((await out()).includes('Type something'), 'braille-translator: blank input gives a friendly message');
};
