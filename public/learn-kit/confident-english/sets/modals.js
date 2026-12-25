// Lesson 4.5: can, could, should, must.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('mod');
export default { title: "Can, could, should, must", accent: 'en-IN', items: [
  pick("I ______ swim. I learned last year.", "can", ["can to", "must"], "Ability now: <b>can</b>."),
  pick("When I was four, I ______ read.", "could", ["can", "could to"], "Ability in the past: <b>could</b>."),
  pick("You look ill. You ______ see a doctor.", "should", ["could to", "should to"], "Good advice: <b>should</b> + plain verb."),
  pick("You ______ wear a helmet. It is the law.", "must", ["might", "could"], "A rule: <b>must</b>."),
  pick("It ______ rain later. I'm not sure.", "might", ["must", "should to"], "Perhaps: <b>might</b>."),
  pick("Tomorrow is a holiday. We ______ go to school.", "don't have to", ["mustn't", "must"], "Not necessary: <b>don't have to</b>. Mustn't means it is forbidden."),
  pick("You ______ touch that wire. It's dangerous!", "mustn't", ["don't have to", "might not"], "Do not do it: <b>mustn't</b>."),
  pick("Polite to a stranger: ______ you help me, please?", "Could", ["Must", "Should"], "<b>Could you</b> is a polite request."),
  pick("He ______ be at home. The lights are on.", "must", ["can't", "should to"], "I am almost sure: <b>must be</b>."),
  pick("That ______ be Meera. Meera is in Delhi.", "can't", ["must", "might"], "I am sure it is not: <b>can't be</b>."),
  pick("I ______ get up at five yesterday.", "had to", ["must", "musted"], "The past of must: <b>had to</b>."),
  pick("______ I come in, sir?", "May", ["Must", "Would"], "Asking permission politely: <b>May I</b> or <b>Can I</b>."),
  best("She can sing well.", ["She cans sing well.", "She can sings well."], "Can never changes, and the next verb is plain."),
  best("You should study.", ["You should to study.", "You should studying."], "should + plain verb, no <i>to</i>."),
  best("He must be tired.", ["He must tired.", "He must is tired."], "must + <b>be</b> + describing word."),
  best("Can you drive?", ["Do you can drive?", "You can drive is it?"], "Move <b>can</b> to the front. No do."),
  best("I couldn't find my shoes.", ["I didn't can find my shoes.", "I couldn't found my shoes."], "couldn't + plain verb."),
  best("I will be able to come.", ["I will can come.", "I will able to come."], "Two helpers cannot stand together: will <b>be able to</b>."),
  type("You ______ to be joking! (have / must)", ["have"], "<b>have to</b>, but must without to."),
  type("She doesn't have ______ pay.", ["to"], "have <b>to</b> + plain verb."),
  order("You should drink more water.", "should + plain verb."),
  order("Could you open the window?", "Could + you + plain verb."),
] };
