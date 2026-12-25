// Read aloud: splits text into sentences to speak one at a time, and sorts voices. No DOM.
/** Sentences (and over-long ones cut at commas or spaces) in reading order. Blank lines and line breaks also end a sentence. */
export function splitSentences(text: string, max = 220): string[] {
  const out: string[] = [];
  for (const block of text.replace(/\r/g, '').split(/\n+/)) {
    const flat = block.replace(/\s+/g, ' ').trim();
    if (!flat) continue;
    for (const s of flat.split(/(?<=[.!?…。！？])["'”’)\]]*\s+(?=\S)/)) {
      let rest = s.trim();
      while (rest.length > max) {
        let cut = Math.max(rest.lastIndexOf(', ', max), rest.lastIndexOf('; ', max), rest.lastIndexOf(': ', max));
        if (cut < max / 3) cut = rest.lastIndexOf(' ', max);
        if (cut < 1) cut = max;
        out.push(rest.slice(0, cut + 1).trim()); rest = rest.slice(cut + 1).trim();
      }
      if (rest) out.push(rest);
    }
  }
  return out;
}
export interface Voice { name: string; lang: string; localService: boolean }
/** On-device voices first, then the rest; voices matching the page language lead each group. */
export function sortVoices<T extends Voice>(vs: T[], lang = 'en'): T[] {
  const l = lang.slice(0, 2).toLowerCase();
  const rank = (v: T) => (v.localService ? 0 : 2) + (v.lang.slice(0, 2).toLowerCase() === l ? 0 : 1);
  return [...vs].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}
/** Rough time to read aloud at 1x: about 150 words a minute. */
export const readMinutes = (text: string, rate = 1) => Math.max(0, (text.trim().split(/\s+/).filter(Boolean).length / 150 / rate));
