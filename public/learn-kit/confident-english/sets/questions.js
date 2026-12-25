// Lesson 1.5: questions.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('qs');
export default { title: 'Asking questions', accent: 'en-IN', items: [
  best('Where are you going?', ['Where you are going?', 'You are going where?'], 'Swap: <b>are you</b>, not "you are".'),
  best('Do you like football?', ['You like football?', 'Are you like football?'], 'No am, is, are or can in the sentence, so bring in <b>do</b>.', '"You like football?" with a rising voice is heard among friends, but learn the full form first.'),
  best('Does she speak Tamil?', ['Does she speaks Tamil?', 'Do she speak Tamil?'], '<b>Does</b> takes the -s, so the verb has none: does she <b>speak</b>.'),
  best('Did you eat lunch?', ['Did you ate lunch?', 'You did eat lunch?'], '<b>Did</b> shows the past, so the verb stays plain: <b>eat</b>.'),
  best('What is your name?', ['What your name is?', 'Your name is what?'], 'Question word, then <b>is</b>, then the rest.'),
  best('Why are you late?', ['Why you are late?', 'Why you late?'], 'Why + <b>are you</b>.'),
  best('When does the train leave?', ['When the train leaves?', 'When does the train leaves?'], 'When + <b>does</b> + the train + <b>leave</b>.'),
  best('How many brothers do you have?', ['How much brothers you have?', 'How many brothers you are having?'], '<b>How many</b> for things you count, then <b>do you have</b>.'),
  best('Can I sit here?', ['I can sit here?', 'Can I to sit here?'], 'Swap I can to <b>Can I</b>, then the plain verb.'),
  best('Who told you that?', ['Who did told you that?', 'Who you told that?'], 'When <b>who</b> is the person who did it, you do not need "did".'),
  best('Which number child are you in your family?', ['How many-th child you are?', 'You are how much child?'], 'English has no exact one-word question for this. "Are you the eldest?" is another easy way.', 'Malayalam has a neat single word for "which in order". English does not, so do not hunt for it.'),
  pick('______ you ready?', 'Are', ['Do', 'Is'], '"You are ready" becomes <b>Are</b> you ready?'),
  pick('______ your father work here?', 'Does', ['Is', 'Do'], '"Your father works here" has no helper, so use <b>Does</b>.'),
  pick('______ they come to the party last night?', 'Did', ['Do', 'Were'], 'Last night is past: <b>Did</b>.'),
  pick('______ is this bag? It is mine.', 'Whose', ['Who', 'Whom'], '<b>Whose</b> asks about the owner.'),
  pick('Someone asks "Don\'t you like tea?" You do NOT like tea. What do you say?', 'No, I don\'t.', ['Yes, I don\'t.', 'Yes.'], 'In English, <b>No</b> goes with "I don\'t".', 'In Malayalam we often agree with the question, so "yes" can slip out.'),
  order('Where do you live?', 'Where + do you + live.'),
  order('What time does the shop open?', 'What time + does + the shop + open.'),
  order('Have you finished your homework?', '<b>Have you</b> + finished.'),
  order('Why did he go home early?', 'Why + did he + go.'),
  order('Are you coming with us?', '<b>Are you</b> + coming.'),
  type('Where ______ you go yesterday?', ['did'], 'Yesterday: <b>did</b>.'),
  type('Does he ______ in Kollam? (live)', ['live'], 'After <b>does</b>, no -s.'),
  type('How ______ is this pen? It is ten rupees.', ['much'], '<b>How much</b> asks the price.'),
] };
