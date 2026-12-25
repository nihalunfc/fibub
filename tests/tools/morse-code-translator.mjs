// #T1123 Morse code
import { encode, decode } from '../../src/lib/everyday/morse.ts';
export const path = '/everyday/morse-code-translator/';
export default async ({ page, check, BASE }) => {
  // Raymond et al. (2026), eye-blink Morse speller, Eng. Proc. 163: 113 (blog: eye-blink-morse-speller-9-8-characters-a-minute-timing-ceiling).
  // Windows: dot <= 500 ms, dash 500-1500 ms, letter gap 1500 ms, word gap 3000 ms = standard timing at 2.4 WPM (word gap 3500 in the tool).
  {
    const { schedule, totalMs } = await import(new URL('../../src/lib/everyday/morse.ts', import.meta.url).href);
    const m = encode('THE QUICK BROWN FOX').morse, near = (a, b, t) => Math.abs(a - b) <= t;
    check((m.match(/\./g) || []).length === 25 && (m.match(/-/g) || []).length === 23, 'morse: THE QUICK BROWN FOX is 25 dots and 23 dashes');
    const s24 = schedule(m, 2.4, 2.4), lens = [...new Set(s24.map((g) => Math.round(g.ms)))].sort((a, b) => a - b);
    check(near(totalMs(s24), 91500, 1e-6) && lens.join() === '500,1500,3500' && s24.filter((g) => g.on).every((g) => Math.round(g.ms) === 500 || Math.round(g.ms) === 1500), 'morse: 2.4 WPM gives 500/1500 ms marks, 1500 ms letter gaps, phrase 91.5 s');
    const s4 = schedule(m, 4, 60 / (9.5 + 37.2 / 4)), lg = s4.filter((g) => !g.on).map((g) => g.ms);
    check(near(Math.min(...lg.filter((x) => x > 400)), 1500, 1e-6) && near(totalMs(s4) - 3 * 500 + 1500, 66300, 1e-6), 'morse: 300 ms dots with Farnsworth 1500 ms letter gaps, 3000 ms word gaps and a closing gap = 66.3 s');
    check(near(totalMs(schedule(m, 4, 3.2)), 66150, 1e-6), 'morse: letter 4 / overall 3.2 WPM plays the phrase in 66.15 s');
  }
  // ITU-R M.1677-1: ( is -.--. and ) is -.--.- (they used to share one code).
  check(encode('(A)').morse === '-.--. .- -.--.-' && decode('-.--. .- -.--.-').text === '(A)', 'morse: brackets ( -.--. and ) -.--.- encode and decode apart');
  if (!page) return;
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
