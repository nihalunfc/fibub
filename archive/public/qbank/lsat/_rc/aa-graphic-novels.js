// LSAT RC passage (humanities): graphic novels as literature. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p68');
export default {
  group: 'p68',
  passage: { title: 'Passage: the book that is also a picture', passage: `<p>For much of the twentieth century, comics were thought of as children’s entertainment, and those who read them as adults were expected to apologise. That attitude has largely faded. Book-length comics, now commonly called graphic novels, win literary prizes, appear on university reading lists, and are reviewed in the same pages as prose fiction. Yet the praise has not always been well directed. Critics who wish to honour the form have often done so by saying that the best graphic novels are as good as novels, an argument that quietly treats prose as the standard and the picture as an ornament that needs defending.</p>
<p>The better case is that comics do things that prose cannot. A page of a comic is read in two ways at once: word by word, in sequence, and as a single image that the eye takes in whole. An artist can place a past event in the background of a present one, show two characters thinking different things in adjacent panels, or let a silent sequence run for several pages. In the best examples a gap between what the pictures show and what the words say carries the meaning. A narrator may declare that everything was fine while the drawings show a room in disorder, and the reader must decide which to believe. Prose can describe such a gap, but it cannot make the reader see it at a glance.</p>
<p>Such strengths are especially clear in memoirs, a genre in which the form has done some of its best work. A writer recalling a childhood can draw the child as the child saw the world, with the parents drawn too large or too small, and then draw the adult looking back at the same scene. The two views sit on the same page, one beside the other, and neither cancels the other. A prose memoirist has to alternate between them, and the effect is slower.</p>
<p>None of this means that graphic novels are superior to prose, and the form has its own weaknesses. Drawing a page takes far longer than writing one, and so the length and range of a comic are limited by the stamina of its maker. A comic can show a face but find it hard to reproduce the long, winding thought of a mind, which prose handles with ease. Readers who treat the pictures as a quick way to get the story, and pass over them without looking, miss most of what makes the work worth reading.</p>
<p>The fair-minded position is therefore to ask of each form what it does best, and of each work what it attempts. The critic who praises a graphic novel for being like a novel has missed what is distinctive about it, just as the critic who praises a film for being like a play would have missed something about film.</p>` },
  items: [
    it('lsat-raa-991', 2, 'main point', 'Which one of the following best states the main point of the passage?',
      ['Graphic novels should be valued for what they do that prose cannot, rather than for resembling prose novels.', 'Graphic novels are better than prose novels.', 'Graphic novels are children’s entertainment.', 'Prose cannot describe disorder.', 'Memoirs should always be drawn.'],
      '<p>The author criticises praise that treats prose as the standard and makes the “better case” that the form does distinct things. {A}. The author denies superiority in paragraph 4 ({B}).</p>'),
    it('lsat-raa-992', 3, 'attitude', 'The author’s attitude toward critics who say that the best graphic novels are as good as novels is best described as',
      ['mildly critical, because the praise treats prose as the standard', 'strongly hostile, because they hate comics', 'enthusiastic agreement', 'neutral and uninterested', 'amused by their comparisons'],
      '<p>Paragraph 1 says the praise “quietly treats prose as the standard”, and the last paragraph says such critics miss what is distinctive. {A}. It is criticism of method, not hostility to comics ({B}).</p>'),
    it('lsat-raa-993', 3, 'detail', 'According to the passage, a page of a comic can be read',
      ['word by word and as a single image at once', 'only as a sequence of words', 'only as a picture', 'faster than prose in every case', 'only by children'],
      '<p>Paragraph 2: “read in two ways at once”. {A}.</p>'),
    it('lsat-raa-994', 4, 'function', 'The example of the narrator who declares that everything was fine while the drawings show a disordered room primarily serves to',
      ['illustrate how a gap between words and pictures can carry meaning', 'show that narrators are always honest', 'prove that drawing is easier than writing', 'argue that comics cannot be trusted', 'describe how memoirs are drawn'],
      '<p>The example follows the claim that “a gap between what the pictures show and what the words say carries the meaning”. {A}.</p>'),
    it('lsat-raa-995', 4, 'inference', 'The passage suggests that, compared with a graphic memoir, a prose memoir is likely to',
      ['present a child’s view and an adult’s view one after another rather than side by side', 'avoid childhood altogether', 'show a child’s view more vividly', 'be shorter and faster to read', 'omit the adult’s view'],
      '<p>Paragraph 3: the prose memoirist “has to alternate between them, and the effect is slower”. {A}. The passage says nothing to support {C}.</p>'),
    it('lsat-raa-996', 5, 'application', 'Which one of the following critical remarks would the author be most likely to endorse?',
      ['“The silent six-page sequence in this book creates a sense of time passing that a paragraph could not.”', '“This book is nearly as good as a real novel.”', '“The pictures are a pleasant way to get through the story quickly.”', '“Comics should aim to imitate the prose of the great novelists.”', '“This memoir would have been better with no drawings at all.”'],
      '<p>The author praises distinctive uses of the form such as a silent sequence. {A}. {B} and {D} treat prose as the standard, and {C} is the careless reading the author warns against.</p>'),
    it('lsat-raa-997', 5, 'author’s view', 'The comparison in the last sentence of the passage (a film praised for being like a play) is intended to suggest that',
      ['judging one art form by the standards of another misses what is distinctive in it', 'films are better than plays', 'graphic novels resemble films', 'plays are no longer written', 'comparison between forms is impossible'],
      '<p>The analogy repeats the author’s point that praising a graphic novel for being like a novel “has missed what is distinctive about it”. {A}.</p>'),
  ],
};
