// Lesson 4.8: passive and reported speech.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('psv');
export default { title: "Passive and reported speech", accent: 'en-IN', items: [
  pick("This school ______ in 1950.", "was built", ["built", "was build"], "Past passive: <b>was</b> + built."),
  pick("English ______ in many countries.", "is spoken", ["is speak", "speaks"], "Present passive: <b>is</b> + spoken."),
  pick("The road ______ now.", "is being repaired", ["is repairing", "is been repaired"], "Happening now: <b>is being</b> + repaired."),
  pick("The results ______ tomorrow.", "will be announced", ["will announce", "will be announce"], "Future: <b>will be</b> + announced."),
  pick("My phone ______! Call the police.", "has been stolen", ["has stolen", "is stole"], "Just now, result matters: <b>has been</b> + stolen."),
  pick("When is the passive the better choice?", "We don't know who did it", ["We want a longer sentence", "We are talking about ourselves"], "My phone was stolen: the thief is unknown."),
  best("The window was broken by the ball.", ["The window was broke by the ball.", "The window broken by the ball."], "was + <b>broken</b> (the third form)."),
  best("I was born in Kannur.", ["I born in Kannur.", "I am born in Kannur."], "Always <b>was born</b>."),
  best("The accident happened at noon.", ["The accident was happened at noon.", "The accident is happened at noon."], "<b>Happen</b> is never passive."),
  best("She said that she was tired.", ["She said that she is tired yesterday.", "She told that she was tired."], "said + was. <b>Told</b> needs a person: told me."),
  best("He told me that he was busy.", ["He told that he was busy.", "He said me that he was busy."], "<b>told me</b>, but said (that)."),
  best("She asked me where I lived.", ["She asked me where did I live.", "She asked me where do I live."], "Inside a report, a question has sentence order."),
  best("The teacher told us to sit down.", ["The teacher told us sit down.", "The teacher said us to sit down."], "An order: told + person + <b>to</b> sit."),
  pick("\"I am hungry,\" said Appu. Appu said that he ______ hungry.", "was", ["is being", "were"], "am moves back to <b>was</b>."),
  pick("\"I will come tomorrow,\" said Devi. Devi said that she would come ______.", "the next day", ["yesterday", "the last day"], "tomorrow becomes <b>the next day</b>."),
  pick("\"Do you like tea?\" She asked me ______ I liked tea.", "if", ["that", "do"], "A yes or no question: <b>if</b> or whether."),
  pick("\"Don't run!\" The guard told us ______.", "not to run", ["to not running", "don't run"], "<b>not to</b> + plain verb."),
  pick("\"I saw a snake,\" he said. He said that he ______ a snake.", "had seen", ["has see", "will see"], "saw moves back to <b>had seen</b>."),
  type("The cake was ______ by my grandmother. (make)", ["made"], "was + third form: <b>made</b>."),
  type("The letters were ______ yesterday. (send)", ["sent"], "were + <b>sent</b>."),
  type("He said that he ______ help me. (will)", ["would"], "will moves back to <b>would</b>."),
  order("The bridge was opened last year.", "was + opened.", ["last year the bridge was opened"]),
  order("She asked me what my name was.", "Sentence order: my name was."),
] };
