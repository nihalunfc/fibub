// Lesson 3.2: present simple and present continuous.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('pre');
export default { title: 'I go or I am going', accent: 'en-IN', items: [
  pick('I ______ to school by bus every day.', 'go', ['am going', 'going'], '<b>every day</b> tells you it is a habit.'),
  pick('Look! The elephant ______ us.', 'is watching', ['watches', 'watch'], '<b>Look!</b> tells you it is happening now.'),
  pick('My father ______ in a hotel. It is his job.', 'works', ['is working', 'work'], 'A job is a lasting fact: <b>works</b>.'),
  pick('Shh! The baby ______.', 'is sleeping', ['sleeps', 'sleep'], 'Now: <b>is sleeping</b>.'),
  pick('Water ______ at 100 degrees at sea level.', 'boils', ['is boiling', 'boil'], 'A fact that is always true: <b>boils</b>.'),
  pick('Where is Amma? She ______ to a neighbour.', 'is talking', ['talks', 'talk'], 'You ask about now, so: <b>is talking</b>.'),
  pick('She ______ meat. She is a vegetarian.', 'doesn\'t eat', ['isn\'t eating', 'don\'t eat'], 'A habit, with she: <b>doesn\'t eat</b>.'),
  pick('What ______ you ______ right now?', 'are, doing', ['do, do', 'are, do'], '<b>right now</b>: are you doing.'),
  pick('What ______ your mother ______? She is a teacher.', 'does, do', ['is, doing', 'do, does'], 'To ask about a job: What <b>does</b> she <b>do</b>?'),
  best('I know the answer.', ['I am knowing the answer.', 'I am know the answer.'], '<b>know</b> happens in the head. No -ing.', '"I am knowing" is one of the most common Indian habits. Listeners notice it at once.'),
  best('I want a glass of water.', ['I am wanting a glass of water.', 'I am want a glass of water.'], '<b>want</b> takes no -ing.'),
  best('Do you understand?', ['Are you understanding?', 'Are you understand?'], '<b>understand</b> takes no -ing.'),
  best('This bag belongs to me.', ['This bag is belonging to me.', 'This bag belong to me.'], '<b>belong</b> takes no -ing.'),
  best('He goes to the gym on Mondays.', ['He is going to the gym on every Mondays.', 'He go to the gym on Mondays.'], '<b>on Mondays</b> is a habit: goes.'),
  best('It is raining, so take an umbrella.', ['It rains now, so take an umbrella.', 'It raining, so take an umbrella.'], 'Now: it <b>is raining</b>.'),
  best('I am thinking about the exam.', ['I thinking about the exam.', 'I am think about the exam.'], 'Here thinking is an activity in progress, so -ing is right. But an opinion is <b>I think</b> it is easy.'),
  order('My sister sings very well.', 'A fact about her: sings.'),
  order('They are building a new bridge.', 'In progress: are building.'),
  order('We usually eat dinner at eight.', '<b>usually</b> goes before the action.', ['usually we eat dinner at eight']),
  order('Why are you crying?', 'Why + are you + -ing.'),
  type('She ______ to music every night. (listen)', ['listens'], 'A habit, with she: <b>listens</b>.'),
  type('Wait, I am ______ my shoes. (tie)', ['tying'], 'Now: <b>tying</b>. The ie changes to y.'),
  type('The sun ______ in the east. (rise)', ['rises'], 'Always true: <b>rises</b>.'),
] };
