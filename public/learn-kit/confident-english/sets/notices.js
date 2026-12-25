// Lesson 8.3: diary, notice, report.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('not');
export default { title: "Diary, notice, report", accent: 'en-IN', items: [
  pick("Which one belongs in a diary?", "I still can't believe I shouted at her.", ["All students are requested to be present.", "Three people were hurt, police said."], "A diary is <b>I</b>, and feelings."),
  pick("Which one belongs in a notice?", "Those interested may give their names by 5 July.", ["Dear diary, what a day!", "My heart sank."], "Facts and what to do."),
  pick("Which one belongs in a news report?", "A bus fell into a canal near Changanassery on Tuesday.", ["I was so scared, dear diary.", "Come one, come all!"], "What, where, when in the first line."),
  pick("The first line of a news report answers:", "who, what, where and when", ["how the writer felt", "what will happen in ten years"], "Then <b>how</b> and <b>why</b> follow."),
  pick("Best headline:", "Students clean river in two hours", ["The students of our school cleaned the river yesterday morning", "River"], "Short, present tense, no <i>the</i>."),
  pick("A notice should be:", "short, about 50 words, with date, time and place", ["two pages long", "full of feelings"], "People read it while walking."),
  pick("A report about yesterday mostly uses:", "the past tense", ["the future", "orders"], "It has happened."),
  pick("Notices often use the passive:", "Students are requested to bring water bottles.", ["I request you bring bottles, dear friends.", "You bring bottles!"], "<b>are requested to</b> is polite and official."),
  pick("In a report, who said it?", "\"We heard a loud noise,\" said Rajan, a shopkeeper.", ["Someone somewhere said something.", "I think there was a noise."], "Name the person and who they are."),
  pick("The report should NOT have:", "your own opinion", ["the time", "the number of people"], "Facts only. Opinions go in an editorial or an essay."),
  best("The programme will be held in the hall.", ["The programme will held in the hall.", "The programme will be hold in the hall."], "will be + <b>held</b>."),
  best("Nobody was injured.", ["Nobody was injury.", "Nobody were injured."], "Nobody + was + third form."),
  best("The match was won by Class 8.", ["The match was win by Class 8.", "The match was won from Class 8."], "won <b>by</b>."),
  best("Today was the best day of my life.", ["Today is been the best day of my life.", "Today the best day of my life."], "A good diary line."),
  type("The meeting will be ______ at 4 p.m. (hold)", ["held"], "will be <b>held</b>."),
  type("According ______ the police, the road is open now.", ["to"], "<b>According to</b> + the person who told you."),
  order("All students are invited to take part.", "are invited to + verb."),
  order("I will never forget this day.", "A diary ending."),
] };
