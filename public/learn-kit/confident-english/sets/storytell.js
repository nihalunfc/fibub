// Lesson 6.5: tell what happened.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('sto');
export default { title: "Tell what happened", accent: 'en-IN', items: [
  pick("Which sentence sets the scene?", "It was raining, and I was walking home alone.", ["The dog ran away.", "I was so happy."], "Scene: where, when, what was going on."),
  pick("Which sentence is the problem?", "Suddenly, I heard a cry from the well.", ["It was a sunny Sunday.", "We all laughed."], "The problem makes people listen."),
  pick("Which word says that something happened without warning?", "suddenly", ["usually", "finally"], "<b>Suddenly</b> or all of a sudden."),
  pick("Which word starts the last part?", "in the end", ["one day", "at first"], "<b>In the end</b>, finally, at last."),
  pick("I ______ when I saw the snake.", "was cycling", ["cycled was", "am cycling"], "Going on in the background: <b>was cycling</b>."),
  pick("When we reached the station, the train ______.", "had left", ["has left", "leaves"], "It happened before we reached: <b>had left</b>."),
  pick("Which one shows a feeling best?", "My hands were shaking.", ["I was afraid.", "It was a feeling."], "Show the body, and the listener feels it."),
  pick("How long should a story in a chat be?", "about a minute", ["ten minutes", "one word"], "Short stories invite questions."),
  pick("Your friend is telling a story. You say:", "Really? What happened next?", ["I know a better one.", "OK, finished?"], "Good listeners help the story."),
  pick("\"First we climbed the hill. ______ we ate our lunch.\"", "Then", ["Because", "Although"], "<b>Then</b> moves the story on."),
  best("Yesterday I met an old friend.", ["Yesterday I have met an old friend.", "Yesterday I meet an old friend."], "Yesterday: simple past."),
  best("I didn't know what to do.", ["I didn't knew what to do.", "I didn't know what do."], "didn't + know; what <b>to do</b>."),
  best("There was a loud noise.", ["A loud noise was there.", "It had a loud noise."], "There was + thing."),
  best("I shouted for help.", ["I shouted to get for help.", "I was shout for help."], "shout <b>for</b> help."),
  best("You won't believe what happened!", ["You won't believe what did happen!", "You don't will believe what happened!"], "A strong start: make them want to hear."),
  type("While I was ______ (wait), I saw an accident.", ["waiting"], "was + waiting."),
  type("The dog ______ (run) away with my shoe!", ["ran"], "run, <b>ran</b>."),
  type("In the ______, we found the key in my pocket. (last part)", ["end"], "<b>In the end</b>."),
  order("Guess what happened to me yesterday.", "A good way to begin."),
  order("I was so scared that I could not move.", "so + feeling + that + result."),
] };
