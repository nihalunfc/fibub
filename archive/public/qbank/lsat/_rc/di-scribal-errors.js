// LSAT RC passage (humanities): copying errors and the family trees of manuscripts. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p78');
export default {
  group: 'p78',
  passage: { title: 'Passage: the mistakes that copyists made', passage: `<p>Before printing, every copy of a text was made by hand, and every copyist made mistakes. A tired scribe skipped a line because two lines ended with the same word, or wrote a familiar word in place of a rare one, or mistook one letter for another that looked similar. For a long time, editors regarded these errors only as a nuisance to be removed. In the nineteenth century, scholars, above all those who studied classical Latin and Greek, came to see that the errors could also be used as evidence, much as a detective reads a smudge that a careless eye would wipe away. A mistake, once made, was usually copied along with everything else.</p>
<p>The reasoning goes as follows. If two manuscripts share an unusual mistake, it is very unlikely that two scribes made the same one by coincidence; far more probably, both were copied from a common ancestor that already contained it. By comparing the errors in all surviving copies, a scholar can sort them into families, and construct a diagram, called a stemma, that shows which copies descend from which. The method matters because the family tree tells the editor which witnesses are independent. Ten copies that all descend from a single lost original in a single monastery count as one voice, not ten. An editor who counted heads and chose the reading found in most manuscripts would simply follow the family that was copied most often.</p>
<p>The stemma also guides the choice of readings. Where two independent branches agree, their reading very probably comes from the ancestor of both. Where they disagree, the editor can ask which reading would more easily have produced the other. Scribes tend to simplify, so the harder reading is often the older. A phrase that a copyist might have replaced with something easier is more likely to be original than the easy phrase that fits everything.</p>
<p>The method has limits, which scholars have been frank about. It assumes that each copy descends from one source, whereas a scribe working with two manuscripts open on the desk may blend them, so that the branches of the tree grow together. It also assumes that scribes copied faithfully, but some, who were learned, corrected what they took to be errors and sometimes introduced new ones. And in cases where only one or two copies survive, the method has nothing to compare.</p>
<p>Computing has revived the approach. Software borrowed from biology, which builds family trees of species from differences in DNA, can analyse hundreds of manuscripts at once and indicate which branches are most probable. The programs do not decide what the author wrote, but they show the editor how the evidence is arranged, and so make a choice more open to checking than a judgement made by eye.</p>` },
  items: [
    it('lsat-rdi-1011', 2, 'detail', 'According to the passage, a stemma is',
      ['a diagram showing which manuscript copies descend from which', 'a kind of copying error', 'a manuscript kept in a monastery', 'a computer program', 'a rare word replaced by a familiar one'],
      '<p>Paragraph 2 defines it. {A}.</p>'),
    it('lsat-rdi-1012', 3, 'detail', 'According to the passage, why does the method treat ten copies from a single lost original as "one voice"?',
      ['They share a common source, so they are not independent witnesses to what the author wrote.', 'They were all made in the same year.', 'Each of them contains the same number of errors.', 'The original was written in a different language.', 'No scribe copied more than one of them.'],
      '<p>Paragraph 2: the tree tells which witnesses are independent, and copies of a single original are not. {A}.</p>'),
    it('lsat-rdi-1013', 3, 'inference', 'The passage suggests that an editor who always chose the reading found in the greatest number of manuscripts would',
      ['risk following the most frequently copied family rather than the best evidence', 'always choose the earliest reading', 'ignore every scribal error', 'be using a stemma', 'produce the same edition as an editor using software'],
      '<p>The passage says that head-counting "would simply follow the family that was copied most often". {A}.</p>'),
    it('lsat-rdi-1014', 4, 'inference', 'It can be inferred that, if two surviving manuscripts disagree and one contains a harder reading than the other, the author of the passage would say that',
      ['the harder reading may well be the older one, because scribes tend to simplify', 'the easier reading must be older', 'both readings are certainly wrong', 'the manuscripts must be from the same family', 'the stemma has no use'],
      '<p>Paragraph 3: "Scribes tend to simplify, so the harder reading is often the older." {A}. The passage says "often", not always, so there is no certainty.</p>'),
    it('lsat-rdi-1015', 4, 'function', 'The author mentions a scribe working with two manuscripts open on the desk primarily to',
      ['illustrate a way in which the assumption of a simple family tree can fail', 'prove that scribes were lazy', 'explain how the stemma is drawn', 'show that most manuscripts are lost', 'defend the nineteenth-century scholars'],
      '<p>The sentence follows the claim that the method "assumes that each copy descends from one source". The blended copy defeats the assumption. {A}.</p>'),
    it('lsat-rdi-1016', 5, 'application', 'Which one of the following situations would be most difficult for the method described in the passage?',
      ['A text survives in a single manuscript, with no other copy to compare it with.', 'A text survives in forty manuscripts from three families.', 'A text has several copies that share one distinctive error.', 'A text exists in two independent branches that disagree at a few points.', 'A text has a scribe\'s note naming the source copied.'],
      '<p>Paragraph 4: "where only one or two copies survive, the method has nothing to compare." {A}.</p>'),
    it('lsat-rdi-1017', 5, 'inference', 'Which one of the following is most strongly supported by the passage\'s final paragraph?',
      ['Software can display how the evidence is arranged but leaves the decision about the author\'s words to the editor.', 'Software has made editors unnecessary.', 'Biologists wrote the original manuscripts.', 'Software can read the handwriting of any scribe.', 'Editors no longer need to compare manuscripts.'],
      '<p>"The programs do not decide what the author wrote, but they show the editor how the evidence is arranged." {A}.</p>'),
  ],
};
