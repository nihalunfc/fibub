// LSAT RC passage (humanities, detail and inference): the history of the codex and its binding. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p2810');
export default {
  group: 'p2810',
  passage: { title: 'Passage: from scroll to bound book', passage: `<p>For several thousand years, long texts in the Mediterranean world were written on scrolls, strips of papyrus or parchment rolled around a rod. A scroll is awkward: a reader must unroll it with both hands, cannot easily find a passage in the middle and cannot write notes while it is open. Around the first century of the common era a different form appeared, the codex, in which sheets are folded, gathered into stacks and sewn together along one edge. By the fourth century the codex had largely replaced the scroll for books in daily use, though scrolls long remained in the law and in ceremony.</p>
<p>Historians still debate why the change happened. Some stress practical gains: a codex holds more text on a given quantity of material, because both sides of a sheet can be written on, whereas a papyrus roll was normally written on one side. It is easier to carry, to store flat on a shelf and to open at any page. Others point to the habits of particular groups. Early communities that circulated letters and short collections seem to have favoured the codex disproportionately, perhaps because they needed to copy and compare many short texts cheaply, and the form may have spread with them. The question is not settled, because few early codices survive, and those that do come largely from the dry sands of Egypt, which may not be typical of the world.</p>
<p>Binding methods developed with the form. The earliest codices were held by threads passed through the fold of each stack and then through the next, so that the book opened flat. Later binders added boards of wood to protect the pages and straps or clasps to hold the book shut, since parchment, which is made from animal skin, tends to curl when the air is damp. The boards were often covered in leather, and rich patrons ordered covers set with metal, ivory or jewels, treating the outside of the book as a display of wealth and rank, as a book was a rare and costly object.</p>
<p>Paper, which reached Europe from the Islamic world in the later Middle Ages, reduced the pressure to make bindings so heavy, and the invention of printing created demand for cheap bindings made in large numbers. Even so, the basic structure that the first binders devised, folded sheets sewn into stacks and attached to a spine, remains in use, and the book on a modern shelf, whatever its cover, would be recognisable to a reader in the fourth century.</p>` },
  items: [
    it('lsat-rcd-26015', 2, 'detail', 'According to the passage, one disadvantage of a scroll is that it',
      ['cannot easily be opened at a passage in the middle', 'is too heavy to carry', 'is written on both sides', 'cannot hold any text', 'is made of paper'],
      '<p>The passage says a reader "cannot easily find a passage in the middle". {A}. A scroll was normally written on one side, and paper came much later.</p>'),
    it('lsat-rcd-26016', 2, 'detail', 'According to the passage, a codex differs from a scroll in that a codex',
      ['is made of folded sheets sewn together along one edge', 'is rolled around a rod', 'is always made of paper', 'was used only by lawyers', 'cannot be written on both sides'],
      '<p>The passage defines the codex as sheets "folded, gathered into stacks and sewn together along one edge". {A}.</p>'),
    it('lsat-rcd-26017', 3, 'inference', 'The passage suggests that historians cannot be sure why the codex replaced the scroll partly because',
      ['few early codices survive and those that do come mostly from one dry region', 'the codex was never widely used', 'scrolls were never written on', 'parchment does not exist', 'no one has studied the question'],
      '<p>The second paragraph says "few early codices survive" and come "largely from the dry sands of Egypt, which may not be typical". {A}.</p>'),
    it('lsat-rcd-26018', 3, 'detail', 'According to the passage, binders added boards and clasps to books in order to',
      ['protect the pages and keep the book shut, since parchment tends to curl in damp air', 'make books lighter', 'allow books to be read as scrolls', 'replace stitching altogether', 'prevent anyone from copying them'],
      '<p>The third paragraph says boards protected pages and clasps held the book shut "since parchment... tends to curl when the air is damp". {A}.</p>'),
    it('lsat-rcd-26019', 4, 'inference', 'It can be inferred from the passage that early circulation of the codex was probably helped by',
      ['communities that needed to copy and compare many short texts cheaply', 'a ban on scrolls', 'the invention of printing', 'the use of paper', 'jewelled covers'],
      '<p>The passage suggests communities circulating letters and short collections "favoured the codex disproportionately". {A}. Printing and paper came much later.</p>'),
    it('lsat-rcd-26020', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['The basic structure of a modern book is much like that of the earliest codices.', 'The scroll was never used after the first century.', 'Early codices were always bound in jewelled covers.', 'Paper was invented before the codex.', 'Binding has changed beyond recognition since the fourth century.'],
      '<p>The last paragraph says the basic structure "remains in use" and a modern book "would be recognisable to a reader in the fourth century". {A}. The passage says scrolls remained in the law and in ceremony.</p>'),
    it('lsat-rcd-26021', 5, 'application', 'Which one of the following, if true, would most support the view that practical gains explain the rise of the codex?',
      ['In tests, readers who consulted a passage in a codex found it far faster than readers using a scroll, and a codex of a given text used much less material.', 'Rich patrons ordered covers set with jewels.', 'Scrolls remained in use in ceremony.', 'Parchment is made from animal skin.', 'Paper reached Europe in the later Middle Ages.'],
      '<p>The practical-gains view rests on saving material and ease of finding a passage. Evidence of both supports it directly. {A}. The others concern decoration, ceremony or later history.</p>')
  ],
};
