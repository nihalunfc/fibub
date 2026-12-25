// Lesson 3.6: one past mark only, and a mixed tense check for Module 3.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('did');
export default { title: 'One helper, one plain verb', accent: 'en-IN', items: [
  best('Did you go to the festival?', ['Did you went to the festival?', 'You did went to the festival?'], '<b>Did</b> is already past, so the verb is plain: go.'),
  best('I didn\'t see you.', ['I didn\'t saw you.', 'I not saw you.'], '<b>didn\'t</b> + see.'),
  best('She doesn\'t like coffee.', ['She doesn\'t likes coffee.', 'She not likes coffee.'], '<b>doesn\'t</b> has the s, so the verb is plain.'),
  best('Where did he put the keys?', ['Where he did put the keys?', 'Where did he puts the keys?'], 'Where + did he + plain verb.'),
  best('He could swim when he was five.', ['He could swam when he was five.', 'He could to swim when he was five.'], 'After <b>could</b>, plain verb.'),
  best('We had to wait for an hour.', ['We had to waited for an hour.', 'We musted wait for an hour.'], '<b>had to</b> + plain verb.'),
  best('Didn\'t they tell you?', ['Didn\'t they told you?', 'Did not they telling you?'], '<b>Didn\'t they</b> + tell.'),
  best('I did my homework.', ['I did done my homework.', 'I doed my homework.'], 'Here <b>did</b> is the main verb: do, did.'),
  best('I didn\'t do my homework.', ['I didn\'t my homework.', 'I didn\'t did my homework.'], '<b>didn\'t</b> is the helper and <b>do</b> is the action. You need both.'),
  best('Were you at school yesterday?', ['Did you at school yesterday?', 'Did you were at school yesterday?'], 'With am, is, are, was, were there is no did.'),
  best('I wasn\'t angry.', ['I didn\'t angry.', 'I didn\'t was angry.'], 'A describing word needs <b>was</b>, not did.'),
  pick('Mixed check: I ______ here since 2020.', 'have lived', ['am living', 'live'], 'since + starting point: <b>have lived</b>. (Lesson 3.4)'),
  pick('Mixed check: Be quiet, I ______.', 'am studying', ['study', 'studied'], 'Now: <b>am studying</b>. (Lesson 3.2)'),
  pick('Mixed check: She ______ a fever yesterday.', 'had', ['was having', 'has'], 'Past of have: <b>had</b>. (Lessons 3.1 and 3.3)'),
  pick('Mixed check: I ______ you tomorrow, I promise.', 'will call', ['am call', 'called'], 'A promise: <b>will</b>. (Lesson 3.5)'),
  order('Did your father come home?', 'Did + who + plain verb.'),
  order('They did not know the way.', 'did not + know.'),
  order('What did the teacher say?', 'What + did + who + say.'),
  order('Why did you not call me?', 'Why + did you + not + call.'),
  type('Did she ______ the letter? (write)', ['write'], 'After <b>did</b>: write, not wrote.'),
  type('He didn\'t ______ any money. (bring)', ['bring'], 'After <b>didn\'t</b>: bring, not brought.'),
  type('No, I ______ break it! (not, past)', ['didn\'t', 'did not'], '<b>didn\'t</b> + break.'),
] };
