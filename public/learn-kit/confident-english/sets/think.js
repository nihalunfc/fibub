// Lesson 5.4: chunks that stop translation.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('thk');
export default { title: "Whole chunks, ready to use", accent: 'en-IN', items: [
  pick("You need a moment to think. Say:", "Let me think.", ["Give time thinking.", "I will think and tell only."], "A chunk to buy time."),
  pick("You don't know a word. Say:", "It's a thing you use to cut paper.", ["(stay silent)", "I will tell in Malayalam."], "Describe it: <b>a thing you use to</b> ..."),
  pick("You agree with someone. Say:", "That's true.", ["That is having truth.", "Truth only."], "A ready chunk."),
  pick("You want to give your view. Start with:", "I think ...", ["My thinking is like ...", "In my mind there is ..."], "Short and natural."),
  pick("What does it mean to learn a chunk?", "To learn several words together as one piece", ["To learn a long list of single words", "To translate a sentence word by word"], "Then there is nothing to translate."),
  pick("It ______ on the weather.", "depends", ["is depending", "depend"], "The chunk: <b>It depends on</b> ..."),
  pick("I'm looking forward ______ the trip.", "to", ["for", "of"], "The chunk: <b>looking forward to</b>."),
  pick("I'm not sure, ______ I think it's Tuesday.", "but", ["so", "because"], "The chunk: <b>I'm not sure, but I think</b> ..."),
  pick("Best way to learn the word \"decision\":", "make a decision", ["decision = its Malayalam word", "decision, decisions"], "Learn it with its partner verb."),
  pick("Take ______ time. There's no hurry.", "your", ["the", "a"], "The chunk: <b>Take your time</b>."),
  best("I'm used to it.", ["I'm use to it.", "I'm used it."], "The chunk: <b>I'm used to it</b>."),
  best("It doesn't matter.", ["It is not mattering.", "It don't matter."], "A chunk for small problems."),
  best("What do you mean?", ["What you mean?", "What are you meaning?"], "The chunk: <b>What do you mean?</b>"),
  best("I can't remember the word.", ["Word is not coming for me.", "I'm not remembering word."], "<b>I can't remember the word</b>, then describe it."),
  best("I'd rather stay at home.", ["I rather to stay at home.", "I'd rather staying at home."], "<b>I'd rather</b> + plain verb."),
  type("It's up ______ you. (You decide.)", ["to"], "The chunk: <b>It's up to you</b>."),
  type("As far as I ______, the shop is closed. (know)", ["know"], "The chunk: <b>As far as I know</b>."),
  type("Never ______! It's not a problem. (4 letters)", ["mind"], "The chunk: <b>Never mind</b>."),
  order("What do you call this in English?", "A question that teaches you a new word every day.", ["in English what do you call this"]),
  order("I see what you mean.", "Shows that you understand."),
  order("It depends on the price.", "It depends on + thing."),
] };
