// Lesson 1.6: polite English.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('pol');
export default { title: 'Say it politely', accent: 'en-IN', items: [
  pick('You want your friend\'s pen for a minute.', 'Can I borrow your pen, please?', ['Give your pen.', 'I need pen.'], '<b>Can I borrow...</b> with please. "Give" alone is an order.', 'In Malayalam politeness can sit inside the verb ending. In English it sits in extra words: can, could, please.'),
  pick('You want the teacher to explain again.', 'Sir, could you explain that again, please?', ['Sir, tell that again.', 'Sir, I want explanation.'], '<b>Could you</b> is softer than can you, so it suits a teacher.'),
  pick('You are late for class. What do you say at the door?', 'Sorry I\'m late. May I come in?', ['I am late, I am coming.', 'Excuse me, late.'], 'Say sorry, then ask with <b>May I</b>.'),
  pick('You step on someone\'s foot on the bus.', 'I\'m so sorry!', ['Excuse me!', 'No problem!'], '<b>Sorry</b> comes after a mistake. <b>Excuse me</b> comes before you disturb someone.'),
  pick('You want to walk past people in a queue.', 'Excuse me, please.', ['Sorry for you.', 'Move, move.'], '<b>Excuse me</b> before you disturb someone.'),
  pick('Someone says "Thank you."', 'You\'re welcome.', ['Mention not.', 'Same to you.'], '<b>You\'re welcome</b>, <b>No problem</b> or <b>Any time</b>.', '"Mention not" is an old Indian habit. People outside India will not know it.'),
  pick('Someone says "Happy Onam!"', 'Thank you, same to you!', ['You\'re welcome.', 'No problem.'], '<b>Same to you</b> returns a wish.'),
  pick('Your aunt offers more rice and you are full.', 'No, thank you. I\'m full. It was very tasty.', ['I don\'t want.', 'Enough, stop.'], 'No + thank you + a reason + something nice.'),
  pick('Your friend asks you to come out, but you have an exam.', 'I\'d love to, but I have an exam tomorrow.', ['No.', 'I will not come.'], '<b>I\'d love to, but</b> + reason is a kind way to say no.'),
  pick('You call a shop and want the price of a schoolbag.', 'Could you tell me the price of this bag, please?', ['Tell me the rate.', 'Bag what rate?'], '<b>Could you tell me</b> softens a direct question.'),
  pick('You arrive at the office and want to see the principal.', 'Good morning. Could I speak to the principal, please?', ['I want to see principal.', 'Principal is there?'], 'Greet, then <b>Could I speak to</b>.'),
  best('Could you open the window, please?', ['Could you opened the window, please?', 'Could you to open the window, please?'], 'After <b>could you</b>, use the plain verb.'),
  best('I would like a cup of tea.', ['I would like to a cup of tea.', 'I would liking a cup of tea.'], '<b>I would like</b> + a thing.'),
  best('Thank you for helping me.', ['Thank you to help me.', 'Thanks for help to me.'], 'Thank you <b>for</b> + -ing.'),
  best('Sorry for the trouble.', ['Sorry for trouble to you.', 'Sorry about to trouble.'], '<b>Sorry for the trouble</b> is a fixed line. Learn it whole.'),
  best('Would you like some water?', ['Do you like water now?', 'You want water?'], 'To offer: <b>Would you like...?</b>', '"Do you like water?" asks if you enjoy water in general.'),
  order('Could you help me with this please?', 'Could you + help + me + with this.', ['please could you help me with this']),
  order('May I use your phone?', '<b>May I</b> + verb.'),
  order('Would you like to join us?', '<b>Would you like to</b> + verb.'),
  order('Thank you for your help.', 'Thank you <b>for</b>.'),
  type('______ I come in, ma\'am?', ['May', 'Can', 'Could'], '<b>May I</b> is the most formal; can and could are right too.'),
  type('I am sorry ______ being late.', ['for', 'about'], 'sorry <b>for</b> + -ing.'),
] };
