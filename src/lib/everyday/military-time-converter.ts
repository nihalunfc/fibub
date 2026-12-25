// 24-hour ("military") time maths (plain TypeScript, no DOM).
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
export const num = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
export const pad = (n: number) => String(n).padStart(2, '0');

export type Clock = { h: number; m: number };
// Parse "1830", "18:30", "730", "7:30", "18" or "0600". "2400" is read as the end of the day (00:00).
export function parse24(text: string): { ok: true; h: number; m: number; endOfDay: boolean } | { ok: false; msg: string } {
  const s = text.trim().replace(/\s*(hours|hrs|hr|h)$/i, '').replace('.', ':');
  if (!s) return { ok: false, msg: 'Type a time such as 1830 or 18:30.' };
  let h: number, m: number;
  const colon = /^(\d{1,2}):(\d{2})$/.exec(s), plain = /^(\d{1,4})$/.exec(s);
  if (colon) { h = +colon[1]; m = +colon[2]; }
  else if (plain) {
    const d = plain[1];
    if (d.length <= 2) { h = +d; m = 0; } else { h = +d.slice(0, d.length - 2); m = +d.slice(-2); }
  } else return { ok: false, msg: 'Use digits only, such as 1830 or 18:30.' };
  if (h === 24 && m === 0) return { ok: true, h: 0, m: 0, endOfDay: true };
  if (h > 23) return { ok: false, msg: 'Hours go from 00 to 23 (2400 means the end of the day).' };
  if (m > 59) return { ok: false, msg: 'Minutes go from 00 to 59.' };
  return { ok: true, h, m, endOfDay: false };
}

export function to12(h: number, m: number) {
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const note = h === 0 && m === 0 ? 'midnight' : h === 12 && m === 0 ? 'noon' : '';
  return { h12, ampm, text: `${h12}:${pad(m)} ${ampm}`, note };
}
// 12-hour to 24-hour. 12 AM is 00, 12 PM is 12.
export function to24(h12: number, m: number, ampm: 'AM' | 'PM') {
  const h = (h12 % 12) + (ampm === 'PM' ? 12 : 0);
  return { h, m, text: pad(h) + pad(m), colon: `${pad(h)}:${pad(m)}` };
}
// How it is said aloud, e.g. 1500 "fifteen hundred hours", 0745 "zero seven forty-five hours", 1405 "fourteen oh five hours".
export function spoken(h: number, m: number) {
  const hh = h < 10 ? 'zero ' + num(h) : num(h);
  if (m === 0) return h === 0 ? 'zero hundred hours' : `${hh} hundred hours`;
  if (h === 0 && m < 10) return 'zero zero zero ' + num(m) + ' hours';
  const mm = m < 10 ? 'oh ' + num(m) : num(m);
  return `${hh} ${mm} hours`;
}
// Words for "hundred hours": 0000 to 2300 on the hour.
export function chart() {
  return Array.from({ length: 24 }, (_, h) => ({ h, mil: pad(h) + '00', t12: to12(h, 0).text, say: spoken(h, 0) }));
}
// Military time zone letters: A to M (no J) run east of UTC (+1 to +12), N to Y west (-1 to -12), Z is UTC ("Zulu").
export const ZONE_LETTERS = 'ABCDEFGHIKLM'.split('').map((l, i) => ({ letter: l, offset: i + 1 }))
  .concat('NOPQRSTUVWXY'.split('').map((l, i) => ({ letter: l, offset: -(i + 1) })))
  .concat([{ letter: 'Z', offset: 0 }]);
export const ZONE_NAMES: Record<string, string> = { Z: 'Zulu (UTC)', R: 'Romeo (UTC-6)', S: 'Sierra (UTC-7)', T: 'Tango (UTC-8)', Q: 'Quebec (UTC-4)', P: 'Papa (UTC-3)' };
const NATO = { A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu' } as Record<string, string>;
export const nato = (l: string) => NATO[l] ?? l;
export function zoneLetter(offsetHours: number) {
  return ZONE_LETTERS.find((z) => z.offset === offsetHours)?.letter ?? null;
}
// "1830Z"-style written form.
export const withZone = (mil: string, letter: string) => `${mil}${letter}`;
