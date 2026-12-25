// Lesson 9.6: appreciation of a poem.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('app');
export default { title: "Say what it does to you, and how", accent: 'en-IN', groups: { a1: { title: 'The Eagle, by Alfred, Lord Tennyson (1851)', passage: '<p>He clasps the crag with crooked hands;<br>Close to the sun in lonely lands,<br>Ringed with the azure world, he stands.</p><p>The wrinkled sea beneath him crawls;<br>He watches from his mountain walls,<br>And like a thunderbolt he falls.</p>' } }, items: [
  { ...pick("\"The wrinkled sea beneath him crawls\" tells us that the eagle is:", "very high up", ["swimming", "old"], "From far above, waves look like wrinkles, and move slowly."), group: 'a1' },
  { ...pick("\"Clasps the crag with crooked hands\" is an example of:", "alliteration", ["simile", "oxymoron"], "The hard <b>c</b> sound again and again, as hard as the rock."), group: 'a1' },
  { ...pick("\"Like a thunderbolt he falls\" is a:", "simile", ["metaphor", "hyperbole only"], "<b>Like</b> a thunderbolt: sudden, fast and dangerous."), group: 'a1' },
  { ...pick("The rhyme scheme is:", "aaa bbb", ["abab cdcd", "aabb cc"], "hands, lands, stands. crawls, walls, falls."), group: 'a1' },
  { ...pick("How does the mood change in the last line?", "from still and silent to sudden and violent", ["from sad to funny", "it does not change"], "He stands, he watches, then he <b>falls</b>."), group: 'a1' },
  { ...pick("Calling the eagle's claws \"hands\" makes him seem:", "like a person, perhaps a king", ["weak", "small"], "Personification gives him dignity."), group: 'a1' },
  pick("An appreciation is:", "what the poem says, how it says it and how it makes you feel", ["a translation of the poem", "the life story of the poet"], "What, how, feel."),
  pick("Best first sentence:", "\"The Eagle\" by Tennyson paints a lonely, powerful bird in only six lines.", ["This is a very nice poem.", "I will now write an appreciation."], "Title, poet, and what it is about."),
  pick("Which is stronger?", "The hard c sounds make us feel the rock.", ["There is alliteration in it.", "The poet used good words."], "Name it <b>and</b> say what it does."),
  pick("Which word is best for a poem's music?", "gentle rhythm", ["nice", "super"], "Exact words: gentle, steady, quick, heavy."),
  pick("In an appreciation, write about the poem in:", "the present tense: the poet describes", ["the past perfect", "orders"], "The poem is still speaking: <b>describes, compares, suggests</b>."),
  best("The poet compares the moon to a coin.", ["The poet compares the moon as a coin.", "The poet is comparing with the moon a coin."], "compare A <b>to</b> B."),
  best("The poem reminds me of my village.", ["The poem remembers me my village.", "The poem reminds me my village."], "reminds me <b>of</b>."),
  type("The poet ______ the wind to a wolf. (com...)", ["compares", "compared"], "<b>compares</b>."),
  type("The last line creates a ______ of peace. (feeling, m... or s...)", ["mood", "sense"], "a <b>mood</b> or sense of peace."),
  order("The last line stays in my mind.", "An honest personal ending."),
] };
