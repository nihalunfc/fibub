// Lesson 4.7: if sentences.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('ifs');
export default { title: "If sentences", accent: 'en-IN', items: [
  pick("If it rains, we ______ inside.", "will play", ["would played", "will playing"], "A real chance: if + present, then <b>will</b>."),
  pick("If you ______ hard, you will pass.", "work", ["will work", "worked"], "No <i>will</i> after if here: if you <b>work</b>."),
  pick("If I ______ a bird, I would fly to school.", "were", ["am", "will be"], "A dream: if I <b>were</b>, I would."),
  pick("If I had a lakh rupees, I ______ a laptop.", "would buy", ["will buy", "bought"], "A dream: <b>would</b> + plain verb."),
  pick("If you heat ice, it ______.", "melts", ["would melt", "melted"], "Always true: present and present."),
  pick("If I had known, I ______ you.", "would have helped", ["will help", "would helped"], "Too late now: <b>would have</b> + helped."),
  pick("You will miss the bus ______ you hurry.", "unless", ["if", "because"], "<b>unless</b> = if not."),
  pick("If I ______ you, I would say sorry.", "were", ["am", "will be"], "Friendly advice: <b>If I were you</b>."),
  pick("______ you see Anu, tell her to call me.", "If", ["Unless", "Will"], "Perhaps you will see her: <b>if</b>."),
  pick("If she had left earlier, she ______ the train.", "would have caught", ["would catch yesterday", "will catch"], "Past and finished: would have caught."),
  best("If you come, I will be happy.", ["If you will come, I will be happy.", "If you come, I happy."], "Only one <b>will</b>, in the other half."),
  best("If I were rich, I would travel.", ["If I would be rich, I would travel.", "If I will be rich, I would travel."], "<b>would</b> stays out of the if half."),
  best("If he had studied, he would have passed.", ["If he would have studied, he would have passed.", "If he studied, he would passed."], "if + <b>had</b> studied."),
  best("What will you do if you fail?", ["What will you do if you will fail?", "What you will do if you fail?"], "if + present."),
  best("Unless you ask, nobody will help.", ["Unless you don't ask, nobody will help.", "Unless you will ask, nobody will help."], "<b>unless</b> already has the not in it."),
  type("If it ______ tomorrow, the match will be cancelled. (rain)", ["rains"], "if + present: <b>rains</b>."),
  type("If I knew her number, I ______ call her. (dream)", ["would", "could"], "I don't know it: <b>would</b> call."),
  type("If you had told me, I would ______ waited.", ["have"], "would <b>have</b> waited."),
  order("I will help you if you ask.", "will ... if + present.", ["if you ask I will help you"]),
  order("If I were you I would apologise.", "If I were you + I would.", ["I would apologise if I were you"]),
] };
