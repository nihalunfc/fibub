// Lesson 9.1: reading for pleasure.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('rea');
export default { title: "Choose it, guess it, enjoy it", accent: 'en-IN', groups: { r1: { title: 'Read this short story once, without stopping.', passage: '<p><b>The Umbrella</b></p><p>It was pouring when school finished. Mina stood under the porch and looked at the grey street. Beside her stood an old man with a huge black umbrella. He was not going anywhere.</p><p>"Are you waiting for someone?" Mina asked.</p><p>"My granddaughter," he said. "But she is stubborn. She says umbrellas are for old people."</p><p>A girl from Class 5 came out, saw the man, frowned, and dashed into the rain. In ten steps she was drenched.</p><p>The old man sighed. Then he closed his umbrella, left it against the wall, and walked out after her, slowly, getting as wet as she was. When he reached her, she stared at him. Then she began to laugh, and took his hand.</p><p>Mina borrowed the umbrella.</p>' } }, items: [
  { ...pick("Pouring means:", "raining hard", ["very hot", "getting dark"], "You can guess it: later the girl gets wet in ten steps."), group: 'r1' },
  { ...pick("Drenched means:", "completely wet", ["tired", "lost"], "Ten steps in heavy rain. What happens to you?"), group: 'r1' },
  { ...pick("Why did the old man close his umbrella?", "to be like his granddaughter and be with her", ["because the rain stopped", "because it was broken"], "The story does not say it. You <b>read between the lines</b>."), group: 'r1' },
  { ...pick("The last line is funny because:", "Mina, who said almost nothing, is the only one who stays dry", ["Mina is a thief in the story", "the umbrella was hers from the start"], "A small surprise at the end."), group: 'r1' },
  pick("You are reading for pleasure and meet a new word. First:", "guess from the sentence and go on", ["stop and look it up at once", "close the book"], "Look it up only if it comes again and again."),
  pick("On one page you do not know ten words. The book is:", "too hard for now", ["perfect", "too easy"], "Put it away for a few months. That is not failure."),
  pick("The best first book is:", "one you want to finish", ["the most famous one", "the thickest one"], "Interest beats fame."),
  pick("You don't like a book after twenty pages. You may:", "stop and choose another", ["never read again", "must finish it"], "Reading for pleasure has no exam."),
  pick("The farmer's fields were <b>parched</b>. It had not rained for months. Parched means:", "very dry", ["full of water", "very big"], "No rain for months: dry."),
  pick("She <b>whispered</b> so that the baby would not wake. Whispered means:", "spoke very quietly", ["shouted", "sang loudly"], "So that the baby would not wake."),
  pick("He was so <b>exhausted</b> that he fell asleep in his shoes. Exhausted means:", "very tired", ["very rich", "very hungry"], "He fell asleep in his shoes."),
  pick("How can a story help your speaking?", "read a page aloud, then tell it in your own words", ["count the pages", "copy the cover"], "Read, close, tell."),
  type("Reading a little every ______ is better than three hours on Sunday. (24 hours)", ["day", "night"], "Small and often wins."),
  order("What happened next surprised everyone.", "A sentence from many good stories."),
] };
