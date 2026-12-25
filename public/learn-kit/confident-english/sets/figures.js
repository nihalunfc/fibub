// Lesson 9.4: figures of speech.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('fig');
export default { title: "Name it and say what it does", accent: 'en-IN', items: [
  pick("Her voice was <b>like</b> warm honey.", "simile", ["metaphor", "hyperbole"], "<b>Like</b> or <b>as</b>: a simile."),
  pick("The classroom was a fish market.", "metaphor", ["simile", "alliteration"], "It says it <b>is</b>, with no like or as."),
  pick("The wind knocked at my window all night.", "personification", ["simile", "oxymoron"], "The wind does what a <b>person</b> does."),
  pick("I've told you a million times!", "hyperbole", ["simile", "onomatopoeia"], "A huge exaggeration."),
  pick("The bees buzzed and the oil hissed.", "onomatopoeia", ["metaphor", "irony"], "The word <b>sounds</b> like the thing."),
  pick("Silent snakes slid slowly.", "alliteration", ["rhyme", "hyperbole"], "The same first sound, again and again."),
  pick("There was a loud silence in the room.", "oxymoron", ["alliteration", "simile"], "Two <b>opposites</b> side by side."),
  pick("O Moon, do you ever feel alone?", "apostrophe", ["simile", "onomatopoeia"], "Talking to something that cannot answer. Not the mark in <i>don't</i>!"),
  pick("The fire station burned down. This is:", "irony", ["rhyme", "alliteration"], "The opposite of what we expect."),
  pick("He is as thin as a coconut leaf rib.", "simile", ["metaphor", "personification"], "<b>As ... as</b>."),
  pick("Time is a thief.", "metaphor", ["simile", "onomatopoeia"], "Time <b>is</b> a thief: it steals our days."),
  pick("What is the effect of \"The classroom was a fish market\"?", "We hear how noisy and crowded it was.", ["We learn the price of fish.", "It is a metaphor."], "The name is one mark. The <b>effect</b> is the other."),
  pick("What is the effect of \"The sun smiled on us\"?", "The day feels warm and friendly.", ["The sun has teeth.", "It is night."], "A smile belongs to a friend."),
  pick("Which is NOT a simile?", "I like mangoes.", ["Her hands were like ice.", "He runs like a deer."], "Here <b>like</b> is only the verb."),
  pick("The crown has made a new law. Here \"the crown\" means the king or queen. This is:", "metonymy", ["simile", "alliteration"], "A thing that is close to the person stands for the person."),
  type("Boom, crash, sizzle: words that copy ______.", ["sounds", "sound"], "Onomatopoeia copies <b>sounds</b>."),
  type("He fought ______ a lion. (simile)", ["like"], "<b>like</b> + noun."),
  type("As light ______ a feather.", ["as"], "as ... <b>as</b>."),
  order("The moon was a silver coin.", "A metaphor: the moon was a coin."),
] };
