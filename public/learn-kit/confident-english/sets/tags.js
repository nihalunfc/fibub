// Lesson 4.4: question tags.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('tag');
export default { title: "Isn't it, don't you, did she", accent: 'en-IN', items: [
  pick("You are Rahul's sister, ______?", "aren't you", ["isn't it", "are you"], "You are, <b>aren't you</b>?"),
  pick("It's hot today, ______?", "isn't it", ["is it", "doesn't it"], "It is, <b>isn't it</b>? Here isn't it is right."),
  pick("He plays well, ______?", "doesn't he", ["isn't it", "isn't he"], "plays = does play, so <b>doesn't he</b>?"),
  pick("You like fish, ______?", "don't you", ["isn't it", "aren't you"], "like = do like, so <b>don't you</b>?"),
  pick("They went home, ______?", "didn't they", ["isn't it", "weren't they"], "went = did go, so <b>didn't they</b>?"),
  pick("She can't swim, ______?", "can she", ["can't she", "isn't it"], "A <i>not</i> sentence takes a yes tag: <b>can she</b>?"),
  pick("You don't eat meat, ______?", "do you", ["don't you", "isn't it"], "don't ... <b>do you</b>?"),
  pick("We have met before, ______?", "haven't we", ["didn't we", "isn't it"], "have met ... <b>haven't we</b>?"),
  pick("Anu wasn't there, ______?", "was she", ["wasn't she", "was Anu"], "wasn't ... <b>was she</b>? Use she, not the name."),
  pick("The bus will stop here, ______?", "won't it", ["will not it", "isn't it"], "will ... <b>won't it</b>?"),
  pick("Your parents are coming, ______?", "aren't they", ["isn't it", "aren't your parents"], "Parents: <b>they</b>."),
  pick("Let's go, ______?", "shall we", ["let we", "don't we"], "A special one: Let's ... <b>shall we</b>?"),
  pick("I'm late, ______?", "aren't I", ["amn't I", "isn't it"], "A special one: I am ... <b>aren't I</b>?"),
  best("You finished the work, didn't you?", ["You finished the work, isn't it?", "You finished the work, don't you?"], "finished = did finish."),
  best("She is your teacher, isn't she?", ["She is your teacher, isn't it?", "She is your teacher, is she not it?"], "She is ... <b>isn't she</b>?"),
  best("He never smiles, does he?", ["He never smiles, doesn't he?", "He never smiles, isn't it?"], "<b>Never</b> already means not, so the tag is yes: does he?"),
  pick("\"You aren't angry, are you?\" You are NOT angry. Say:", "No, I'm not.", ["Yes, I'm not.", "Yes, not angry."], "In English <b>no</b> goes with not: No, I'm not."),
  pick("\"You didn't eat, did you?\" You did NOT eat. Say:", "No, I didn't.", ["Yes, I didn't.", "Yes, not eaten."], "<b>No</b> goes with didn't."),
  type("It's your turn, ______ it?", ["isn't"], "It is ... <b>isn't it</b>?"),
  type("You speak Tamil, ______ you?", ["don't"], "speak = do speak: <b>don't you</b>?"),
  type("We didn't win, ______ we?", ["did"], "didn't ... <b>did we</b>?"),
] };
