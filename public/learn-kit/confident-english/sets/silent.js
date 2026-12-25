// Lesson 2.4: silent and double letters.
import { maker } from '../../english/make.js';
const { pick } = maker('sil');
const sil = (w, right, wrong, say) => pick(`Which letter is silent in <b>${w}</b>?`, right, wrong, `Say <b>${say}</b>.`);
export default { title: 'See it, but do not say it', accent: 'en-IN', items: [
  sil('comb', 'b', ['c', 'm'], 'kohm'), sil('receipt', 'p', ['c', 't'], 'ri-SEET'), sil('honest', 'h', ['n', 's'], 'ON-ist'), sil('island', 's', ['l', 'd'], 'EYE-land'),
  sil('listen', 't', ['l', 'n'], 'LIS-en'), sil('knife', 'k', ['n', 'f'], 'nife'), sil('write', 'w', ['r', 't'], 'rite'), pick('In which word is the l silent?', 'calm', ['salt', 'cold'], 'Say <b>kaam</b>. The l is silent in calm, half, walk and talk, but not in salt or cold.'),
  sil('Wednesday', 'the first d', ['the last d', 'the n'], 'WENZ-day'), sil('cupboard', 'p', ['b', 'c'], 'KUB-ud'), sil('doubt', 'b', ['d', 't'], 'dowt'), sil('sign', 'g', ['s', 'n'], 'sine'),
  sil('answer', 'w', ['n', 's'], 'AAN-ser'), sil('debt', 'b', ['d', 't'], 'det'), sil('column', 'n', ['l', 'm'], 'KOL-um'),
  pick('How do you say the double m in <b>summer</b>?', 'As one short m, like in "come"', ['As two m sounds', 'As a long mmm'], 'In English, two letters are still one sound. The double letter only tells you that the vowel before it is short.', 'In Malayalam a doubled consonant is really held longer and can change the word. English does not do this inside a word.'),
  pick('In <b>happy</b>, <b>bullet</b> and <b>office</b>, which one has a doubled sound?', 'None of them', ['happy', 'office'], 'All of them have single sounds: ha-py, bu-let, o-fis.'),
  pick('How many beats does <b>chocolate</b> have in everyday speech?', 'Two: CHOK-lit', ['Three: cho-ko-late', 'Four'], 'The middle o is dropped by most speakers.'),
  pick('How many beats does <b>vegetable</b> have in everyday speech?', 'Three: VEJ-tuh-bul', ['Four: ve-je-ta-ble', 'Two'], 'The second e is not said.'),
  pick('Say <b>an hour</b>. Why "an" and not "a"?', 'The h is silent, so the word starts with a vowel sound', ['Because hour is a long time', 'All words with h take an'], '<b>an</b> hour, <b>an</b> honest man, but <b>a</b> house.'),
  pick('Which words rhyme?', 'bomb and Tom', ['bomb and tomb', 'comb and bomb'], 'bom, Tom. The last b is silent. <b>Tomb</b> is toom and <b>comb</b> is kohm.'),
  pick('What is the best way to learn how a new word sounds?', 'Listen to it first, then look at the spelling', ['Read each letter aloud', 'Guess from a word that looks similar'], 'English spelling is a poor guide to sound, so let your ear go first.'),
] };
