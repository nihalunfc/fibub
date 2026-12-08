// LSAT RC passage (law, detail and inference): the formal rules for making a valid will. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1509');
export default {
  group: 'p1509',
  passage: { title: 'Passage: the ceremony of the will', passage: `<p>A will is the one legal document whose author is, by definition, unable to explain it. By the time a court is asked to enforce it, the person who wrote it is dead, and the only evidence of her wishes is the paper she left. For that reason the law of most countries surrounds the making of a will with formalities that are stricter than those for almost any other act. In a typical system, the will must be in writing, signed by the maker, and signed again in the presence of two witnesses, each of whom must see the maker sign and must sign in turn. A will that lacks any one of these steps may be declared invalid, whatever the maker intended.</p>
<p>The rules have several purposes. They provide evidence, since a signed and witnessed paper is hard to fake. They protect the maker from hasty or pressured decisions, since the ceremony makes it plain that something serious is being done. And they channel behaviour: a person who knows the required form can follow it, and the courts are spared the task of guessing whether a scrap of paper was meant to be a will. These are real advantages, and they explain why the rules have survived for centuries.</p>
<p>The disadvantage is that the rules can defeat the very wishes they exist to protect. In one case, a farmer wrote out his will by hand, left his land to his niece and signed it, but the two neighbours who watched him did so from the doorway and signed the paper afterwards, in another room. A court held that they had not witnessed the signature as the law required, and the land passed under the rules for those who die without a will, to a distant cousin whom the farmer had scarcely met. Cases of this kind have led many countries to give courts a power to excuse minor defects when there is clear proof of the maker’s wishes.</p>
<p>The reform has not been uncontroversial. Lawyers who value certainty argue that once a court may overlook one defect it will be asked to overlook others, and that estates will be tied up in litigation over whether a text message or an unsigned draft was good enough. Supporters answer that the power is used sparingly, and only where the evidence is strong, and that the number of failed wills fell in the places that adopted it. The experience so far suggests that the compromise works, though it has left the rules less predictable than they were.</p>` },
  items: [
    it('lsat-rcd-13057', 2, 'detail', 'According to the passage, in a typical system a will must be signed by the maker and also',
      ['signed in the presence of two witnesses, each of whom sees the maker sign', 'approved by a judge before the maker dies', 'read aloud to the heirs', 'kept at a bank', 'signed by a lawyer who drafted it'],
      '<p>Paragraph 1 states this requirement. {A}.</p>'),
    it('lsat-rcd-13058', 2, 'detail', 'According to the passage, the farmer’s land passed to a distant cousin because',
      ['a court held that the neighbours had not witnessed the signature as the law required', 'the farmer had no niece', 'the farmer had not signed the paper', 'the cousin was named in the will', 'the court did not believe the farmer wrote the paper'],
      '<p>Paragraph 3: the neighbours watched from the doorway and signed afterwards in another room, so the court held that they had not witnessed the signature. {A}. The farmer did sign ({C}), and the niece existed ({B}).</p>'),
    it('lsat-rcd-13059', 3, 'inference', 'The passage suggests that, under a rule allowing courts to excuse minor defects, the farmer’s niece would have been more likely to receive the land if',
      ['there had been clear proof that the farmer wished her to have it', 'the neighbours had been related to her', 'the will had been longer', 'the cousin had lived nearby', 'the farmer had signed in another room'],
      '<p>The power applies "when there is clear proof of the maker\'s wishes". {A}.</p>'),
    it('lsat-rcd-13060', 3, 'function', 'The author mentions the court’s time spent guessing whether a scrap of paper was meant to be a will primarily to',
      ['illustrate one purpose of the formalities, which is to tell people how to make a will whose meaning is clear', 'argue that courts are inefficient', 'show that wills are usually written on scraps', 'support the claim that wills should not be witnessed', 'describe the farmer’s case'],
      '<p>The sentence is part of the third purpose, channelling behaviour. {A}.</p>'),
    it('lsat-rcd-13061', 4, 'inference', 'The passage most strongly suggests that lawyers who value certainty would be most concerned about a will that',
      ['was an unsigned draft whose maker’s intention was shown only by other evidence', 'was signed and witnessed exactly as the law requires', 'was written by a lawyer', 'left property to a niece', 'was kept in a safe'],
      '<p>Paragraph 4: these lawyers fear litigation over "whether a text message or an unsigned draft was good enough". {A}.</p>'),
    it('lsat-rcd-13062', 4, 'inference', 'The final paragraph most strongly suggests that the author regards the power to excuse minor defects as',
      ['a workable compromise that has reduced failed wills at some cost to predictability', 'a complete failure', 'a mere formality', 'unnecessary in any country', 'a source of more failed wills'],
      '<p>The author says "the compromise works, though it has left the rules less predictable". {A}. {E} reverses the reported effect.</p>'),
    it('lsat-rcd-13063', 5, 'weaken', 'Which one of the following, if true, would most weaken the claim that the formalities protect makers from pressured decisions?',
      ['In many cases a maker is pressured by a relative to sign, and the relative then brings in the witnesses who watch the signing without asking the maker any question.', 'Some wills are very short.', 'Most wills are made by older people.', 'Courts can excuse minor defects.', 'Two witnesses are required in some systems.'],
      '<p>If pressure continues undisturbed through the ceremony, the formalities do not protect against it. {A}. The others do not bear on pressure.</p>'),
  ],
};
