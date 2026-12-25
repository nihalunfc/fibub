// LSAT RC passage (humanities, structure and function): how lost scripts are deciphered. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p812');
export default {
  group: 'p812',
  passage: { title: 'Passage: reading a lost script', passage: `<p>Ancient scripts that no one can read are among the most tantalising puzzles of scholarship. Some have been solved, like Egyptian hieroglyphs and the Linear B tablets of Bronze Age Greece, and others, such as the script of the Indus Valley, resist every attempt, though enthusiasts regularly announce that the last of them has been read. What separates the cases is less cleverness than evidence, and the history of decipherment shows what kinds of evidence are needed.</p>
<p>The most powerful aid is a bilingual text, in which the same message appears in a known language and an unknown script. The famous stone that gave scholars the key to hieroglyphs carried a royal decree in three scripts, one of which was Greek. Even so, the key did not open the lock at once. For two decades scholars assumed that the signs were purely pictorial, each standing for an idea. The breakthrough came when a young French scholar noticed that the oval rings, or cartouches, around certain groups of signs held royal names, and that the signs in them stood for sounds. Using the Greek versions of the names, he worked out a set of sound values and found that the same values worked in other texts, which is exactly the kind of test that a genuine reading must pass.</p>
<p>A second kind of help is knowledge of the language behind the script. The writing on the Bronze Age tablets from Crete and mainland Greece was cracked, not through a bilingual, but by an architect and amateur who noticed that the tablets contained a set of words that appeared to be place names, and who guessed that the signs stood for syllables. He built a grid of syllable signs and, on filling it in, found that the underlying language was an early form of Greek, which no one had suspected, since many scholars had expected the tablets to record a different, local language. The result held because a known language supplied a check: the guessed sounds produced real words.</p>
<p>Where neither help is available, decipherment is much harder. Scripts with few surviving signs, such as the Indus seals, which are short and offer no bilingual, provide too little to test a guess against. Any proposed reading can be made to sound plausible, and there is nothing to refute it. Claims of decipherment therefore deserve suspicion unless they allow predictions: a true decipherment should make sense of new texts and not merely redescribe the old ones.</p>
<p>The lesson is that decipherment is less a flash of insight than a slow process of testing hypotheses against evidence. Bold guesses matter, as the architect’s did, but a guess becomes a result only when it can be checked.</p>` },
  items: [
    it('lsat-rcs-6078', 2, 'primary purpose', 'The primary purpose of the passage is to',
      ['explain what evidence makes decipherment of a lost script possible and how a guess becomes a result', 'argue that hieroglyphs were pictures', 'describe the life of one scholar', 'prove that the Indus script has been read', 'compare Egyptian and Greek art'],
      '<p>The passage opens with the role of evidence, gives two cases, a case where evidence is missing, and a lesson. {A}. The pictorial view was an error that the cartouches corrected ({B}).</p>'),
    it('lsat-rcs-6079', 2, 'function of a paragraph', 'The second paragraph primarily serves to',
      ['show the value of a bilingual text while noting that it did not solve the problem at once', 'argue that bilingual texts are useless', 'describe the Bronze Age tablets', 'explain why the Indus script resists reading', 'list the scripts of ancient Egypt'],
      '<p>It names the bilingual as "the most powerful aid" and then says "Even so, the key did not open the lock at once". {A}.</p>'),
    it('lsat-rcs-6080', 3, 'function of a sentence', 'The author mentions the oval rings, or cartouches, primarily to',
      ['identify the clue that showed some signs stood for sounds and not only for ideas', 'show that scholars always used pictures', 'describe the decree in three scripts', 'argue that royal names are always short', 'prove that Greek was the language of the tablets'],
      '<p>The cartouches held royal names whose signs "stood for sounds", the breakthrough. {A}.</p>'),
    it('lsat-rcs-6081', 3, 'function of a sentence', 'The final sentence of the third paragraph, “the guessed sounds produced real words”, serves primarily to',
      ['explain why the architect’s guess could be accepted as a result', 'argue that guessing is always reliable', 'describe the grid of signs', 'show that the language was unknown', 'compare the tablets with the stone'],
      '<p>It follows "a known language supplied a check", the reason the guess was confirmed. {A}. It does not say guessing is always reliable ({B}).</p>'),
    it('lsat-rcs-6082', 4, 'function of a paragraph', 'The fourth paragraph functions primarily to',
      ['show what happens when neither a bilingual nor a known language is available, and offer a test for claims', 'repeat the story of the stone', 'argue that the Indus script has been read', 'describe how seals were made', 'conclude the passage'],
      '<p>It describes the Indus case and then says claims should "allow predictions". {A}. The conclusion is paragraph 5 ({E}).</p>'),
    it('lsat-rcs-6083', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['The need for evidence is stated, two successful cases are used to show two kinds of help, a case without help is examined, and a general lesson is drawn.', 'A theory is stated and then abandoned.', 'Two scholars are compared in detail.', 'A chronological list of scripts is given.', 'A problem is posed and left unresolved.'],
      '<p>P1 need for evidence; P2 and P3 two successes; P4 the unsolved case and a test; P5 the lesson. {A}.</p>'),
    it('lsat-rcs-6084', 5, 'function of a sentence', 'The author’s final sentence, “a guess becomes a result only when it can be checked”, functions primarily to',
      ['sum up the passage by balancing the role of bold guesses with the need for evidence', 'introduce an unrelated example', 'argue that bold guesses are harmful', 'restate the first paragraph', 'claim that no script can be read'],
      '<p>It credits the architect’s bold guess and states the condition under which a guess counts. {A}. The author says bold guesses matter ({C}).</p>'),
  ],
};
