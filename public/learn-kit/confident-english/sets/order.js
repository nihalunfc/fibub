// Lesson 1.4: word order.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('ord');
export default { title: 'Put it in English order', accent: 'en-IN', items: [
  order('I drink tea every morning.', 'Who (I), action (drink), what (tea), when (every morning).', ['every morning I drink tea']),
  order('My mother cooks fish curry.', 'Who, action, what.'),
  order('We watched a film yesterday.', 'Who, action, what, when.', ['yesterday we watched a film']),
  order('He plays cricket in the evening.', 'Who, action, what, when.', ['in the evening he plays cricket']),
  order('She reads books at night.', 'Who, action, what, when.', ['at night she reads books']),
  order('They are waiting for the bus.', 'Who, action, what.'),
  order('Arjun gave me his pen.', 'Who, action, to whom, what.'),
  order('The children are playing on the beach.', 'Who, action, where.'),
  order('I forgot my umbrella at school.', 'Who, action, what, where.'),
  order('My uncle works in Qatar.', 'Who, action, where.'),
  order('I met my teacher at the market on Sunday.', 'Place first, then time: <b>at the market</b>, <b>on Sunday</b>.', ['on Sunday I met my teacher at the market']),
  best('I bought a new bag.', ['I a new bag bought.', 'A new bag I bought it.'], 'The action comes straight after the person.'),
  best('I like mangoes very much.', ['I like very much mangoes.', 'I very much like it mangoes.'], 'Do not separate the action from its object: like <b>mangoes</b>.', 'The words "very much" go to the end.'),
  best('She speaks English well.', ['She speaks well English.', 'She English well speaks.'], 'speaks <b>English</b>, and then how: <b>well</b>.'),
  best('It is raining.', ['Rain is coming now itself.', 'Is raining.'], 'Weather needs <b>It</b> at the start.', 'In Malayalam you can leave the subject out. In English every sentence needs one, even an empty "it".'),
  best('It is hot today.', ['Today hot.', 'Is hot today.'], 'You need <b>It is</b>.'),
  best('There is a snake in the garden.', ['In the garden a snake is there.', 'A snake is there garden.'], 'New information starts with <b>There is</b>.'),
  best('He usually goes to school by bus.', ['He goes usually to school by bus.', 'He by bus goes usually to school.'], 'Usually, always, often, never go <b>before</b> the action.'),
  best('I am always hungry after school.', ['I always am hungry after school.', 'Always hungry I am after school.'], 'With am, is, are: the word <b>always</b> comes after it.'),
  pick('Which word is the action in "My little sister broke the cup"?', 'broke', ['sister', 'cup'], 'She did it: <b>broke</b>. It stands between who and what.'),
  pick('What is missing? "Went to Kochi yesterday."', 'who went', ['where', 'when'], 'English needs the person: <b>I</b> went, <b>we</b> went.', 'In Malayalam the listener guesses the person. In English you must say it.'),
  type('______ is very cold in Munnar in January.', ['It'], 'Weather and time: start with <b>It</b>.'),
  type('______ are two rivers near my house.', ['There'], '<b>There are</b> + something new.'),
  type('My phone is not working. ______ fell in the water.', ['It'], 'Say the subject again: <b>It</b> fell.'),
] };
