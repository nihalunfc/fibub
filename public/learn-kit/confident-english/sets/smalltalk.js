// Lesson 6.1: small talk.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('smt');
export default { title: "Keep the ball moving", accent: 'en-IN', items: [
  pick("Which question opens a talk best?", "What did you do at the weekend?", ["Did you have a weekend?", "Weekend?"], "<b>What, how, why</b> give the other person something to tell."),
  pick("\"I went to my cousin's wedding.\" What is the best reply?", "Oh, nice! Was the food good?", ["OK.", "I have an exam."], "React, then ask about <b>their</b> topic."),
  pick("\"I failed my driving test.\" You say:", "Oh no, I'm sorry to hear that.", ["Congratulations!", "Never mind you."], "Bad news: <b>I'm sorry to hear that</b>."),
  pick("\"I got the job!\" You say:", "Congratulations!", ["All the best!", "Get well soon!"], "It has happened: <b>congratulations</b>. <i>All the best</i> is for before."),
  pick("Your friend has an exam tomorrow. You say:", "Good luck!", ["Congratulations!", "Well done!"], "Before it happens: <b>good luck</b> or all the best."),
  pick("You want to end the talk politely:", "I have to go now. See you tomorrow!", ["Finished.", "Go now."], "Give a reason, then say when you will meet."),
  pick("\"How are you?\" A friendly answer is:", "I'm good, thanks. How about you?", ["I am a student.", "Yes."], "Answer and <b>throw the ball back</b>."),
  pick("Which topic is best with someone you have just met?", "food, films or sport", ["their salary", "their weight or marks"], "Money, marks, weight and marriage are private to many people."),
  pick("\"My grandmother is in hospital.\" You say:", "I'm sorry. I hope she gets better soon.", ["Really? Great!", "Same to you."], "Show that you care."),
  pick("\"Happy New Year!\" You say:", "Thanks, same to you!", ["I'm fine.", "Congratulations to me."], "<b>Same to you</b> returns the wish."),
  best("What are you up to?", ["What are you upto doing?", "What you are up to?"], "A friendly way to ask what someone is doing."),
  best("How was your trip?", ["How your trip was?", "How is your trip gone?"], "How + was + your trip."),
  best("That sounds fun!", ["That is sounding fun!", "That sound fun!"], "<b>That sounds</b> + describing word."),
  best("I haven't seen you for ages!", ["I didn't see you since ages!", "I am not seeing you for ages!"], "haven't seen ... <b>for ages</b>."),
  best("Shall we go for a walk?", ["Shall we going for a walk?", "Shall we to go for a walk?"], "Shall we + plain verb."),
  best("What kind of music do you like?", ["What kind of music you like?", "Which music you are liking?"], "What kind of ... <b>do you</b> like?"),
  type("I'm fine, thanks. How ______ you?", ["about", "are"], "<b>How about you?</b> or How are you?"),
  type("That's a shame. I'm sorry to ______ that. (4 letters)", ["hear"], "<b>sorry to hear that</b>."),
  order("What do you do in your free time?", "What + do you + do + when.", ["in your free time what do you do"]),
  order("It was nice talking to you.", "A warm way to end."),
] };
