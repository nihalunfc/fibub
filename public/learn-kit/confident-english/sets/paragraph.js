// Lesson 8.1: a clear paragraph.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('par');
export default { title: "One paragraph, one idea", accent: 'en-IN', items: [
  pick("The first sentence of a paragraph usually:", "tells the main idea", ["gives a small detail", "says thank you"], "This is the <b>topic sentence</b>."),
  pick("Topic: Our well is the heart of our house. Which sentence does NOT belong?", "My brother likes cricket.", ["We drink from it every day.", "Neighbours come to it in April."], "Cricket has nothing to do with the well. Cut it."),
  pick("Topic: Cycling to school is good for you. Best support:", "It gives you forty minutes of exercise a day.", ["Cycles have two wheels.", "My school is painted yellow."], "The support must prove the main idea."),
  pick("When do you start a new paragraph?", "when you start a new idea", ["after every sentence", "only at the end of the page"], "New idea, new paragraph."),
  pick("Which joining word adds one more point?", "Also,", ["However,", "Because of this,"], "<b>Also</b>, in addition, besides."),
  pick("Which joining word turns to the opposite side?", "However,", ["For example,", "Also,"], "<b>However</b>, but, on the other hand."),
  pick("Which joining word brings a result?", "As a result,", ["For example,", "However,"], "<b>As a result</b>, so, therefore."),
  pick("Which word is the most exact? The old man ______ across the yard.", "shuffled", ["went", "did"], "An exact verb draws the picture for you."),
  pick("Choose the correct one:", "My town is small, but it is never quiet.", ["My town is small, it is never quiet.", "My town is small but, it is never quiet."], "Two sentences need a joining word or a full stop, not only a comma."),
  pick("Which has the right capitals?", "On Monday we visited Wayanad with Mr Paul.", ["On monday we visited wayanad with mr Paul.", "On Monday We Visited Wayanad with mr paul."], "Days, places, names and the word I take capitals."),
  pick("Its or it's? The dog hurt ______ leg.", "its", ["it's", "its'"], "<b>it's</b> = it is. The dog hurt it is leg? No: <b>its</b>."),
  pick("Their, there or they're? ______ house is near the river.", "Their", ["There", "They're"], "Belonging to them: <b>their</b>."),
  pick("The last sentence of a paragraph can:", "close the idea or lead to the next one", ["begin a completely new topic", "repeat the first sentence word for word"], "Close the door gently."),
  best("I like mangoes, bananas and jackfruit.", ["I like mangoes bananas, and, jackfruit.", "I like mangoes and bananas and and jackfruit."], "Commas in a list, <b>and</b> before the last."),
  best("Where is the library?", ["Where is the library.", "where is the Library?"], "A question ends with a question mark."),
  best("\"Come in,\" said the teacher.", ["\"Come in\" said the teacher,", "Come in, \"said the teacher.\""], "The comma stays inside the speech marks."),
  type("You are, short form: ______", ["you're", "you’re"], "<b>you're</b> = you are. <b>your</b> = belonging to you."),
  type("For ______, a small lamp uses less power. (to give a case)", ["example", "instance"], "<b>For example</b>."),
  order("First we cleaned the pond.", "First + sentence.", ["we cleaned the pond first"]),
  order("This is why I love the rain.", "A good closing sentence."),
] };
