// LSAT RC passage (natural science): the Great Oxidation Event. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p60');
export default {
  group: 'p60',
  passage: { title: 'Passage: the rusting of the planet', passage: `<p>For roughly the first two billion years of Earth’s history, its atmosphere contained almost no free oxygen. Then, a little over two billion years ago, oxygen began to accumulate in the air in what geologists call the Great Oxidation Event. The change was not a switch but a threshold: oxygen was being produced for a long time before it appeared in the air, and it appeared only when the processes that consumed it had been outpaced.</p>
<p>The producers were cyanobacteria, microbes that capture sunlight and release oxygen as a by-product of photosynthesis. The first of them may have evolved several hundred million years before the event. Yet their oxygen vanished almost as fast as it was made. Dissolved iron in the oceans combined with it and settled out as rust, forming the banded iron formations that are mined today, and volcanic gases, rich in hydrogen and sulphur, reacted with it in the air. Only after these “sinks” had been saturated could oxygen persist in the atmosphere. One hypothesis is that volcanic gases became less reducing as the planet’s interior aged, which lowered the demand for oxygen and tipped the balance.</p>
<p>The evidence for the timing comes from rocks. Sulphur atoms in sediments older than the event carry a distinctive signature that can form only in an atmosphere almost free of oxygen, in which sunlight breaks up sulphur compounds. After the event the signature disappears. Rocks from the period also show red soils, which form when iron is oxidised on land, and the first deposits of sulphate minerals, which form when oxygen weathers sulphur out of rock.</p>
<p>Not everyone agrees that the event was as sudden as the rock record seems to imply. Some researchers suggest that oxygen rose and fell several times, since the sulphur signature appears in short episodes after the main transition. Others argue that the apparent speed reflects the loss of evidence, since erosion has removed much of the sediment from the relevant millions of years.</p>
<p>The consequences were profound but not uniformly benign. The rise of oxygen is thought to have destroyed methane, a potent greenhouse gas that had kept the early planet warm, and so may have triggered a long glaciation. Many microbes, for which oxygen was a poison, were driven into places without it. Others adapted, and the energy that could be obtained by using oxygen was far greater than what was available without it, a change that eventually allowed more complex life. In this view, the event was both a catastrophe for much of the existing biosphere and the precondition for what followed, an example of how the success of one form of life can alter the conditions for all the others.</p>` },
  items: [
    it('lsat-rcm-971', 2, 'main point', 'Which one of the following best states the main idea of the passage?',
      ['Oxygen accumulated in the atmosphere only after the processes that consumed it were outpaced, with large and mixed consequences for life.', 'Oxygen was always abundant on Earth.', 'Cyanobacteria were poisoned by oxygen.', 'Banded iron formations are modern.', 'Glaciation never occurred.'],
      '<p>The passage covers the threshold, the evidence, the debate and the consequences. {A}. {B} contradicts the first sentence.</p>'),
    it('lsat-rcm-972', 3, 'detail', 'According to the passage, dissolved iron in the oceans',
      ['combined with oxygen and settled out as rust, delaying oxygen’s build-up in the air', 'produced oxygen', 'was poisoned by cyanobacteria', 'caused the sulphur signature', 'ended the glaciation'],
      '<p>Paragraph 2: iron combined with oxygen and formed banded iron formations. {A}.</p>'),
    it('lsat-rcm-973', 3, 'function', 'The discussion of sulphur atoms in sediments serves primarily to',
      ['provide evidence for when oxygen appeared in the air', 'explain how cyanobacteria photosynthesise', 'show that volcanoes stopped erupting', 'support the claim that oxygen is poisonous', 'describe how iron rusts'],
      '<p>Paragraph 3 is about “the evidence for the timing”. {A}.</p>'),
    it('lsat-rcm-974', 4, 'inference', 'The passage suggests that cyanobacteria were producing oxygen before the Great Oxidation Event, but atmospheric oxygen did not rise then because',
      ['the oxygen was removed by reactions with iron and volcanic gases', 'cyanobacteria had not evolved', 'sunlight was absent', 'the sulphur signature did not exist', 'banded iron formations released oxygen'],
      '<p>Paragraph 2 says their oxygen “vanished almost as fast as it was made” and names the sinks. {A}.</p>'),
    it('lsat-rcm-975', 4, 'inference', 'It can be inferred that, if the sulphur signature appeared in short episodes after the main transition, the researchers who cite it would',
      ['take this as a sign that atmospheric oxygen fell back to very low levels more than once', 'conclude that the event was a single step', 'deny that oxygen rose', 'argue that cyanobacteria vanished', 'say that erosion created the signature'],
      '<p>Paragraph 4: “oxygen rose and fell several times”; the signature forms only in nearly oxygen-free air. {A}.</p>'),
    it('lsat-rcm-976', 5, 'application', 'Which one of the following, if discovered, would most support the explanation given for why oxygen became permanent in the air?',
      ['Evidence that volcanic gases from about that time contained less hydrogen and sulphur than earlier ones', 'Evidence that cyanobacteria evolved earlier than thought', 'Evidence that banded iron formations are older than the event', 'Evidence that glaciation occurred', 'Evidence that some microbes still avoid oxygen'],
      '<p>The hypothesis is that less reducing volcanic gases lowered oxygen demand. Evidence of such gases supports it. {A}.</p>'),
    it('lsat-rcm-977', 5, 'attitude', 'The author’s concluding sentence suggests that the event shows that',
      ['the success of one form of life can change conditions for others, harming some and enabling others', 'oxygen is harmful to all life', 'life never changes the planet', 'catastrophes are always beneficial', 'evolution is slow'],
      '<p>The last sentence says exactly this. {A}. {C} is the reverse.</p>'),
  ],
};
