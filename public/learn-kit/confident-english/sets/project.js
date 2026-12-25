// Lesson 7.3: presenting a project.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('pro');
export default { title: "Present your project", accent: 'en-IN', items: [
  pick("Put first in a project talk:", "the question you wanted to answer", ["the list of books", "the thanks"], "Start with the <b>question</b>, and people want the answer."),
  pick("You are pointing at a graph. Say:", "As you can see, the blue line goes up.", ["See this.", "Graph is there."], "Tell people <b>where to look</b>."),
  pick("You move to the next part. Say:", "Now let's look at our results.", ["Next.", "Finished that."], "A signpost tells listeners where they are."),
  pick("What should be on a chart paper or slide?", "a few words and one clear picture", ["every word of your talk", "nothing but your name"], "If they are reading, they are not listening."),
  pick("Someone asks a question and you don't know the answer. Say:", "I don't know yet, but I'd like to find out.", ["That is a silly question.", "(make up an answer)"], "Honest and strong."),
  pick("You did not hear the question. Say:", "Sorry, could you repeat the question?", ["What?", "No questions."], "It also gives you time."),
  pick("In a science project, the sentence \"Plants with more light grew taller\" is a:", "result", ["question", "material"], "What you found: the <b>result</b>."),
  pick("You guess the answer before the experiment. This is your:", "hypothesis", ["conclusion", "diagram"], "A <b>hypothesis</b> is a guess you can test."),
  pick("The graph went up a lot and quickly. It rose:", "sharply", ["slightly", "slowly"], "sharply = a lot. slightly = a little."),
  pick("In a group project, how do you give the floor to a friend?", "Now Aswin will explain how we did it.", ["Aswin, your turn, go.", "I am finished."], "Name + what they will do."),
  best("We measured the plants every day.", ["We have measure the plants every day.", "We were measured the plants every day."], "What you did: simple past."),
  best("Our project is about clean water.", ["Our project is about on clean water.", "Our project is telling clean water."], "is <b>about</b> + topic."),
  best("Half of the families had a well.", ["Half of the family had well.", "The half families had a well."], "half of the + families."),
  best("This shows that salt melts ice.", ["This is showing that salt melts ice.", "This shows salt is melt ice."], "This <b>shows that</b> ..."),
  best("The water was heated for ten minutes.", ["The water was heat for ten minutes.", "The water heated by ten minutes."], "Passive for methods: was heated."),
  type("In ______, trees keep the street cooler. (at the end: con...)", ["conclusion"], "<b>In conclusion</b> or to sum up."),
  type("The number fell ______ 40 to 25.", ["from"], "<b>from</b> 40 <b>to</b> 25."),
  order("Our question was how plants grow in the dark.", "Our question was + the question in sentence order."),
  order("Do you have any questions?", "End by inviting questions."),
] };
