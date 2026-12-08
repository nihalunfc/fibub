// LSAT RC passage (humanities): the history of punctuation. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p304');
export default {
  group: 'p304',
  passage: { title: 'Passage: the marks that tell us where to breathe', passage: `<p>Many texts of the ancient Mediterranean were written as unbroken strings of letters, with no spaces between words and few marks of any kind, a style that scholars call continuous script. To a modern reader the habit seems baffling, but it suited its purpose. Texts were generally meant to be read aloud, often by a trained reader who had studied the passage beforehand, and it was the reader, not the page, who supplied the pauses. A written line was less a finished message than a score awaiting performance.</p>
<p>When marks did appear, they were aids to the voice. Dots set at different heights told a speaker how long to pause, and medieval scribes devised further signs to guide the reading of texts in monastic dining halls and choirs, where a misplaced breath could ruin a sentence meant to be chanted. A different change came with the spread of silent reading, first among monks in the early Middle Ages. Scribes in Ireland and England, for whom Latin was a foreign language, began to separate words with spaces, and the habit travelled. Spaces served the eye rather than the ear: they let a reader who did not command the language make out the words without sounding them.</p>
<p>The invention of printing in the fifteenth century fixed the marks in place. Printers in Venice and elsewhere standardised the comma, the colon and, in the decades around 1500, a mark that combined them as the semicolon. Because type had to be set by hand and reused, the choice of marks was made by the printing house rather than by the author, and a book’s punctuation often reflected the habits of the compositor who set it as much as the intentions of the writer. The authority passed from performer to publisher.</p>
<p>Later grammarians argued over what the marks were for. One school held that they recorded the rhythm of speech, a comma standing for a short pause and a full stop for a long one. Another held that they marked the structure of sentences, so that a comma belongs where a clause begins or ends, whether or not a speaker would pause there. The second view gained ground as reading became a private activity, and it underlies most modern style guides. Yet few writers follow it wholly. A novelist who sets a comma before a surprising word, or who strings a sentence out with dashes, is using the marks as a voice would, and readers hear the effect even in silence.</p>
<p>The history of punctuation is therefore not a steady march toward a logical system. The marks have always served both the voice and the sense, and what has changed over the centuries is the balance between them.</p>` },
  items: [
    it('lsat-rcm-2008', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Punctuation has always served both the voice and the sense of a text, and its history is a shifting of the balance between them rather than progress toward logic.', 'Ancient writers did not know how to punctuate.', 'Printers invented all punctuation marks.', 'Silent reading ruined punctuation.', 'Modern style guides should be abandoned.'],
      '<p>The final paragraph states it directly. {A}. {C} overreaches: printers standardised marks that existed already.</p>'),
    it('lsat-rcm-2009', 2, 'detail', 'According to the passage, scribes in Ireland and England began to separate words with spaces because',
      ['Latin was a foreign language to them and they needed help making out the words', 'printers required it', 'they wished to slow down the speaker', 'monks refused to read aloud', 'word dots had been abolished'],
      '<p>Paragraph 2: scribes for whom Latin was foreign introduced spaces, which "let a reader who did not command the language make out the words". {A}.</p>'),
    it('lsat-rcm-2010', 3, 'function', 'The reference to a misplaced breath in monastic dining halls and choirs serves primarily to',
      ['show why early marks were designed to guide the voice', 'argue that monks were poor readers', 'illustrate how silent reading began', 'explain the invention of the semicolon', 'criticise medieval scribes'],
      '<p>It follows "marks did appear, they were aids to the voice", and explains why speakers needed them. {A}.</p>'),
    it('lsat-rcm-2011', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The passage traces successive stages in the use of punctuation and then states a conclusion about what the stages show.', 'The passage compares two printers and prefers one.', 'The passage poses a question, tests an answer and abandons it.', 'The passage lists modern marks in alphabetical order.', 'The passage describes a single manuscript.'],
      '<p>The paragraphs move from continuous script, to marks for the voice and spaces for the eye, to printing, to rival theories, and end with a general conclusion. {A}.</p>'),
    it('lsat-rcm-2012', 4, 'inference', 'It can be inferred from the passage that, in the early years of printing, a book’s punctuation',
      ['might differ from what its author would have chosen', 'always followed the author’s manuscript exactly', 'was identical in every printing house', 'was abolished', 'was chosen by the reader'],
      '<p>Paragraph 3: the choice of marks "was made by the printing house rather than by the author". {A}.</p>'),
    it('lsat-rcm-2013', 4, 'author’s view', 'The passage suggests that the author would regard a writer who uses dashes to string a sentence out as',
      ['using punctuation in a way that serves the sound of the sentence as well as its structure', 'making an error that a style guide would correct without exception', 'following the rule that commas mark clauses', 'rejecting the voice altogether', 'imitating continuous script'],
      '<p>Paragraph 4: such a writer "is using the marks as a voice would", and the effect is heard in silence. {A}.</p>'),
    it('lsat-rcm-2014', 5, 'principle', 'Which one of the following claims is most strongly supported by the passage as a whole?',
      ['A convention that appears to belong entirely to one function may have been serving more than one at different times.', 'Reading aloud is always superior to silent reading.', 'The earliest writing systems were the most logical.', 'Authors have always controlled how their works are punctuated.', 'Spaces between words were introduced to help speakers pause.'],
      '<p>The passage shows punctuation serving voice, eye, publisher and sense. {A}. {D} is contradicted by paragraph 3; {E} reverses paragraph 2.</p>'),
  ],
};
