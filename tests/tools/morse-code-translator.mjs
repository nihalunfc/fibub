// #T1123 Morse code
import { encode, decode } from '../../src/lib/everyday/morse.ts';
export const path = '/everyday/morse-code-translator/';
export default async ({ page, check, BASE }) => {
  // ITU-R M.1677-1: ( is -.--. and ) is -.--.- (they used to share one code).
  check(encode('(A)').morse === '-.--. .- -.--.-' && decode('-.--. .- -.--.-').text === '(A)', 'morse: brackets ( -.--. and ) -.--.- encode and decode apart');
  await page.goto(`${BASE}/everyday/morse-code-translator/`); await page.waitForTimeout(300);
  const mv = () => page.inputValue('.mc .mc-morse');
  const tv = () => page.inputValue('.mc .mc-text');
  check((await mv()) === '... --- ... / .... . .-.. .-.. --- / .-- --- .-. .-.. -..', 'morse: SOS HELLO WORLD encodes to ITU Morse');
  await page.fill('.mc .mc-text', 'Hi 5!');
  check((await mv()) === '.... .. / ..... -.-.--', 'morse: "Hi 5!" -> .... .. / ..... -.-.--');
  await page.fill('.mc .mc-morse', '... --- ...   .-.-.-');
  check((await tv()) === 'SOS .', 'morse: Morse back to text with 3-space word gap');
  await page.fill('.mc .mc-morse', '.-.-.-.-.-.- .-');
  check((await tv()) === '?A' && (await page.textContent('.mc .mc-say')).includes('not recognised'), 'morse: unknown code shown as ? with a note');
  await page.fill('.mc .mc-text', 'SOS');
  check((await page.textContent('.mc .mc-say')).includes('1.6 s'), 'morse: SOS at 20 WPM takes about 1.6 s');
  await page.fill('.mc [data-k="ow"]', '10');
  await page.fill('.mc .mc-text', 'E E');
  check((await page.textContent('.mc .mc-say')).includes('1.6 s'), 'morse: Farnsworth 20/10 WPM, E E = 60+1525+60 ms = 1.6 s');
  await page.fill('.mc .mc-text', '~');
  check((await page.textContent('.mc .mc-say')).includes('Skipped'), 'morse: unsupported character is reported');
  await page.fill('.mc [data-k="cw"]', '0');
  check(!(await page.textContent('.mc')).includes('NaN') && !(await page.textContent('.mc')).includes('Infinity'), 'morse: speed 0 gives no NaN or Infinity');
};
