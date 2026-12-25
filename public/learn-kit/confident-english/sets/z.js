// Lesson 2.1: z and s.
import { maker } from '../../english/make.js';
const { pick, type } = maker('z');
// word, sound, note
const W = [
  ['zero', 'z', 'Written with z, said with z.'], ['music', 'z', 'Written with s, but it buzzes: mu-zic.'], ['listen', 's', 'A quiet s, and the t is silent: lis-en.'],
  ['easy', 'z', 'ee-zy.'], ['bus', 's', 'A quiet s at the end.'], ['is', 'z', 'Small word, buzzing end: iz.'], ['this', 's', 'thi<b>s</b>, with a quiet s.'],
  ['because', 'z', 'be-coz.'], ['busy', 'z', 'biz-y.'], ['question', 's', 'ques-chun, with a quiet s.'], ['husband', 'z', 'huz-band.'], ['please', 'z', 'pleez.'],
  ['price', 's', 'ce at the end is a quiet s.'], ['prize', 'z', 'ze at the end buzzes.'], ['his', 'z', 'hiz.'], ['science', 's', 'Both sounds are quiet: s at the start, s at the end.'],
  ['visit', 'z', 'viz-it.'], ['Tuesday', 'z', 'Tyooz-day.'],
];
export default { title: 'Buzz or no buzz', accent: 'en-IN', items: [
  ...W.map(([w, s, why]) => pick(`Say <b>${w}</b> aloud. Does its s, c or z buzz?`, s === 'z' ? 'It buzzes: z' : 'No buzz: s', [s === 'z' ? 'No buzz: s' : 'It buzzes: z'], why)),
  pick('How can you check that you are making a z and not an s?', 'Touch your throat: z shakes, s does not', ['Look at the spelling', 'Say it louder'], 'Your voice is on for z and off for s. The mouth shape is the same.'),
  pick('"I won a price." What went wrong?', 'It should be prize, with a buzz at the end', ['Nothing, it is right', 'It should be "an price"'], 'A <b>prize</b> is what you win. A <b>price</b> is what you pay.'),
  pick('Which pair has the same last sound?', 'nose and rose', ['nose and juice', 'rose and dose'], 'Both end with the buzzing z sound.'),
  type('Type the word that sounds like <i>sip</i> but starts with a buzz. You find it on a bag or trousers.', ['zip'], '<b>zip</b>.'),
  type('I close my ______ when I sleep. (they buzz at the end)', ['eyes'], '<b>eyes</b> ends with z. "Ice" ends with s.'),
] };
