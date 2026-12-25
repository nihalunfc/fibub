// Lesson 4.3: matching the verb.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('agr');
export default { title: "Matching the verb", accent: 'en-IN', items: [
  pick("One of my friends ______ in Doha.", "lives", ["live", "are living"], "The subject is <b>one</b>, so <b>lives</b>."),
  pick("Everybody ______ here.", "is", ["are", "were"], "<b>Everybody</b> counts as one: is."),
  pick("The boys in my class ______ noisy.", "are", ["is", "was"], "The boys are noisy, not the class."),
  pick("The box of mangoes ______ heavy.", "is", ["are", "were"], "The box is heavy."),
  pick("Each student ______ a book.", "has", ["have", "are having"], "<b>Each</b> student: one, so has."),
  pick("My mother and father ______ teachers.", "are", ["is", "was"], "Two people: are."),
  pick("The news ______ good.", "is", ["are", "were"], "<b>News</b> ends in s but counts as one."),
  pick("Mathematics ______ my favourite subject.", "is", ["are", "have"], "Mathematics and physics are each one subject."),
  pick("The police ______ coming.", "are", ["is", "was"], "<b>Police</b> means many officers: are."),
  pick("People ______ kind here.", "are", ["is", "was"], "<b>People</b> is already plural."),
  pick("There ______ two buses in the morning.", "are", ["is", "was"], "Two buses: there are."),
  pick("There ______ a lot of traffic today.", "is", ["are", "were"], "Traffic cannot be counted: there is."),
  best("One of my friends is a singer.", ["One of my friend is a singer.", "One of my friends are a singer."], "friend<b>s</b> (many) + <b>is</b> (one)."),
  best("One of the best teachers is leaving.", ["One of the best teacher is leaving.", "One of the best teachers are leaving."], "teacher<b>s</b> + <b>is</b>."),
  best("I bought new furniture.", ["I bought new furnitures.", "I bought a new furnitures."], "<b>Furniture</b> has no plural."),
  best("She gave me some information.", ["She gave me some informations.", "She gave me an information."], "<b>Information</b> has no plural."),
  best("The children are playing.", ["The childrens are playing.", "The children is playing."], "<b>Children</b> is already plural."),
  best("He bought two pairs of trousers.", ["He bought two trouser.", "He bought two pair of trouser."], "Trousers, scissors, glasses always end in s. Count them in pairs."),
  best("Five hundred rupees is enough.", ["Five hundred rupees are enough.", "Five hundred rupee are enough."], "One amount of money: is."),
  type("Nobody ______ the answer. (know)", ["knows"], "<b>Nobody</b> counts as one: knows."),
  type("Every room ______ a fan. (have)", ["has"], "<b>Every</b> room: has."),
  type("One of the ______ is broken. (chair)", ["chairs"], "One of the + many: chairs."),
  order("One of my cousins works in Chennai.", "One of my + cousins + works.", ["one of my cousins in Chennai works"]),
  order("Everyone in my family likes fish.", "Everyone ... likes."),
] };
