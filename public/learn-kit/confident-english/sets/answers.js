// Lesson 9.5: answering questions.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('ans');
export default { title: "Find it, prove it, say it", accent: 'en-IN', groups: { q1: { title: 'Read the passage.', passage: '<p>Every evening at five, Raghavan opened the gate of the small park, although nobody had asked him to. He had done it since his wife died. He swept the leaves into a neat heap, checked the two swings, and wiped the bench by the pond, the left side first.</p><p>Children came. They called him Park Uncle, and he complained loudly about their noise. But when the new officer wanted to close the park to make space for cars, it was Raghavan who sat on the bench for three days in the rain, on the right side, and would not move.</p>' } }, items: [
  { ...pick("What time did Raghavan open the gate?", "at five every evening", ["at three", "after the rain"], "A <b>find it</b> question. The words are in the text."), group: 'q1' },
  { ...pick("Why does he wipe the left side of the bench first?", "Probably because his wife used to sit there.", ["The left side is dirtier, the text says.", "The officer told him to."], "A <b>think</b> question. He sits on the right side, and he began after his wife died."), group: 'q1' },
  { ...pick("He \"complained loudly about their noise\". Did he dislike the children?", "No. He looked after their park and fought for it.", ["Yes, he closed the gate.", "The text says he hated them."], "What people do tells you more than what they say."), group: 'q1' },
  { ...pick("Which line best proves that he loved the park?", "He sat on the bench for three days in the rain and would not move.", ["Children came.", "The officer was new."], "Choose the line that would convince someone."), group: 'q1' },
  { ...pick("One word for Raghavan:", "loyal", ["lazy", "greedy"], "Name the quality, then prove it with a line."), group: 'q1' },
  pick("The question says \"Give two reasons\". You write:", "two reasons, numbered or in two sentences", ["one long reason", "five reasons, to be safe"], "Do exactly what it asks."),
  pick("\"Describe\" asks you to:", "say what something is like", ["say why it is bad", "write one word"], "describe = what like, explain = why or how."),
  pick("\"Explain\" asks you to:", "say why or how", ["copy the passage", "give a list of names"], "Use <b>because</b>."),
  pick("\"Compare\" asks you to:", "say what is the same and what is different", ["choose the better one only", "write two summaries"], "Use both, but, while."),
  pick("A good answer to \"What kind of person is she?\" has:", "a quality, a proof from the text and a short explanation", ["only: she is good", "the whole story again"], "<b>Point, proof, explain</b>."),
  pick("When you copy the poet's own words, you:", "put them in quotation marks", ["change some of them", "write them in capitals"], "Short quotes of two to six words are best."),
  pick("The question is worth 2 marks. Write about:", "two or three sentences", ["two pages", "one word"], "Marks tell you the length."),
  pick("You don't know the meaning of a word in the question. First:", "look at the words around it", ["leave the whole question", "write anything"], "The sentence often explains it."),
  type("The word ______ is a good sign that you are explaining. (gives a reason)", ["because"], "<b>because</b>."),
  type("\"State\" means: say it clearly in a few ______.", ["words", "lines"], "No long explanation is needed."),
  order("This shows that he still misses her.", "The explain step: This shows that ..."),
] };
