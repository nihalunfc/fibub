// Lesson 5.2: Indian English.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('ind');
export default { title: "Fine here, clear everywhere", accent: 'en-IN', items: [
  pick("You write to a company in London. Which is clearest?", "Please reply soon.", ["Please do the needful.", "Kindly revert at the earliest."], "People outside South Asia may not know the other two."),
  pick("\"Let's prepone the meeting.\" This word is:", "common in India, but new to many people abroad", ["wrong everywhere", "used mostly in America"], "It is in dictionaries now, but abroad say <b>move it earlier</b>."),
  pick("For everyone in the world, \"my cousin-brother\" is clearer as:", "my cousin", ["my brother", "my co-brother"], "English has one word for all of them: <b>cousin</b>."),
  pick("\"I passed out in 2024\" may make a foreigner think you:", "fainted", ["failed", "travelled"], "Outside South Asia, pass out means faint. Say <b>I graduated in 2024</b>."),
  pick("\"My uncle is out of station.\" Clear everywhere:", "My uncle is out of town.", ["My uncle is outside the railway station.", "My uncle is stationless."], "<b>out of town</b> or away."),
  pick("Three lakh in international numbers is:", "300,000", ["30,000", "3,000,000"], "1 lakh = 100,000."),
  pick("One crore is:", "ten million", ["one million", "one hundred million"], "1 crore = 10,000,000."),
  pick("\"What is your good name?\" Clear everywhere:", "What's your name, please?", ["What is your best name?", "Tell name."], "The rest of the world does not say good name."),
  pick("Which one is a grammar mistake, not Indian style?", "He don't know.", ["The function starts at six.", "I'll take an auto."], "He <b>doesn't</b> know. The other two are normal Indian English."),
  pick("Your Indian accent is a problem when:", "the listener cannot tell your words apart", ["you do not sound British", "you speak slowly"], "Clear is the goal, not foreign."),
  pick("\"Both of them didn't come\" is clearer as:", "Neither of them came.", ["Both not came.", "They both did not came."], "<b>Neither</b> = not one, not the other."),
  best("I have a doubt about question 3. (to your teacher in India)", ["I am doubting question 3.", "I am having doubts on question 3 only."], "Fine in India. Abroad say <b>I have a question</b>."),
  best("She is older than me.", ["She is elder than me.", "She is more elder than me."], "<b>older than</b>. Elder goes before a person: my elder sister."),
  best("Could you explain it again?", ["Could you explain me it again?", "Could you explain me again it?"], "explain <b>something to me</b>."),
  best("My father works for a bank.", ["My father is working in a bank since ten years.", "My father is doing work in bank."], "A job is a habit: works."),
  best("He returned the book.", ["He returned back the book.", "He again returned back the book."], "<b>Return</b> already means give back."),
  best("Please repeat that.", ["Please repeat that again once more.", "Please repeat back again."], "<b>Repeat</b> already means again."),
  type("1 lakh = one ______ thousand", ["hundred"], "100,000 is one <b>hundred</b> thousand."),
  type("International word for the back of a car, British English: the ______ (Indian: dicky)", ["boot"], "<b>boot</b> in Britain, trunk in America."),
  order("Please send me your answer by Friday.", "A clear, polite request.", ["please send me by Friday your answer", "by Friday please send me your answer"]),
] };
