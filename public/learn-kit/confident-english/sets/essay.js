// Lesson 8.4: essays and written speeches.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('ess');
export default { title: "Plan, write, polish", accent: 'en-IN', items: [
  pick("What should you do first?", "make a plan of three or four points", ["write the last sentence", "count the words"], "Five minutes of planning saves twenty."),
  pick("The introduction should:", "catch interest and tell the reader what you will say", ["give all your proof", "say sorry for your English"], "Hook + direction."),
  pick("Each body paragraph has:", "one point with a reason and an example", ["three different topics", "only questions"], "One paragraph, one point."),
  pick("The conclusion should:", "answer the question and leave one strong thought", ["bring a new argument", "copy the introduction"], "No new points at the end."),
  pick("Title: \"Should zoos exist?\" Which kind of essay is it?", "one that argues", ["one that tells a story", "one that gives a recipe"], "<b>Should</b> asks for reasons on both sides."),
  pick("A written speech is different from an essay because it:", "talks to the listeners: you, we, my friends", ["has no plan", "needs no ending"], "Greet, use <b>you</b> and <b>we</b>, and short sentences."),
  pick("Which hook is strongest for an essay on water?", "The well my grandfather dug is dry this year.", ["Water is a liquid.", "In this essay I will write about water."], "A picture, not a definition."),
  pick("Which sentence is more careful?", "Many people believe that phones harm sleep.", ["Everybody knows phones destroy sleep.", "Phones always kill sleep."], "<b>Many, often, may</b> are safer than always and everybody."),
  pick("Best way to cut: \"due to the fact that it was raining\"", "because it was raining", ["owing to the rainy raining", "in view of the fact of rain"], "Short is strong."),
  pick("Which one repeats itself?", "The final end result was good.", ["The result was good.", "It ended well."], "Final, end and result say the same."),
  pick("When you have finished, read your essay:", "aloud, slowly", ["never", "from the last word"], "Your ear finds mistakes that your eye misses."),
  best("There are many reasons for this.", ["There is many reasons for this.", "There are many reason for this."], "are + reasons."),
  best("On the one hand, zoos protect animals. On the other hand, cages are small.", ["In one hand, zoos protect animals. In other hand, cages are small.", "On one hand side zoos protect. On the other side hand cages small."], "<b>On the one hand ... On the other hand</b>."),
  best("In conclusion, I believe that we can do better.", ["In conclusion, I am believe that we can do better.", "At conclusion I believe we can doing better."], "believe is a verb: no am."),
  type("______ the one hand, it is cheap.", ["on"], "<b>On</b> the one hand."),
  type("In my ______, everyone should learn to swim. (view)", ["opinion", "view"], "<b>In my opinion</b>."),
  order("There are two sides to this question.", "A good way into an argument."),
  order("We can all do something small.", "A good line near the end of a speech."),
] };
