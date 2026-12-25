// Lesson 3.5: talking about the future.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('fut');
export default { title: 'Plans, promises and guesses', accent: 'en-IN', items: [
  pick('The phone is ringing. "OK, ______ it."', 'I\'ll get', ['I\'m going to get', 'I get'], 'You decide at this moment: <b>I\'ll</b>.'),
  pick('We have bought the tickets. We ______ to Chennai on Friday.', 'are going', ['go to', 'will gone'], 'It is arranged, with a day: <b>are going</b>.'),
  pick('Look at those black clouds. It ______.', 'is going to rain', ['is raining tomorrow', 'rains'], 'You can see the sign now: <b>is going to rain</b>.'),
  pick('I promise I ______ anyone.', 'won\'t tell', ['am not telling to', 'don\'t telling'], 'A promise: <b>will</b> or <b>won\'t</b>.'),
  pick('I think India ______ the match.', 'will win', ['is winning tomorrow', 'wins yesterday'], 'A guess with <b>I think</b>: will.'),
  pick('My sister has a plan. She ______ medicine.', 'is going to study', ['will studying', 'study'], 'She decided before: <b>is going to</b>.'),
  pick('The train ______ at 6.15 tomorrow.', 'leaves', ['is leave', 'will leaving'], 'A timetable takes the simple present: <b>leaves</b>.'),
  pick('I will call you when I ______ home.', 'get', ['will get', 'got'], 'After <b>when, if, before, after</b>, use the present, not will.', 'Both parts are in the future, so people put will in both. English needs it only once.'),
  pick('If it ______ tomorrow, we will stay at home.', 'rains', ['will rain', 'rained'], 'After <b>if</b>: the present.'),
  best('I will help you.', ['I will helping you.', 'I will to help you.'], 'After <b>will</b>, use the plain verb.'),
  best('She will be here soon.', ['She will here soon.', 'She will is here soon.'], 'will + <b>be</b> + place.'),
  best('What are you doing this evening?', ['What you will do this evening?', 'What are you do this evening?'], 'To ask about plans, <b>are you doing</b> is friendly and natural.'),
  best('I won\'t be late.', ['I willn\'t be late.', 'I will not late.'], 'will not becomes <b>won\'t</b>. Keep <b>be</b>.'),
  best('Shall we go?', ['We shall go, no?', 'Shall we going?'], '<b>Shall we</b> suggests something to do together.'),
  best('I am going to buy a cycle.', ['I am going to buying a cycle.', 'I going to buy a cycle.'], 'am + going to + plain verb.'),
  order('We are going to paint the house.', 'are going to + plain verb.'),
  order('I will see you on Monday.', 'will + plain verb + when.', ['on Monday I will see you']),
  order('What will you do after school?', 'What + will you + do.', ['after school what will you do']),
  order('She is coming home tomorrow.', 'An arranged plan: is coming.', ['tomorrow she is coming home']),
  type('Don\'t worry. I ______ forget. (will not, short form)', ['won\'t'], '<b>won\'t</b> = will not.'),
  type('We are ______ to visit my aunt on Sunday. (plan)', ['going'], 'are <b>going</b> to visit.'),
  type('I will tell him when he ______. (come)', ['comes'], 'After <b>when</b>: the present, comes.'),
] };
