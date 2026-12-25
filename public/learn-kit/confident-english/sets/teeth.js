// Lesson 2.5: th, f, v, w.
import { maker } from '../../english/make.js';
const { pick, type } = maker('th');
const where = { th: 'tongue tip touching the top teeth, air passing', fv: 'top teeth on the bottom lip, air passing', w: 'two round lips, no teeth', p: 'two lips shut, then open' };
const w = (word, k, why) => pick(`Where does the first sound of <b>${word}</b> start?`, where[k], Object.keys(where).filter((x) => x !== k).slice(0, 3).map((x) => where[x]), why);
export default { title: 'Lips, teeth, tongue', accent: 'en-IN', items: [
  w('think', 'th', 'Let the air move: thhhink. If the air stops, it becomes "tink".'), w('father', 'fv', 'Teeth on the lip, air passing: ffff.'), w('van', 'fv', 'The same place as f, with your voice on.'),
  w('wet', 'w', 'Round lips, as if you will whistle. No teeth.'), w('pen', 'p', 'Both lips shut, then a small puff of air.'), w('those', 'th', 'Same place as think, but with your voice on.'),
  w('phone', 'fv', 'ph is an f sound. Teeth on the lip, not two lips.'), w('one', 'w', 'It is written with o but starts with w: wun.'),
  pick('Which word starts with the <b>quiet</b> th, as in think?', 'three', ['this', 'they'], 'Quiet: think, three, thank, thumb. With voice: this, that, they, the, mother.'),
  pick('Which word has the th <b>with voice</b>?', 'brother', ['birthday', 'mouth'], 'bro<b>th</b>er shakes your throat.'),
  pick('Which is NOT an f sound?', 'the first sound in "people"', ['the last sound in "laugh"', 'the first sound in "photo"'], 'gh in laugh and ph in photo are both f. People starts with p.'),
  pick('"I have a pan in my room, it is so hot." The speaker meant a machine that moves air. What was needed?', 'fan, with teeth on the lip', ['van', 'pain'], '<b>f</b>an: air keeps passing. <b>p</b>an: lips shut and open.'),
  pick('"I am going to the best side." The speaker meant a direction. Which word?', 'west, with round lips', ['vest', 'rest'], '<b>w</b>est. A vest is worn under a shirt.'),
  pick('What happens if the air stops in <b>th</b>?', 'It turns into a t or d sound', ['It becomes louder', 'Nothing changes'], 'th is a sound you can hold: thhhhh. You cannot hold a t.', 'The Malayalam sound that is often written "th" in English letters stops the air. The English th never stops it.'),
  pick('Which pair starts with the same sound?', 'Vijay and very', ['Vijay and with', 'very and well'], 'Both use the top teeth on the bottom lip.'),
  pick('Which word has a silent w?', 'who', ['will', 'water'], '<b>who</b> starts with h: hoo. Also silent in write and wrong.'),
  type('Type the number after two.', ['three', '3'], '<b>three</b>, with air passing over the tongue. "Tree" is a plant.'),
  type('The opposite of <i>dry</i>, starting with round lips.', ['wet'], '<b>wet</b>. A <b>vet</b> is an animal doctor.'),
  type('Your mother\'s son is your ______.', ['brother'], 'bro<b>th</b>er, with voice.'),
  type('We say ______ you when someone helps us.', ['thank'], '<b>thank</b>: let the air pass.'),
] };
