// Lesson 3.3: the past.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('pas');
const irregular = [['buy', 'bought'], ['teach', 'taught'], ['catch', 'caught'], ['eat', 'ate'], ['write', 'wrote'], ['give', 'gave'], ['take', 'took'], ['speak', 'spoke']];
export default { title: 'What happened yesterday?', accent: 'en-IN', items: [
  ...irregular.map(([a, b]) => type(`Yesterday form of <b>${a}</b>:`, [b], `${a}, <b>${b}</b>. Say them together three times.`)),
  pick('We ______ at home last night.', 'were', ['was', 'are'], 'We, you, they: <b>were</b>.'),
  pick('I ______ very tired after the match.', 'was', ['were', 'am'], 'I, he, she, it: <b>was</b>.'),
  pick('I ______ TV when the lights went out.', 'was watching', ['watched', 'am watching'], 'The long action was in progress: <b>was watching</b>. The short one cut it: went out.'),
  pick('While we ______ to school, we saw a peacock.', 'were walking', ['walked and', 'are walking'], 'Long action: <b>were walking</b>. Short action: saw.'),
  pick('She opened the door and ______ in.', 'came', ['was coming', 'comes'], 'One finished step after another: opened, <b>came</b>.'),
  best('I went to Kochi yesterday.', ['I had gone to Kochi yesterday.', 'I have gone to Kochi yesterday.'], 'One finished event with a time: the simple past, <b>went</b>.', 'Many people here add "had" to sound careful. Use had only when one past event came before another.'),
  best('The train had left before we reached the station.', ['The train has left before we reached the station.', 'The train leaves before we reached the station.'], 'Two past events. The earlier one takes <b>had</b>.'),
  best('He cut his finger last week.', ['He cutted his finger last week.', 'He cuts his finger last week.'], '<b>cut</b> does not change: cut, cut. Also put, hit, let.'),
  best('When I was small, I used to climb trees.', ['When I was small, I am climbing trees.', 'When I am small, I used to climb trees.'], 'Old habits: <b>used to</b> + plain verb.'),
  best('I met her two years ago.', ['I met her before two years.', 'I have met her two years ago.'], '<b>two years ago</b> counts back from now.', '"Before two years" follows the Malayalam order of words. English says two years ago.'),
  order('My uncle came home last Friday.', 'Who + past action + where + when.', ['last Friday my uncle came home']),
  order('The dog ran after the ball.', 'ran is the past of run.'),
  order('We were not late.', 'were + not.'),
  order('I lost my umbrella on the bus.', 'lost is the past of lose.'),
] };
