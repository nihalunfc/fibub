// LSAT RC passage (humanities, author's attitude): authors who publish under invented names. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1506');
export default {
  group: 'p1506',
  passage: { title: 'Passage: the name on the cover', passage: `<p>Publishers sometimes report that a novel by an unknown writer sold far better after a review that praised it was followed by an announcement that the author was, in fact, a famous poet who had written under an invented name. The anecdote is usually told as a joke at the expense of readers, who seem to be moved more by a name than by a book. But the joke misses something. The invented name, or pen name, has a long and respectable history, and the reasons for it are better than vanity.</p>
<p>The most familiar reason is protection. For centuries women who wished to be taken seriously as novelists adopted masculine names, since they knew that reviewers would otherwise read their work as a lady’s amusement. Writers who criticised those in power, or who described the lives of people close to them, have also needed cover. A second reason is freedom. A scholar whose reputation rests on dry monographs may wish to write detective stories without disappointing readers who expect solemnity, and an established novelist may wish to try a new genre without carrying the expectations that his earlier books have created. A name can be a clean sheet.</p>
<p>It is sometimes said that readers are deceived, and that an author owes the public the truth about who he is. This objection is hard to take seriously. A reader of a novel is promised a story, and the author’s legal name is no part of that promise; nobody supposes that a stage performer is lying when she acts under a name that was not on her birth certificate. What would be a deception is a pen name used to claim credentials that the writer does not have, as when a book of medical advice appears under the name of a doctor who does not exist. Here, and only here, the law is right to intervene.</p>
<p>The real cost of the pen name falls elsewhere, on literary history. When a name cannot be traced to a person, the work is cut off from the life in which it was made, and later readers lose the chance to see how a book grew from its author’s circumstances. Yet this loss, too, can be overstated, for biographers and archives often recover what a writer hid, and the more serious loss would be the books that were never written because their authors could not afford to sign them. A culture that welcomes writers to publish under any name has a better chance of hearing what they have to say.</p>` },
  items: [
    it('lsat-raa-13036', 2, 'attitude', 'The author’s attitude toward the use of pen names is best described as',
      ['approving, regarding the practice as having sound reasons and modest costs', 'hostile, regarding it as a fraud on readers', 'indifferent', 'bewildered', 'nostalgic for a time when pen names were unknown'],
      '<p>The author says the reasons "are better than vanity", rejects the deception charge, and says the cost "can be overstated". {A}.</p>'),
    it('lsat-raa-13037', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['defend the practice of publishing under an invented name against common objections', 'describe how novels are sold', 'argue that famous poets should write novels', 'explain how biographers find archives', 'show that readers are easily fooled'],
      '<p>The passage gives reasons for pen names, answers the charge of deception, and weighs the cost. {A}. The opening anecdote is only a starting point ({B}, {E}).</p>'),
    it('lsat-raa-13038', 3, 'function', 'The author mentions a stage performer who acts under a name that was not on her birth certificate primarily to',
      ['suggest that using a name other than one’s legal name is not in itself deceptive', 'argue that performers should be paid more than authors', 'show that actors write novels', 'support the claim that women need protection', 'illustrate the cost of the pen name to literary history'],
      '<p>The analogy supports the claim that the author\'s legal name is "no part of the promise" to readers. {A}.</p>'),
    it('lsat-raa-13039', 3, 'attitude', 'The author’s attitude toward the joke told about readers who buy a book because of a famous name is best described as',
      ['qualified criticism, since the joke overlooks good reasons for pen names', 'complete agreement', 'amusement without reservation', 'anger at publishers', 'complete uncertainty'],
      '<p>The author says the joke "misses something" and goes on to give reasons for the practice. {A}. The author does not reject the joke entirely, which rules out stronger options.</p>'),
    it('lsat-raa-13040', 4, 'inference', 'The passage most strongly suggests that the author would consider a pen name that is used to present a made-up person as a qualified physician giving medical advice to be',
      ['an exception to the general acceptability of pen names, one that the law may rightly address', 'no different from any other pen name', 'a form of protection', 'a way of freeing an author from expectations', 'a loss for literary history only'],
      '<p>Paragraph 3 says such a use "would be a deception", and the law is right to intervene "here, and only here". {A}.</p>'),
    it('lsat-raa-13041', 4, 'attitude', 'The author’s attitude toward the loss to literary history caused by pen names is best described as',
      ['accepting that the loss is real while regarding it as outweighed by the benefit of encouraging more books', 'dismissing it as nonexistent', 'treating it as the decisive objection', 'ignoring it entirely', 'finding it amusing'],
      '<p>The author calls it "the real cost" but says it "can be overstated" and that the greater loss would be books never written. {A}.</p>'),
    it('lsat-raa-13042', 5, 'weaken', 'Which one of the following, if true, would most weaken the author’s claim that a culture welcoming pen names has a better chance of hearing what writers have to say?',
      ['A country that banned pen names saw as many new books by women and by critics of the government published, in the following decade, as it had before the ban.', 'Some pen names are well known.', 'Poets sometimes write novels.', 'Biographers use archives.', 'Some readers care about the author’s name.'],
      '<p>If banning pen names left output of such writers unchanged, the claim that pen names allow more to be said is weakened. {A}. The others do not bear on it.</p>'),
  ],
};
