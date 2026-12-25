// Lesson 1.1: useful rescue lines and good practice habits.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('fear');
export default { title: 'Lines that save you', accent: 'en-IN', items: [
  pick('You did not hear what the teacher said. What do you say?', 'Sorry, could you say that again, please?', ['What?', 'Tell once more.'], '"Could you say that again, please?" is polite and always right.', '"What?" is understood, but it sounds rude to a teacher.'),
  pick('Someone is speaking too fast. What do you say?', 'Could you speak a little slowly, please?', ['Speak slow.', 'You are too much speed.'], 'Ask with <b>could you</b> and <b>please</b>. "A little more slowly" is also right.'),
  pick('You forgot the English word for something. What is the best thing to do?', 'Describe it: "the thing you use to open a bottle"', ['Stop talking', 'Say sorry and change to Malayalam at once'], 'Describing keeps the talk going, and often the other person gives you the word.'),
  pick('You need a moment to think. What can you say?', 'Let me think for a second.', ['Wait wait wait.', 'I will tell, I will tell.'], '"Let me think for a second" gives you time and sounds calm.'),
  pick('You made a small grammar mistake while talking. What is the best thing to do?', 'Keep going, and correct it only if the meaning is lost', ['Start the whole talk again', 'Say sorry for every mistake'], 'Listeners follow your meaning. Stopping for every mistake breaks the talk more than the mistake does.'),
  pick('Which plan will help your speaking most?', '15 minutes aloud every day', ['Two hours silently every Sunday', 'Reading a grammar book before the exam'], 'Speaking is a skill of the mouth and the ear, like singing or cricket. Short, daily and aloud wins.'),
  best('I don\'t understand.', ['I am not understanding.', 'I not understand.'], 'We say <b>I don\'t understand</b>. "Understand" is not normally used with -ing.', 'In Malayalam the "now" form feels natural here, so many people say "I am not understanding".'),
  best('How do you say this in English?', ['How to say this in English?', 'How you say this in English?'], 'A full question needs <b>do you</b>: How <b>do you</b> say...?', '"How to say this" is good as a title, but it is not a full question.'),
  best('What does this word mean?', ['What is the meaning for this word mean?', 'What this word means?'], 'The pattern is <b>What does ... mean?</b> "What is the meaning of this word?" is also right.'),
  best('I am learning English.', ['I am learn English.', 'I learning English.'], '<b>am</b> + <b>learning</b>. You need both parts.'),
  best('Can you help me with this?', ['Can you help to me this?', 'You can help me this?'], 'We say help <b>me with</b> something.'),
  order('Could you say that again please?', 'Start with <b>Could you</b>, then the verb <b>say</b>.', ['please could you say that again']),
  order('What does this word mean?', 'What + does + this word + mean.'),
  order('Let me think for a second.', '<b>Let me</b> + verb: Let me think.'),
  order('How do you spell your name?', 'How + do you + spell.'),
  order('I did not understand the question.', '<b>did not</b> + understand (not "understood").'),
  type('Sorry, could you speak a little more ______, please? (not fast)', ['slowly'], 'After a verb like <i>speak</i> we use <b>slowly</b>.'),
  type('Could you say that ______, please? (one more time)', ['again', 'once more', 'one more time'], '<b>again</b> = one more time.'),
  type('What does this word ______?', ['mean'], 'After <b>does</b>, the verb has no -s: <b>mean</b>.', '"What does this word means" puts -s in two places. One is enough, and "does" already has it.'),
  type('I am sorry, I don\'t ______. (the meaning is not clear to me)', ['understand', 'get it', 'follow'], '<b>I don\'t understand.</b>'),
] };
