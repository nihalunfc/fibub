// Lesson 8.2: letters and emails.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('let');
export default { title: "Letters, notes and emails", accent: 'en-IN', items: [
  pick("You write to your headmaster and do not use their name. Begin with:", "Dear Sir or Madam,", ["Hi there,", "Respected dear,"], "In India, <b>Respected Sir/Madam</b> is also common in school letters."),
  pick("You began with \"Dear Mrs Thomas\". The best ending is:", "Yours sincerely,", ["Lots of love,", "Bye,"], "With a name: <b>Yours sincerely</b>."),
  pick("You began with \"Dear Sir or Madam\". The traditional ending is:", "Yours faithfully,", ["See you,", "Yours lovingly,"], "Without a name: <b>Yours faithfully</b>."),
  pick("First line of a formal email:", "I am writing to ask about the summer course.", ["How are you? I am fine here.", "I want details."], "Say <b>why you are writing</b> at once."),
  pick("Best subject line:", "Leave request: 12 June, Asha K, Class 9 B", ["Hi", "Important!!! Please read"], "The reader knows everything before opening it."),
  pick("A leave letter must have:", "the dates and the reason", ["your favourite subject", "a long apology"], "Dates, reason, thanks."),
  pick("To a friend you can write:", "Can't wait to see you!", ["I look forward to your favourable reply.", "Yours faithfully,"], "Friendly letters use short forms."),
  pick("In a formal letter, write:", "I would be grateful if you could repair the street light.", ["Repair the light fast.", "U pls repair light."], "Polite and full words."),
  pick("A letter of complaint should:", "say the facts and what you would like to happen", ["insult the reader", "hide the problem"], "Facts, effect, request."),
  pick("You send a file with your email. Write:", "Please find my form attached.", ["Please see the file inside this.", "Form is there."], "Or simply: <b>I have attached my form</b>."),
  pick("Before you press send, check:", "the name, the file and the spelling", ["the weather", "only the colours"], "A wrong name is the first thing a reader sees."),
  best("I am writing to apply for the post of clerk.", ["I am write to apply for the post of clerk.", "I am writing for apply the post of clerk."], "writing <b>to apply for</b>."),
  best("I will be absent on Monday because I have a fever.", ["I will absent on Monday because I have a fever.", "I will be leave on Monday because of I have fever."], "will <b>be absent</b>."),
  best("Thank you for your help.", ["Thank you for helping to me.", "Thanking you for your help is there."], "Short and complete."),
  best("I look forward to hearing from you.", ["I look forward to hear from you.", "I am looking forward for hear from you."], "to + hear<b>ing</b>."),
  best("Could you please send me the timetable?", ["Could you please to send me the timetable?", "Please you could sending me the timetable?"], "Could you please + plain verb."),
  type("I have ______ a copy of my certificate. (put with the email: att...)", ["attached"], "<b>attached</b>."),
  type("Yours ______, (after Dear Mr Paul)", ["sincerely", "truly"], "With a name: <b>sincerely</b>. Mind the spelling."),
  order("I am sorry for the late reply.", "sorry for + thing."),
  order("Please let me know if you need anything else.", "A helpful last line.", ["if you need anything else please let me know"]),
] };
