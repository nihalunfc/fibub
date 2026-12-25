// Lesson 2.3: vowels that change the word.
import { maker } from '../../english/make.js';
const { pick, type } = maker('vow');
const rh = (w, right, wrong, why) => pick(`Which word rhymes with <b>${w}</b>?`, right, wrong, why);
export default { title: 'Match the vowel', accent: 'en-IN', items: [
  rh('cat', 'hat', ['hut', 'hot'], 'Open your mouth wide for <b>cat, hat</b>.'),
  rh('cup', 'up', ['cap', 'soap'], 'Short and relaxed: <b>cup, up</b>.'),
  rh('sheep', 'deep', ['ship', 'step'], 'Long, with a smile: <b>sheep, deep</b>.'),
  rh('sit', 'bit', ['seat', 'set'], 'Short and loose: <b>sit, bit</b>.'),
  rh('blood', 'mud', ['food', 'good'], 'The letters oo have several sounds. <b>blood</b> and <b>flood</b> sound like mud.'),
  rh('son', 'fun', ['on', 'phone'], '<b>son</b> and <b>sun</b> sound exactly the same.'),
  rh('said', 'bed', ['paid', 'side'], '<b>said</b> is sed.', 'The spelling "ai" makes people say sayd.'),
  rh('coat', 'boat', ['cot', 'caught'], 'The vowel in <b>coat</b> glides from o towards oo.'),
  rh('food', 'rude', ['foot', 'flood'], 'Long oo: <b>food, rude</b>.'),
  rh('foot', 'put', ['boot', 'food'], 'Short: <b>foot, put</b>.'),
  rh('does', 'buzz', ['goes', 'shoes'], '<b>does</b> is duz.'),
  rh('bird', 'word', ['beard', 'bored'], 'The same middle vowel, whatever the spelling: b<b>ir</b>d, w<b>or</b>d, h<b>er</b>.'),
  pick('"I fried the fish in a pun." Which word was needed?', 'pan, with the wide vowel of cat', ['pen', 'pain'], 'A <b>pan</b> fries the fish. A <b>pun</b> is a joke with words. Only the vowel is different.'),
  pick('"I had a snake at four o\'clock." The speaker meant food. Which word was needed?', 'snack, with the vowel of cat', ['snuck', 'sneak'], 'sn<b>a</b>ck has the wide vowel of c<b>a</b>t. sn<b>a</b>ke has the vowel of c<b>a</b>ke.'),
  pick('Which word has the vowel of <b>cat</b>?', 'bank', ['bunk', 'bake'], 'b<b>a</b>nk, c<b>a</b>t: open wide.'),
  pick('Which word has the vowel of <b>cup</b>?', 'money', ['many', 'moon'], 'm<b>o</b>ney has the vowel of c<b>u</b>p.'),
  pick('Which two words sound exactly the same?', 'meet and meat', ['mit and meet', 'met and mat'], 'Different spelling, same sound.'),
  type('Type the word: a big animal that gives wool, with the long vowel.', ['sheep'], '<b>sheep</b> is long. A <b>ship</b> goes on the sea.'),
  type('The opposite of <i>cold</i>, three letters.', ['hot'], '<b>hot</b>. A <b>hut</b> is a small house and a <b>hat</b> goes on your head.'),
  type('We ______ the bus and had to walk. (did not catch it)', ['missed'], '<b>missed</b>, with a short vowel and a quiet t at the end.'),
] };
