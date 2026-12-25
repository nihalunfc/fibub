// Lesson 9.2: how stories work.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('sst');
export default { title: "Look inside a story", accent: 'en-IN', groups: { s1: { title: 'Read the story, then look at how it is made.', passage: '<p><b>The Ferry</b></p><p>For forty years Kunju had taken people across the river. Then the bridge opened. On the first morning not one passenger came. On the second morning, nobody. He sat in his boat and listened to the lorries above him.</p><p>"Sell it," said his son. "There is a job at the petrol pump."</p><p>In July the river rose. On the fourth night it took one leg of the bridge, as a child takes a sweet. In the morning there was a crowd on the bank: nurses, teachers, a man with a goat.</p><p>Kunju looked at them for a long time. Then he picked up his pole.</p><p>"One at a time," he said. "The goat first."</p>' } }, items: [
  { ...pick("Who is the main character?", "Kunju", ["the son", "the man with a goat"], "We follow his want and his problem."), group: 's1' },
  { ...pick("What is the conflict?", "the new bridge takes away his work and his place in the world", ["he fights with a goat", "he cannot swim"], "Conflict = what stands in the way."), group: 's1' },
  { ...pick("The climax, the moment of highest tension, is when:", "the river breaks the bridge and the crowd waits", ["the bridge opens", "he sits in his boat"], "Now he must choose."), group: 's1' },
  { ...pick("The setting is:", "a river village in the rains", ["a city airport", "a mountain in winter"], "Setting = where and when."), group: 's1' },
  { ...pick("\"The goat first\" shows that Kunju:", "is still himself: calm, and a little funny", ["hates people", "is a goat farmer"], "We learn a character from what they <b>say and do</b>."), group: 's1' },
  { ...pick("A possible theme is:", "old skills may be needed again", ["goats are clever", "bridges are ugly"], "Theme = the big idea, true outside the story too."), group: 's1' },
  pick("The person who tells the story is the:", "narrator", ["editor", "climax"], "The narrator is not always the writer."),
  pick("\"I opened the door\" is told in:", "first person", ["third person", "no person"], "I, we = first person."),
  pick("\"She opened the door\" is told in:", "third person", ["first person", "second person"], "He, she, they = third person."),
  pick("Plot is:", "what happens, and why one thing leads to the next", ["where it happens", "who wrote it"], "The cause matters: the bridge opened, <b>so</b> nobody came."),
  pick("A character who changes during the story is often:", "the most interesting one", ["a mistake", "the narrator only"], "Ask: how is this person different at the end?"),
  pick("Which is a theme, not a topic?", "Pride can make us lonely.", ["Pride", "A proud king"], "A topic is a word. A theme is a <b>sentence</b>."),
  pick("The writer hints early that a wall is weak. Later it falls. This is called:", "foreshadowing", ["dialogue", "setting"], "A shadow that comes <b>before</b>."),
  type("The place and time of a story is the ______. (s...)", ["setting"], "<b>setting</b>."),
  type("The words that characters speak are called ______. (d...)", ["dialogue", "dialog"], "<b>dialogue</b>."),
  order("How does the main character change?", "The most useful question about any story."),
] };
