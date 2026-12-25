// Lesson 3.1: am, is, are, have, has.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('be');
export default { title: 'Am, is, are, have', accent: 'en-IN', items: [
  best('My brother is tall.', ['My brother tall.', 'My brother has tall.'], 'A describing word needs <b>is</b>: is tall.', 'In Malayalam the sentence can stop at "tall". English needs the small word.'),
  best('I am hungry.', ['I have hungry.', 'I hungry.'], 'Hungry, thirsty, tired and sleepy go with <b>am, is, are</b>.'),
  best('I have a headache.', ['I am having headache.', 'I am headache.'], 'Illness and pain: <b>I have a</b> headache.'),
  best('We have two cows.', ['We are having two cows.', 'We has two cows.'], 'Owning is not an action, so no -ing.'),
  best('She has long hair.', ['She is long hair.', 'She is having long hair.'], 'She <b>has</b> + a thing. She <b>is</b> + a describing word.'),
  best('Are you free today?', ['Do you free today?', 'You are having free today?'], '<b>free</b> is a describing word, so use <b>are</b>.'),
  best('Do you have a pen?', ['Are you having a pen?', 'Do you has a pen?'], 'Have (own) makes its question with <b>do</b>.'),
  best('He doesn\'t have a phone.', ['He is not having a phone.', 'He doesn\'t has a phone.'], 'After <b>doesn\'t</b>, use the plain word <b>have</b>.'),
  best('We are having lunch now.', ['We have lunching now.', 'We having lunch now.'], 'Here <b>have</b> means eat. Eating is an action, so -ing is right.', 'The rule is about owning. Having lunch, having a bath and having fun are all actions.'),
  best('My parents are at work.', ['My parents is at work.', 'My parents at work.'], 'Two people: <b>are</b>.'),
  best('I agree with you.', ['I am agree with you.', 'I am agreeing with you.'], '<b>agree</b> is already an action word. Do not add am.'),
  pick('I ______ fifteen years old.', 'am', ['have', 'has'], 'Age goes with <b>am, is, are</b>.'),
  pick('The mangoes ______ sweet.', 'are', ['is', 'have'], 'More than one: <b>are</b>.'),
  pick('Meera ______ a new bicycle.', 'has', ['is', 'have'], 'He, she, it: <b>has</b>.'),
  pick('It ______ very hot in April.', 'is', ['has', 'are'], 'Weather: it <b>is</b>.'),
  pick('My friends ______ not in school today.', 'are', ['is', 'have'], 'Friends: <b>are not</b>.'),
  order('My shoes are wet.', 'Who or what + are + describing word.'),
  order('She has a small garden.', 'She + has + thing.'),
  order('Do you have any questions?', 'Do you have + thing.'),
  order('I am not ready yet.', 'I am + not + describing word.'),
  type('He ______ a cold, so he is at home. (illness)', ['has'], 'He <b>has</b> a cold.'),
  type('______ you tired?', ['Are'], '<b>Are</b> you tired?'),
  type('My grandmother ______ eighty years old.', ['is'], 'Age: she <b>is</b> eighty.'),
] };
