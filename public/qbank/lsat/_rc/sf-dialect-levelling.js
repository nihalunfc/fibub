// LSAT RC passage (social science): why regional dialects converge. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p10');
export default {
  group: 'p10',
  passage: { title: 'Passage: do regional accents disappear?', passage: `<p>It is often said that regional accents are fading, flattened by television and the mobility of modern life, and that within a few generations everyone will speak in much the same way. Linguists who have studied the matter have found the picture less simple. In many countries local features are indeed disappearing, but others are spreading, and new regional varieties are forming even as old ones decline. To understand why, it helps to separate two processes that are easily confused.</p>
<p>The first is levelling, the loss of marked local features. In villages where many generations once spoke in a distinctive way, young people now often use forms shared by a wider region. The cause is mostly the change in how people live. Where families once spent their lives within a few kilometres of their birthplace and met the same neighbours daily, people now move for work and study and meet people from many places. Features that identify a speaker as coming from a particular village are given up because they no longer serve a purpose within the new, larger group of acquaintances. A word or vowel that once told neighbours, correctly, that a speaker belonged to the village now tells strangers only that the speaker is an outsider, and the smoother form wins because it causes no confusion. Older speakers often keep the local features, so that a single household may contain three generations who speak differently.</p>
<p>The second process runs the other way. Linguists have documented cases in which the speech of large cities has grown more distinct from that of the surrounding countryside, with sounds that spread outward from the city to its suburbs. The new features are adopted not because people are forced to use them but because they signal a shared identity. Young speakers in a large city may favour particular vowels as a way of showing that they belong to it, and an accent that outsiders consider rough may be a source of pride. Thus a region’s speech can become more uniform within itself while becoming more different from its neighbours.</p>
<p>The influence of television, often blamed for the loss of accents, appears to be limited. Studies of children who watch a great deal of broadcast speech have found that they do not pick up the pronunciation of the presenters. What matters is conversation: the speech of friends and workmates, with whom one interacts and whom one wishes to resemble. A voice on a screen cannot respond to the viewer or be an object of loyalty, and so does not seem to shape how people talk.</p>
<p>The prediction of a single flat accent is therefore unlikely to come true. Language change is driven by social relationships, and as those relationships are reorganised, some distinctions fade while others emerge. The map of accents is being redrawn, not erased.</p>` },
  items: [
    it('lsat-rsf-801', 2, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Accents are being redrawn and not simply erased, because language change follows social relationships.', 'Television is the main cause of the loss of regional accents.', 'Within a few generations everyone will speak the same way.', 'City dwellers speak more correctly than country dwellers.', 'Linguists cannot study accents scientifically.'],
      '<p>The thesis is in the last paragraph. {A}. {B} is the popular view the passage questions.</p>'),
    it('lsat-rsf-802', 2, 'detail', 'According to the passage, levelling is',
      ['the loss of marked local features of speech', 'the spread of a city accent to its suburbs', 'the effect of television on children', 'the creation of a new language', 'a deliberate government policy'],
      '<p>Paragraph 2. {A}. {B} describes the second process.</p>'),
    it('lsat-rsf-803', 3, 'function', 'The second paragraph serves primarily to',
      ['explain a cause of the first process by describing a change in how people live', 'introduce a rival theory about television', 'refute the existence of levelling', 'describe an experiment on children', 'give a history of one village’s dialect'],
      '<p>It explains levelling by greater mobility and wider acquaintance. {A}.</p>'),
    it('lsat-rsf-804', 3, 'function', 'The author mentions that young speakers in a city may take pride in an accent that outsiders consider rough in order to',
      ['illustrate that new features may spread because they signal belonging', 'show that outsiders speak better', 'argue that levelling never occurs', 'suggest that accents are not important', 'criticize city dwellers'],
      '<p>The point is that identity, not compulsion, drives adoption of new features. {A}.</p>'),
    it('lsat-rsf-805', 4, 'function', 'The fourth paragraph serves to',
      ['qualify a commonly cited cause of accent loss by presenting evidence of its limited influence', 'introduce a new cause of levelling', 'show that children cannot learn language', 'prove that television has no role in any society', 'summarize the first three paragraphs'],
      '<p>The paragraph takes the "often blamed" cause and shows the evidence against. {A}. {D} overstates: "appears to be limited".</p>', 'Reading "limited" as "none".'),
    it('lsat-rsf-806', 4, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['A common prediction is questioned, two processes are distinguished, a popular explanation is qualified, and a revised conclusion is offered.', 'A theory is stated and then proved by a single experiment.', 'A history of languages is followed by a call for action.', 'Two accents are compared in detail.', 'A series of definitions leads to a prediction.'],
      '<p>Paragraph 1 questions the prediction; 2 and 3 describe the processes; 4 qualifies television; 5 concludes. {A}.</p>'),
    it('lsat-rsf-807', 5, 'inference', 'The author would most likely agree that a region whose speech is becoming more uniform within itself',
      ['could at the same time be becoming more distinct from neighbouring regions', 'must be losing all its local features', 'is being influenced chiefly by broadcast speech', 'will soon share the accent of the nearest village', 'cannot create new features'],
      '<p>Paragraph 3 says exactly this. {A}.</p>'),
  ],
};
