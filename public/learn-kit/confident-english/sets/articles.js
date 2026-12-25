// Lesson 4.1: a, an, the or no word.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('art');
export default { title: "A, an, the or nothing", accent: 'en-IN', items: [
  pick("My aunt is ______ engineer.", "an", ["a", "no word"], "One job, and <b>engineer</b> starts with a vowel sound: <b>an</b>."),
  pick("There is ______ dog at the gate. ______ dog is barking.", "a, The", ["the, A", "a, A"], "First time: <b>a</b> dog. Now we both know which one: <b>the</b> dog."),
  pick("Can you close ______ door, please?", "the", ["a", "no word"], "The listener knows which door you mean: <b>the</b>."),
  pick("I waited for ______ hour.", "an", ["a", "the"], "The h in <b>hour</b> is silent, so the word starts with a vowel sound."),
  pick("She studies at ______ university in Kochi.", "a", ["an", "no word"], "<b>University</b> starts with the sound <i>yoo</i>, so <b>a</b>."),
  pick("______ water in this well is sweet.", "The", ["A", "no word"], "A particular water: the water in this well."),
  pick("We drink ______ water every day.", "no word", ["a", "the"], "Water in general, not counted: no small word."),
  pick("______ sun rises in the east.", "The", ["A", "no word"], "There is only one: <b>the</b> sun."),
  pick("He plays ______ football after school.", "no word", ["the", "a"], "Games take no small word."),
  pick("I go to ______ school by bus.", "no word", ["a", "an"], "As a student going to study: <b>go to school</b>."),
  pick("It was ______ best film of the year.", "the", ["a", "no word"], "Best, tallest, first: use <b>the</b>."),
  pick("My father works in ______ Dubai.", "no word", ["the", "a"], "Cities take no small word."),
  pick("They live in ______ UAE.", "the", ["no word", "an"], "Names with <b>Emirates</b>, <b>States</b> or <b>Kingdom</b> take <b>the</b>: the UAE, the US, the UK."),
  pick("I need ______ advice.", "some", ["an", "a"], "<b>Advice</b> cannot be counted. Say <b>some advice</b> or <b>a piece of advice</b>."),
  best("I bought a new umbrella.", ["I bought new umbrella.", "I bought an new umbrella."], "The next word is <b>new</b>, which starts with n, so <b>a</b>."),
  best("She is an honest person.", ["She is a honest person.", "She is honest person."], "The h is silent: <b>an</b> honest person."),
  best("He is a doctor.", ["He is doctor.", "He is the a doctor."], "One person with one job: <b>a</b> doctor."),
  best("Children like ice cream.", ["The children likes the ice cream.", "A children like ice cream."], "Children and ice cream in general: no small word."),
  best("What a beautiful day!", ["What beautiful day!", "What the beautiful day!"], "<b>What a</b> + one thing."),
  type("I saw ______ elephant near the temple pond. (a / an / the)", ["an"], "First time, vowel sound: <b>an</b>."),
  type("I bought a pen and a book. ______ pen was cheap. (a / an / the)", ["the"], "Now we know which pen: <b>the</b>."),
  order("My brother is a teacher.", "is + a + job."),
  order("We saw an old film.", "<b>an</b> because old starts with a vowel sound."),
] };
