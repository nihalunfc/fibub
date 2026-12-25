// IPA keyboard: X-SAMPA conversion (Wells 1995 table) and the symbol data. Every symbol's identity was
// checked against Python's unicodedata names (e.g. ɓ = LATIN SMALL LETTER B WITH HOOK, a voiced bilabial implosive).
import * as I from '../../src/lib/sci/ipa.ts';

export default async (check, h) => {
  const cases = [['D@ k{t', 'ðə kæt'], ['t_hIN', 'tʰɪŋ'], ['"fA:D@`', 'ˈfɑːðɚ'], ['t_S', 't\u0361ʃ'], ['n_d', 'n\u032A'], ['a_H', 'a\u0301'], ['b_<', 'ɓ'],
    ['r\\`', 'ɻ'], ['r\\', 'ɹ'], ['|\\|\\', 'ǁ'], ['J\\_<', 'ʄ'], ['e~', 'e\u0303'], ['n=', 'n\u0329'], ['p_>', 'pʼ'], ['<R>', '↗'], ['?\\', 'ʕ'], ['%', 'ˌ'], ['a:\\', 'aˑ'], ['g', 'ɡ'], ['M\\', 'ɰ'], ['4', 'ɾ'], ['s\\', 'ɕ']];
  const bad = cases.filter(([x, i]) => I.xsampaToIpa(x) !== i);
  check(`ipa: X-SAMPA to IPA (${bad.map((b) => b[0]).join(' ')})`, !bad.length);
  const back = cases.filter(([x, i]) => I.xsampaToIpa(I.ipaToXsampa(i)) !== i);
  check(`ipa: IPA to X-SAMPA and back (${back.map((b) => b[0]).join(' ')})`, !back.length);
  check('ipa: plain text passes through', I.xsampaToIpa('hello, world') === 'hello, world');
  check('ipa: 59 pulmonic consonants, 28 chart vowels, no symbol twice', I.PULMONIC.length === 59 && I.VOWELS.filter((v) => !v.rhotic).length === 28 && new Set(I.SEGMENTS.map((s) => s.ch)).size === I.SEGMENTS.length);
  check('ipa: descriptions', I.describe(I.SEGMENTS.find((s) => s.ch === 'ʂ')) === 'voiceless retroflex fricative' && I.describe(I.SEGMENTS.find((s) => s.ch === 'ɶ')) === 'open front rounded vowel' && I.describe(I.SEGMENTS.find((s) => s.ch === 'ǁ')) === 'alveolar lateral click');
  check('ipa: every diacritic marked combining or spacing correctly', I.DIACRITICS.every((d) => I.isCombining(d.ch) === /^[\u0300-\u036F\u1DC0-\u1DFF]$/.test(d.ch)));
  const inv = I.inventory('ˈtʰæ̃ŋk g!');
  check('ipa: transcription inventory with code points and names', inv.length === 9 && inv.find((r) => r.ch === '\u0303').name === 'nasalised' && inv.find((r) => r.ch === 'ʰ').code === 'U+02B0' && /U\+0261/.test(inv.find((r) => r.ch === 'g').name) && inv.find((r) => r.ch === '!').name === 'not an IPA symbol');

  // New with the article bai-ipa-initials-and-romanisation-check (Yang et al. 2025, SHS Web of Conferences
  // 210: 04003, CC BY 4.0): the published Bai initial inventory, as the paper spells it and in strict IPA.
  { const printed = ['p', 'ph', 'm', 'f', 'v', 'ts', 'tsh', 's', 'z', 't', 'th', 'n', 'l', 'tɕ', 'tɕh', 'ȵ', 'ɕ', 'j', 'k', 'kh', 'ŋ', 'x', 'ɣ'];
    const strict = ['p', 'pʰ', 'm', 'f', 'v', 't͡s', 't͡sʰ', 's', 'z', 't', 'tʰ', 'n', 'l', 't͡ɕ', 't͡ɕʰ', 'ȵ', 'ɕ', 'j', 'k', 'kʰ', 'ŋ', 'x', 'ɣ'];
    check('ipa: 23 Bai initials, 15 of them a single IPA letter', printed.length === 23 && printed.filter((x) => I.nameOf(x)).length === 15);
    const noName = [...new Set(strict.flatMap((x) => [...x]))].filter((ch) => !I.nameOf(ch));
    check('ipa: only U+0235 in that inventory has no IPA name', noName.length === 1 && I.codePoints(noName[0]) === 'U+0235');
    check('ipa: aspiration is U+02B0, not the letter h', I.nameOf('ʰ') === 'aspirated' && I.codePoints('ʰ') === 'U+02B0' && I.nameOf('h') === 'voiceless glottal fricative' && I.codePoints('h') === 'U+0068');
    check('ipa: the tie bar makes t+s one affricate', I.nameOf('t͡s') === 'voiceless alveolar affricate' && I.inventory('t͡s').length === 3);
    const rt = [...printed, ...strict, 'i', 'e', 'o', 'a', 'u', 'ɯ', 'ɔ', 'ɹ', 'ɿ'];
    const bad = rt.filter((x) => I.xsampaToIpa(I.ipaToXsampa(x)) !== x);
    check(`ipa: every Bai symbol survives the X-SAMPA round trip (${bad.join(' ')})`, !bad.length);
    check('ipa: no voiced plosive in the inventory', !strict.some((x) => { const seg = I.SEGMENTS.find((q) => q.ch === x); return seg && seg.kind === 'C' && seg.manner === 'plosive' && seg.voice; }));
    const levels = ['˩', '˨', '˧', '˦', '˥'];
    check('ipa: the five tone letters run extra low to extra high', levels.map((ch) => I.nameOf(ch)).join('|') === 'extra low tone letter|low tone letter|mid tone letter|high tone letter|extra high tone letter');
    h.near('ipa: the inventory has 23 symbols and 22 nameable ones', strict.filter((x) => [...x].every((ch) => I.nameOf(ch))).length, 22, 0); }
};
