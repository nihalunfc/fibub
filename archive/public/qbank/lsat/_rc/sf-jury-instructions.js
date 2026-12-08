// LSAT RC passage (law, structure and function): plain-language jury instructions. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p2812');
export default {
  group: 'p2812',
  passage: { title: 'Passage: telling a jury what the law is', passage: `<p>At the end of a trial, before the jury leaves the room to decide, the judge explains the law that it must apply. These directions, called jury instructions, are among the most carefully drafted texts in the legal system, since an error in them is one of the most common grounds of appeal. They tell the jury what the prosecution must prove, what the standard of proof is, how to treat different kinds of evidence and what the accused may say or not say. Their importance is easy to state: jurors are laypeople, and they will have no other source of guidance on the law.</p>
<p>For many years instructions were composed by judges, case by case, in language drawn from earlier decisions. The motive was caution. A phrase that had survived appeal could be repeated with some safety, while a new phrase might be challenged as an incorrect statement of law. The result was text that lawyers could defend but that jurors found hard to follow. Studies using mock juries found that a large share of jurors misunderstood such common terms as "reasonable doubt," "burden of proof" and "circumstantial evidence," and some believed that an accused person who did not testify must be hiding something, which is the opposite of what the instruction says.</p>
<p>Reformers responded by writing model instructions in plain language, tested on volunteers and revised until most understood them. These projects have been adopted in several jurisdictions. Defenders of the older style resist, arguing that plain language risks losing precision, and that an instruction altered from the wording approved by higher courts may invite an appeal. The risk is real, but the evidence suggests that it is smaller than it seems. Where plain-language instructions have been tested on appeal, courts have generally upheld them, and the number of retrials caused by confusion has fallen.</p>
<p>It would be wrong to expect plain language to cure every difficulty. Some legal ideas are hard in any wording, and a jury that hears a complex instruction once, read aloud at the end of a long trial, cannot be expected to remember all of it. Some courts now give jurors a written copy to take into the jury room, and a few allow instructions to be given at the start of the trial as well. Such steps are inexpensive and complement clearer wording, and together they make it more likely that a verdict rests on the law as the judge meant it.</p>` },
  items: [
    it('lsat-rcs-26008', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Jury instructions that jurors can understand matter greatly, and plain wording and written copies help, though they cannot cure every difficulty.', 'Jurors always understand the law.', 'Jury instructions should be abolished.', 'Judges should never explain the law.', 'Plain language always risks a retrial.'],
      '<p>The passage explains the importance of instructions, the problem with traditional wording, the reform and its limits. {A}.</p>'),
    it('lsat-rcs-26009', 2, 'function', 'The author mentions studies using mock juries primarily to',
      ['show that many jurors misunderstand the traditional wording of common terms', 'prove that the burden of proof is easy to understand', 'argue that judges draft instructions carelessly', 'suggest that mock juries are unreliable', 'describe how appeals are decided'],
      '<p>The studies found that "a large share of jurors misunderstood such common terms". {A}.</p>'),
    it('lsat-rcs-26010', 3, 'function', 'The second paragraph serves primarily to',
      ['explain why the traditional instructions were written as they were and why that is a problem', 'argue that jurors are not laypeople', 'describe how appeals are lost', 'show that cautious drafting is always best', 'introduce a new rule of evidence'],
      '<p>The paragraph gives the motive (caution) and the result (text jurors could not follow). {A}.</p>'),
    it('lsat-rcs-26011', 3, 'attitude', 'The author’s attitude toward the objection that plain language risks appeals is best described as',
      ['acknowledging that the risk is real while holding that the evidence shows it to be smaller than it seems', 'complete agreement', 'dismissal without argument', 'surprise that anyone raised it', 'fear of the result'],
      '<p>The author says "The risk is real, but the evidence suggests that it is smaller than it seems". {A}.</p>'),
    it('lsat-rcs-26012', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The role of instructions is described, a problem with their traditional form is shown, a reform and an objection to it are discussed, and the limits of the reform are noted.', 'Two systems of law are compared in detail.', 'A series of cases is summarised in date order.', 'A rule is stated and each exception is listed.', 'A reform is proposed and then rejected.'],
      '<p>Paragraph 1 describes the role, paragraph 2 the problem, paragraph 3 the reform and the objection, and paragraph 4 the limits. {A}.</p>'),
    it('lsat-rcs-26013', 4, 'function', 'The last paragraph serves primarily to',
      ['qualify the case for plain language by noting its limits and adding inexpensive supplements', 'reverse the author’s earlier support for reform', 'argue that jurors should never receive written copies', 'show that plain language has failed', 'introduce an unrelated topic'],
      '<p>The last paragraph says plain language will not cure everything and mentions written copies and early instructions as complements. {A}.</p>'),
    it('lsat-rcs-26014', 5, 'inference', 'The passage most strongly supports which one of the following?',
      ['A juror who believes that an accused person who stays silent must be hiding something has misunderstood the instruction.', 'Mock juries always understand every instruction.', 'Courts have never upheld a plain-language instruction.', 'Written copies make instructions less clear.', 'Retrials caused by confusion have increased.'],
      '<p>The second paragraph says some jurors held that belief, "which is the opposite of what the instruction says". {A}. The third paragraph says courts have generally upheld plain-language instructions and that retrials caused by confusion have fallen.</p>')
  ],
};
