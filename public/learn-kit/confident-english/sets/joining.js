// Lesson 4.6: joining sentences.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('joi');
export default { title: "Joining sentences", accent: 'en-IN', items: [
  pick("I took an umbrella ______ it was raining.", "because", ["so", "although"], "The rain is the reason: <b>because</b>."),
  pick("It was raining, ______ I took an umbrella.", "so", ["because", "although"], "The umbrella is the result: <b>so</b>."),
  pick("______ he was tired, he finished the work.", "Although", ["Because", "So"], "A surprise: <b>although</b>."),
  pick("She studied hard, ______ she did not win.", "but", ["so", "because"], "Against what we expect: <b>but</b>."),
  pick("The man ______ sells flowers is my uncle.", "who", ["which", "he"], "A person: <b>who</b>."),
  pick("The bus ______ goes to Kollam is late.", "which", ["who", "it"], "A thing: <b>which</b> or that."),
  pick("This is the house ______ I was born.", "where", ["which", "who"], "In that place: <b>where</b>."),
  pick("The girl ______ bag was lost is crying.", "whose", ["who", "who's"], "Her bag: <b>whose</b> bag."),
  pick("Wait here ______ I come back.", "until", ["by", "since"], "Up to that time: <b>until</b>."),
  pick("I was reading ______ the power went off.", "when", ["so", "whose"], "The moment it happened: <b>when</b>."),
  pick("We stayed at home ______ the rain.", "because of", ["because", "although"], "Before a thing, not a sentence: <b>because of</b>."),
  best("Although it was late, we walked home.", ["Although it was late, but we walked home.", "Although it was late, so we walked home."], "One join is enough: although <b>or</b> but, never both."),
  best("Because I was ill, I stayed at home.", ["Because I was ill, so I stayed at home.", "Because I was ill that is why I stayed at home."], "Because <b>or</b> so, never both."),
  best("The boy who won the race is my cousin.", ["The boy who he won the race is my cousin.", "The boy won the race is my cousin."], "<b>who</b> takes the place of he."),
  best("This is the book that I bought.", ["This is the book that I bought it.", "This is the book who I bought."], "<b>that</b> takes the place of it."),
  best("I like tea, but my sister likes coffee.", ["I like tea, my sister likes coffee.", "I like tea but, my sister likes coffee."], "Two sentences need a joining word, and the comma goes before it."),
  best("He is not only kind but also funny.", ["He is not only kind also funny.", "He is only not kind but funny."], "not only ... <b>but also</b>."),
  type("I was late ______ I missed the bus. (reason)", ["because", "as", "since"], "The reason: <b>because</b>."),
  type("The teacher ______ taught me maths has retired.", ["who", "that"], "A person: <b>who</b>."),
  order("I cannot come because I am ill.", "result + because + reason.", ["because I am ill I cannot come"]),
  order("The woman who lives next door is a nurse.", "The woman [who lives next door] is a nurse."),
] };
