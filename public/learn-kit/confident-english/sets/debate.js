// Lesson 7.2: debates and group discussions.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('deb');
export default { title: "Win the point, not the fight", accent: 'en-IN', items: [
  pick("In a debate, the sentence you argue about is called:", "the motion", ["the emotion", "the mention"], "This house believes ... is a <b>motion</b>."),
  pick("You speak FOR the motion. You:", "agree with it", ["are against it", "keep the time"], "For = agree. Against = disagree."),
  pick("A rebuttal is:", "an answer to what the other side said", ["a second introduction", "a joke"], "Listen to them, then answer their point."),
  pick("Strongest point:", "Phones distract us. In my own class, three were ringing during one test.", ["Phones are bad, very bad.", "Everybody knows phones are bad."], "Point + <b>example</b>."),
  pick("In a group discussion, the best member:", "speaks, listens and brings others in", ["speaks all the time", "stays silent to be polite"], "Judges look for teamwork."),
  pick("You want to enter a busy discussion. Say:", "Can I add a point here?", ["Listen to me!", "Stop, stop."], "Short, polite and quick."),
  pick("A quiet member has not spoken. Say:", "Sneha, what do you think?", ["Sneha never speaks.", "Speak, Sneha!"], "Invite by name."),
  pick("The talk has left the topic. Say:", "Let's come back to the main question.", ["You are all wrong.", "Topic!"], "Leads without fighting."),
  pick("Attack the idea, not the person. Which one does that?", "That plan would cost too much.", ["You know nothing about money.", "Only a fool would say that."], "Talk about the plan."),
  pick("At the end of a discussion, a good summary:", "says what most people agreed on and what is still open", ["repeats only your points", "brings a new topic"], "Fair to everyone."),
  best("I'd like to make two points.", ["I'd like to tell two points.", "I'd like to made two points."], "<b>make</b> a point."),
  best("My opponent said that exams are useless.", ["My opponent told that exams are useless.", "My opponent said me that exams are useless."], "said that ..."),
  best("There are two reasons for this.", ["There is two reasons for this.", "Two reasons are there for this."], "There are + two."),
  best("I'd like to build on what Rahul said.", ["I'd like to build on what did Rahul say.", "I like to building on what Rahul said."], "Join your idea to someone else's."),
  best("Firstly, it is cheap. Secondly, it is clean.", ["First of one, it is cheap. Second of two, it is clean.", "At first it is cheap. At second it is clean."], "Firstly, secondly, finally."),
  type("I am speaking ______ the motion, because I disagree with it.", ["against"], "for or <b>against</b>."),
  type("Let me ______ up what we have said. (3 letters)", ["sum"], "<b>sum up</b> = say in short."),
  order("That is a good point but it is not the whole story.", "Praise and then turn."),
  order("Does anyone want to add something?", "Brings the others in."),
] };
