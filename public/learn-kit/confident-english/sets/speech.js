// Lesson 7.1: first speech.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('spe');
export default { title: "Welcome, thank and speak", accent: 'en-IN', items: [
  pick("Which opening is best for a school assembly?", "Good morning, teachers and friends.", ["Hi guys, what's up?", "Myself Arjun."], "Greet everyone first."),
  pick("You welcome the chief guest. Say:", "It is a pleasure to welcome our chief guest, Dr Leela Nair.", ["Chief guest has come.", "I am welcome our chief guest."], "<b>It is a pleasure to welcome</b> ..."),
  pick("How many main ideas should a two-minute speech have?", "one, or at most three", ["at least ten", "none"], "People remember few things."),
  pick("You forget your line. Best:", "Stop, breathe, look at your card and go on", ["Say sorry five times", "Run off the stage"], "The pause feels long only to you."),
  pick("Where should you look?", "at three or four friendly faces, one after another", ["at the floor", "at your paper all the time"], "Look at people, and they listen."),
  pick("Thanking people at the end is called:", "a vote of thanks", ["a thanks giving vote speech", "a voting of thanks"], "<b>a vote of thanks</b>."),
  pick("Which opening makes people curious?", "Last week a seven-year-old taught me something about courage.", ["Today I am going to talk about courage.", "Courage is a noun."], "A small story opens ears."),
  pick("How should you speak on a stage?", "slower than usual, with pauses", ["faster than usual", "in one breath"], "A hall eats fast words."),
  best("I would like to thank our principal.", ["I would like to thanks our principal.", "I would like to thank to our principal."], "thank + person."),
  best("On behalf of my class, I welcome you all.", ["In behalf of my class, I welcome you all.", "On the behalf my class, I am welcoming you."], "<b>On behalf of</b> = speaking for."),
  best("Thank you for listening.", ["Thank you for listen me.", "Thanks for your kind listening to me only."], "for + -ing."),
  best("Let me begin with a question.", ["Let me to begin with a question.", "Let me beginning with a question."], "let me + plain verb."),
  best("I am honoured to speak here today.", ["I am honour to speak here today.", "I am honouring to speak here today."], "honour<b>ed</b>."),
  best("Please give them a big hand.", ["Please give them big hands.", "Please put a big clap to them."], "<b>a big hand</b> = clap for them."),
  type("On ______ of the students, thank you. (speaking for them)", ["behalf"], "<b>On behalf of</b>."),
  type("Ladies and ______, good evening.", ["gentlemen"], "A formal greeting."),
  type("Last but not ______, thank you to our cooks.", ["least"], "<b>Last but not least</b>: last in order, not in value."),
  order("It is my pleasure to welcome you all.", "A warm, formal welcome."),
  order("I would like to end with a story.", "Tell people that the end is near."),
] };
