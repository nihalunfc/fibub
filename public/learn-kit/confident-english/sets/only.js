// Lesson 5.3: only, itself, simply, also.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('onl');
export default { title: "Words we overuse", accent: 'en-IN', items: [
  pick("Meaning: he drinks tea and nothing else.", "He drinks only tea.", ["Only he drinks tea.", "He drinks tea itself."], "Put <b>only</b> just before the word it limits."),
  pick("Meaning: no other person knows.", "Only Ravi knows.", ["Ravi knows only.", "Ravi only itself knows."], "<b>Only</b> before the person."),
  pick("\"I am coming now only.\" Say:", "I've just come.", ["I am now itself coming.", "Now only I came."], "<b>just</b> = a very short time ago."),
  pick("\"Do it today itself.\" Clear everywhere:", "Do it today.", ["Do it today only.", "Today itself only do it."], "Say <b>today</b> strongly. The voice does the work of <i>itself</i>."),
  pick("\"Why are you standing there?\" No special reason. Say:", "No reason.", ["Simply.", "Simply only."], "<b>No reason</b> or <b>Just like that</b>."),
  pick("\"He was simply shouting at me.\" Meaning: without a reason. Say:", "He was shouting at me for no reason.", ["He was only shouting at me.", "He shouted at me itself."], "<b>for no reason</b>."),
  pick("She sings, and she ______ dances.", "also", ["too", "only"], "<b>also</b> goes before the main verb."),
  pick("I like it ______. (at the end)", "too", ["also only", "itself"], "At the end, <b>too</b> or <b>as well</b> is best."),
  pick("I don't like it ______.", "either", ["too", "also"], "After <i>not</i>, use <b>either</b>."),
  pick("The cat opened the door by ______.", "itself", ["it only", "itselves"], "Here <b>itself</b> is right: the cat, without help."),
  best("We have only two tickets.", ["We have two tickets only there.", "Only we have two tickets itself."], "<b>only</b> before two tickets."),
  best("I live right here.", ["I live here only.", "I live here itself."], "<b>right here</b> makes <i>here</i> strong."),
  best("That's exactly what I said.", ["That only I said.", "That itself I said only."], "<b>exactly</b> points hard at one thing."),
  best("Even my grandmother uses a phone.", ["My grandmother also itself uses a phone.", "My grandmother only uses a phone also."], "Surprising: <b>even</b>."),
  best("She is my sister too.", ["She also is my sister also.", "She too is my sister also."], "Say it once: also or too."),
  best("I'll finish it this evening.", ["I'll finish it this evening itself only.", "This evening only itself I'll finish."], "The time word is enough."),
  best("I was just joking.", ["I simply told.", "Simply I was telling only."], "<b>just joking</b>."),
  type("He eats fish, and he eats meat ______. (3 letters)", ["too"], "At the end: <b>too</b>."),
  type("I can't come, and my brother can't come ______. (after not)", ["either"], "After not: <b>either</b>."),
  order("I have only ten rupees.", "only + ten rupees."),
] };
