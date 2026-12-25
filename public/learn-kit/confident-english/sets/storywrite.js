// Lesson 8.5: write a story.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('stw');
export default { title: "Write it so they turn the page", accent: 'en-IN', items: [
  pick("Which first line makes you read on?", "The parcel was ticking.", ["It was a normal day.", "I am going to write a story."], "Start where something is already happening."),
  pick("What does every story need?", "someone who wants something, and something in the way", ["a king and a queen", "a moral at the end"], "Want + problem = story."),
  pick("Show, don't tell: \"She was nervous.\"", "She folded the ticket until it tore.", ["She was very, very nervous.", "She felt nervousness."], "The hands tell us."),
  pick("Show, don't tell: \"The house was old.\"", "The stairs groaned under my feet.", ["The house was very old.", "It was an old, old house."], "Use the ears, not only the eyes."),
  pick("Which has the best verb?", "The boy crept past the sleeping dog.", ["The boy went slowly past the dog.", "The boy passed by going past the dog."], "<b>crept</b> = went slowly and quietly."),
  pick("How many characters are best in a one-page story?", "two or three", ["ten", "none"], "The reader must know them."),
  pick("Which is correct?", "\"Run!\" shouted Biju.", ["\"Run\"! Shouted Biju.", "Run! \"shouted Biju.\""], "The mark goes inside, and shouted has a small s."),
  pick("When someone new begins to speak in a story, you:", "start a new line", ["use a new colour", "write in capitals"], "New speaker, new line."),
  pick("Which ending is weakest?", "Then I woke up. It was all a dream.", ["She put the key back, and smiled.", "The parcel had stopped ticking."], "The reader feels cheated by a dream."),
  pick("Your story gets faster when the sentences get:", "shorter", ["longer", "older"], "He ran. The door. Locked."),
  pick("The hint you give early and use later is like:", "a seed", ["a full stop", "a title"], "Plant a <b>seed</b> early, and the ending feels right."),
  best("He opened the box and gasped.", ["He opened the box and gasps.", "He open the box and gasped."], "Keep the same tense."),
  best("\"Where are you going?\" she asked.", ["\"Where are you going\" she asked?", "\"Where are you going?\" She asked."], "The question mark goes inside, and she has a small s."),
  best("The rain drummed on the tin roof.", ["The rain was made sound on the tin roof.", "The rain sounded on the roof of tin sound."], "One exact verb: drummed."),
  type("The old gate ______ (creak) open. (past)", ["creaked"], "creak, <b>creaked</b>."),
  type("A person in a story is called a ______. (ch...)", ["character"], "<b>character</b>."),
  order("Nobody had opened that door for years.", "A first line that asks a question in your mind.", ["for years nobody had opened that door"]),
  order("The last bus had already gone.", "A problem in one sentence.", ["the last bus already had gone"]),
] };
