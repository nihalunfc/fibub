// LSAT RC passage (law, author's attitude): length of copyright. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p907');
export default {
  group: 'p907',
  passage: { title: 'Passage: how long should an author own a book?', passage: `<p>A century ago, copyright in many countries lasted for the life of the author and a few decades afterward. Today the usual term in much of the world is the author’s life plus seventy years, and some countries have gone longer. The extensions were defended as fairness to authors’ families and as a means of encouraging creation. The author of this essay holds that the length now is difficult to justify on either ground, though the reasoning for a long term is not as foolish as its critics sometimes say.</p>
<p>The incentive argument is the most important, because it is the justification the law itself offers: copyright exists to promote the creation of works by letting their makers earn from them. Yet the incentive that a term provides is the present value of the income it promises, and income that arrives eighty years from now is worth very little today. A novelist deciding whether to write a book is not moved by whether her great-grandchildren will be paid for it. Economists who have tried to put figures on the effect find that the difference between a term of fifty years and one of seventy is negligible as a spur to creation. What a long term does very effectively is to keep works out of circulation, since many works that are in copyright are no longer printed, yet cannot be republished, digitised or adapted without finding an owner who may no longer be traceable.</p>
<p>The family argument is more appealing, since it is natural to think that a writer’s children and grandchildren should benefit from what she made. But the law gives no similar protection to the family of an inventor, whose patent lasts twenty years, or of a builder, whose houses are sold at once. Nor is it clear why the descendants of a successful author should receive an income that the descendants of an unsuccessful one do not. A fair rule is one that can be explained to a person who has no connection to the author, and the family argument has trouble with that test.</p>
<p>The defenders of a long term are right about one thing: cultural works are not always valuable at the moment they are made. A book that sells poorly at first may be rediscovered, and a long term lets its author’s heirs share in that. This is a reason to avoid a very short term, not a reason for the present one. A shorter term, perhaps the author’s life and twenty years, combined with a simple register of owners, would give authors nearly all of the incentive that the present rule offers and would return works to the public much sooner.</p>` },
  items: [
    it('lsat-raa-7043', 2, 'attitude', 'The author’s attitude toward the present length of copyright is best described as',
      ['critical, while acknowledging that the case for a long term is not foolish', 'wholly approving', 'indifferent', 'convinced that copyright should be abolished', 'unaware of the arguments for it'],
      '<p>The author says the length "is difficult to justify" but that the reasoning for a long term "is not as foolish as its critics sometimes say". {A}. The author proposes a shorter term, not abolition ({D}).</p>'),
    it('lsat-raa-7044', 2, 'detail', 'According to the passage, the usual copyright term in much of the world today is',
      ['the author’s life plus seventy years', 'twenty years from publication', 'the author’s life only', 'one hundred years from the contract', 'fifty years from the first sale'],
      '<p>The opening paragraph: "the author’s life plus seventy years". Twenty years is the patent term ({B}).</p>'),
    it('lsat-raa-7045', 3, 'function', 'The author mentions a novelist deciding whether to write a book primarily to',
      ['illustrate that income far in the future adds almost nothing to the incentive to create', 'prove that novelists earn too little', 'argue that great-grandchildren should be paid', 'show that books are rarely written', 'support the claim that terms should be longer'],
      '<p>The example follows "income that arrives eighty years from now is worth very little today". {A}.</p>'),
    it('lsat-raa-7046', 3, 'inference', 'The passage suggests that a long copyright term can harm the public when',
      ['a work is no longer printed, but cannot be republished or digitised without tracing an owner who may be impossible to find', 'a work is still in print', 'authors write too many books', 'a patent has expired', 'the author’s family is wealthy'],
      '<p>Paragraph 2: a long term "keep[s] works out of circulation" because owners may not be traceable. {A}.</p>'),
    it('lsat-raa-7047', 4, 'assumption', 'The author’s argument that the family justification fails most clearly assumes that',
      ['a rule of law should be one that can be explained fairly to a person who has no connection to the author', 'authors have no families', 'heirs never deserve income', 'patents last longer than copyright', 'builders do not sell houses'],
      '<p>Paragraph 3 ends: "A fair rule is one that can be explained to a person who has no connection to the author, and the family argument has trouble with that test." {A}.</p>'),
    it('lsat-raa-7048', 4, 'inference', 'The author would most likely agree that a term of the author’s life and twenty years',
      ['would preserve nearly all of the incentive to create while returning works to the public sooner', 'would end all incentive to write', 'would be longer than the present term', 'would require authors to register their families', 'would be unfair to inventors'],
      '<p>The last paragraph proposes exactly this, with a register of owners. {A}.</p>'),
    it('lsat-raa-7049', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that the difference between fifty and seventy years is negligible as a spur to creation?',
      ['Surveys of working authors show that many of them decide whether to write and publish a book according to the length of term, and that those facing a longer term write markedly more.', 'Some works are no longer printed.', 'Patents last twenty years.', 'Registers of owners are sometimes incomplete.', 'Great-grandchildren sometimes inherit rights.'],
      '<p>The claim concerns the effect of term length on authors’ decisions. Evidence that authors write more under longer terms contradicts it directly. {A}. {B}, {C}, {D} and {E} concern other points.</p>'),
  ],
};
