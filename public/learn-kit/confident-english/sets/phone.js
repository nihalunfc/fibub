// Lesson 6.4: phone calls.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('pho');
export default { title: "On the phone", accent: 'en-IN', items: [
  pick("You call your friend's house. His mother answers. Say:", "Hello, this is Fathima. Could I speak to Arun, please?", ["Hello, I am Fathima here. Arun is there?", "Who is this? Give Arun."], "On the phone: <b>this is</b> + your name."),
  pick("Someone calls and asks for your father. He is out. Say:", "He's not here at the moment. Can I take a message?", ["He is not there.", "No."], "Offer help: <b>take a message</b>."),
  pick("You want the caller's name. Say:", "May I know who's calling, please?", ["Who are you?", "What do you want?"], "<b>Who are you?</b> sounds rude on the phone."),
  pick("The voice is breaking. Say:", "Sorry, the line isn't clear. Could you repeat that?", ["You are broken.", "Speak properly!"], "Blame the <b>line</b>, not the person."),
  pick("You need a few seconds. Say:", "Hold on a moment, please.", ["Wait wait.", "Keep it."], "<b>Hold on</b> = wait on the phone."),
  pick("You dialled the wrong number. Say:", "Sorry, I think I have the wrong number.", ["Wrong. Cut it.", "You are the wrong person."], "Polite and quick."),
  pick("You will phone again later. Say:", "I'll call back later.", ["I'll call again back later once more.", "I'll return the phone."], "<b>call back</b>."),
  pick("The best voice message has:", "your name, the reason and what to do next", ["only: call me", "a long story from the beginning"], "Name, reason, next step."),
  pick("Someone calls and asks for your OTP or PIN. You:", "say no and end the call", ["read it out slowly", "send it by message"], "No bank or office needs your OTP or PIN. Never share it."),
  pick("Say this phone number: 94470 11223", "nine, double four, seven, zero, double one, double two, three", ["ninety-four lakh and seventy", "nine four and four seventy eleven"], "Digit by digit, with <b>double</b> for two the same."),
  best("I'm calling about the football class.", ["I'm calling for about the football class.", "I call you about to football class."], "I'm calling <b>about</b> + topic."),
  best("Could you ask her to call me?", ["Could you say her to call me?", "Could you ask her call me?"], "ask + person + <b>to</b> + verb."),
  best("Thanks for calling.", ["Thanks for call.", "Thanks of calling."], "for + -ing."),
  best("Can you hear me?", ["Are you hearing me?", "You can hear me is it?"], "Can you + <b>hear</b>."),
  best("I'll text you the address.", ["I'll text to you the address.", "I'll do text you address."], "text + person + thing."),
  type("Hello, ______ is Ravi speaking.", ["this"], "<b>This is</b> Ravi."),
  type("Can I ______ a message? (you write it down for someone)", ["take"], "<b>take</b> a message. The caller <b>leaves</b> one."),
  type("Please ______ on a moment. (wait)", ["hold", "hang"], "<b>hold on</b>. Careful: hang <b>up</b> means end the call."),
  order("Could I speak to the manager?", "Could I speak to + person."),
  order("I will call you back in ten minutes.", "call + you + back.", ["in ten minutes I will call you back"]),
] };
