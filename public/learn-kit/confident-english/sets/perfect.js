// Lesson 3.4: present perfect, since and for.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('per');
const sf = (t, a) => pick(`I have lived here ______ ${t}.`, a, [a === 'since' ? 'for' : 'since', 'from'], a === 'since' ? `<b>${t}</b> is a starting point: since.` : `<b>${t}</b> is a length of time: for.`);
export default { title: 'Since, for, already, yet', accent: 'en-IN', items: [
  sf('2018', 'since'), sf('six years', 'for'), sf('a long time', 'for'), sf('I was a baby', 'since'), sf('last June', 'since'), sf('two weeks', 'for'),
  best('I have lived in Kollam for ten years.', ['I am living in Kollam since ten years.', 'I live in Kollam from ten years.'], 'It started in the past and is still true: <b>have lived</b>. A length of time: <b>for</b>.', 'Malayalam uses its "now" form here, so "I am living since" feels right. English needs <b>have</b>.'),
  best('She has been waiting since morning.', ['She is waiting since morning.', 'She has been waiting from the morning till.'], 'An action still going on: <b>has been waiting</b> since.'),
  best('I have known him for years.', ['I am knowing him for years.', 'I know him since years.'], '<b>have known</b>. Know takes no -ing.'),
  best('I saw that film last week.', ['I have seen that film last week.', 'I have saw that film last week.'], 'A finished time such as <b>last week</b> needs the simple past.'),
  best('I have already eaten.', ['I already have ate.', 'I am already eaten.'], '<b>have</b> + already + <b>eaten</b>.'),
  best('Have you ever been to Wayanad?', ['Did you ever been to Wayanad?', 'Have you ever went to Wayanad?'], '<b>Have you ever been</b> asks about your whole life until now.'),
  pick('My father is not here. He has ______ to Dubai.', 'gone', ['been', 'went'], '<b>gone</b>: he is there now. <b>been</b>: he went and came back.'),
  pick('I have ______ to Dubai twice. It was hot.', 'been', ['gone', 'went'], '<b>been</b>: you went and came back.'),
  pick('Have you finished ______?', 'yet', ['still', 'since'], '<b>yet</b> goes at the end of questions and "not" sentences.'),
  pick('When ______ you ______ here? In 2020.', 'did, come', ['have, come', 'did, came'], '<b>When</b> asks for a finished time, so use did.'),
  pick('Oh no, I ______ my key! I can\'t get in.', 'have lost', ['am losing', 'had lost'], 'It happened before now, and the result matters now: <b>have lost</b>.'),
  order('We have been friends for years.', 'have been + for + length.', ['for years we have been friends']),
  order('I have not seen him since Monday.', 'have not seen + since + starting point.', ['since Monday I have not seen him']),
  order('How long have you been waiting?', 'How long + have you been + -ing.'),
  type('I have studied English ______ Class 1.', ['since'], 'Class 1 is the starting point: <b>since</b>.'),
  type('It has been raining ______ three days.', ['for'], 'three days is a length: <b>for</b>.'),
  type('She has ______ a letter. (write)', ['written'], 'write, wrote, <b>written</b>.'),
] };
