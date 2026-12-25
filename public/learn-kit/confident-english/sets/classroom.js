// Lesson 6.2: English in class.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('cls');
export default { title: "English for the classroom", accent: 'en-IN', items: [
  pick("You did not hear the teacher. Say:", "Sorry, could you say that again, please?", ["What?", "Repeat it."], "<b>Could you ... please?</b>"),
  pick("You heard, but you did not understand. Say:", "I'm sorry, I didn't understand the last part.", ["You are not clear.", "I have not understand."], "Say <b>which part</b>. It helps the teacher."),
  pick("You want to know what a word means. Say:", "What does \"fragile\" mean?", ["What is meaning of fragile?", "What means fragile?"], "What <b>does</b> ... <b>mean</b>?"),
  pick("You want to know the spelling:", "How do you spell that?", ["What is the spell of that?", "How to spelling that?"], "<b>How do you spell</b> ...?"),
  pick("You need to leave the room. Say:", "May I go out for a minute, please?", ["I am going outside.", "Can I went out?"], "<b>May I</b> + plain verb."),
  pick("You are not sure of your answer. Say:", "I'm not sure, but I think it's nitrogen.", ["I don't know.", "It is maybe can be nitrogen."], "Try, and show that you are not sure."),
  pick("You came late. Say:", "Sorry I'm late, sir. The bus was late.", ["Late coming, sorry.", "I am coming late because of bus is late."], "Sorry + one short reason."),
  pick("You want to add to your friend's answer:", "Can I add something?", ["That is wrong. Me!", "I add."], "Ask, then add."),
  pick("You finished the work. Say:", "I've finished, miss.", ["I finished it is.", "It is completing."], "Just now: <b>I've finished</b>."),
  pick("The writing on the board is too small. Say:", "I'm sorry, I can't see the board from here.", ["Write bigger!", "Board is not seeing."], "Say the problem politely."),
  pick("You want to share a textbook. Say:", "Can I share your book?", ["Give book.", "Can I sharing in your book?"], "Can I + plain verb."),
  best("Could you explain question four again?", ["Could you explain me question four again?", "Could you explaining question four again?"], "explain + the thing."),
  best("Which page are we on?", ["Which page we are on?", "In which page we are?"], "Which page + <b>are we</b> + on?"),
  best("I forgot my notebook at home.", ["I forget my notebook in home yesterday.", "I was forgot my notebook at home."], "Also right: I <b>left</b> my notebook at home."),
  best("I've got a question.", ["I've got one question to doubt.", "I am having a question."], "Or: I have a question."),
  best("When do we have to hand it in?", ["When we have to hand it in?", "When do we have to submit it in the hand?"], "<b>hand in</b> = give to the teacher."),
  type("What ______ this word mean?", ["does"], "What <b>does</b> ... mean?"),
  type("Could you speak a little ______, please? (not so fast)", ["slower", "more slowly", "slowly"], "a little <b>slower</b>, or more slowly."),
  order("How do you say this in English?", "How do you say + it + in English."),
  order("Can you give us an example?", "Examples make things clear."),
] };
