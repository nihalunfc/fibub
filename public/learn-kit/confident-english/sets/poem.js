// Lesson 9.3: how to read a poem.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('poe');
export default { title: "Listen, look, feel", accent: 'en-IN', groups: { p1: { title: 'Who Has Seen the Wind? by Christina Rossetti (1872)', passage: '<p>Who has seen the wind?<br>Neither I nor you:<br>But when the leaves hang trembling<br>The wind is passing thro\'.</p><p>Who has seen the wind?<br>Neither you nor I:<br>But when the trees bow down their heads<br>The wind is passing by.</p>' } }, items: [
  { ...pick("How do we know that the wind is there?", "by what it does to leaves and trees", ["we see its colour", "somebody tells us"], "We cannot see it, only what it <b>does</b>."), group: 'p1' },
  { ...pick("Which words rhyme in the second part?", "I and by", ["wind and heads", "trees and by"], "The end sounds match."), group: 'p1' },
  { ...pick("\"The trees bow down their heads\" makes the trees sound like:", "people", ["stones", "rivers"], "Trees have no heads to bow. This is <b>personification</b>."), group: 'p1' },
  { ...pick("What does the poem repeat?", "the question", ["the title of a book", "the name of a tree"], "Repetition makes music and makes us wonder."), group: 'p1' },
  pick("A group of lines in a poem is a:", "stanza", ["paragraph", "chapter"], "Like a small room in the house of the poem."),
  pick("When you read a poem aloud, stop:", "at the commas and full stops", ["at the end of every line, always", "after every word"], "If the line runs on, you run on."),
  pick("How many times should you read a short poem before you answer questions?", "at least three", ["once, fast", "not at all"], "Hear it, understand it, look closely."),
  pick("The person who speaks in a poem is called the:", "speaker", ["poet's lawyer", "stanza"], "The speaker may be a tree, a child, or a king."),
  pick("The feeling in a poem is its:", "mood", ["rhyme", "title"], "Calm, sad, playful, angry ..."),
  pick("sun, fun, run: these words:", "rhyme", ["repeat", "disagree"], "Same end sound."),
  pick("Look and cook rhyme. Which pair only LOOKS like a rhyme?", "love and move", ["blue and shoe", "night and kite"], "Trust the ear, not the eye."),
  pick("Rhyme scheme: day (a), night (b), play (a), light (b). It is:", "abab", ["aabb", "abcd"], "Give each new sound a new letter."),
  pick("A poem with no regular rhyme or beat is in:", "free verse", ["prison verse", "no verse"], "Many modern poems are in free verse."),
  type("A picture made with words is an ______. (im...)", ["image"], "An <b>image</b>. All of them together: imagery."),
  type("How many lines are there in a couplet? (number)", ["2", "two"], "A couple is two."),
  order("What does this line make me see?", "Ask it at every line."),
] };
