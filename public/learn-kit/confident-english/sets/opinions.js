// Lesson 6.6: opinions.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('opi');
export default { title: "Agree, disagree, stay friends", accent: 'en-IN', items: [
  pick("Which is the clearest opinion?", "I think schools should start at ten, because students need sleep.", ["Schools are there.", "It is like that only."], "Opinion + <b>because</b> + reason."),
  pick("You disagree with a friend. Say:", "I see your point, but I don't agree.", ["You are wrong.", "What nonsense!"], "First show you listened, then disagree."),
  pick("You partly agree. Say:", "That's true, but it's also expensive.", ["Yes no.", "True is not true."], "<b>That's true, but</b> ..."),
  pick("You want someone else's opinion. Say:", "What do you think?", ["How do you think?", "What you think?"], "<b>What</b> do you think?"),
  pick("Someone keeps interrupting you. Say:", "Sorry, can I just finish?", ["Shut up!", "You stop, I talk."], "Firm and polite."),
  pick("You did not catch their idea. Say:", "Do you mean that exams are not needed?", ["You mean what?", "I don't mean."], "Check: <b>Do you mean that</b> ...?"),
  pick("You changed your mind. Say:", "You're right. I hadn't thought of that.", ["I lost.", "I am agree now."], "A strong speaker can say this."),
  pick("Which is the softest?", "I'm not sure about that.", ["That's not true.", "You're wrong."], "<b>I'm not sure about that</b> is a gentle no."),
  pick("Which is a reason, not only an opinion?", "The bus costs half as much as the auto.", ["The bus is better.", "I love the bus."], "A reason can be checked."),
  pick("Finish politely when you still disagree:", "Let's agree to disagree.", ["I win.", "Stop talking."], "A friendly end."),
  best("I agree with you.", ["I am agree with you.", "I agree to you."], "agree is a verb: no am. Agree <b>with</b> a person."),
  best("In my opinion, it's too expensive.", ["In my opinion, I think it's too expensive according to me.", "As per my opinion it's too expensive."], "Say it once."),
  best("I don't think it's a good idea.", ["I think it's not no good idea.", "I am not thinking it's a good idea."], "Put the not with <b>think</b>."),
  best("It depends on the price.", ["It is depending on the price.", "It depends the price."], "depends <b>on</b>."),
  best("I'd prefer the train.", ["I'd prefer more the train.", "I'm preferring the train."], "prefer, with no more."),
  type("I ______ with you completely. (same opinion)", ["agree"], "I <b>agree</b>, not I am agree."),
  type("For ______, our school has no library. (ex...)", ["example"], "<b>For example</b> starts a proof."),
  type("On the other ______, it is cheap.", ["hand"], "<b>On the other hand</b> turns to the other side."),
  order("I see what you mean but I disagree.", "Listen first and then disagree."),
  order("Why do you think so?", "A friendly question that keeps talk alive."),
] };
