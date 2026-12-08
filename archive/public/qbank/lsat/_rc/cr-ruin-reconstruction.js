// LSAT RC passage pair (humanities): rebuilding ancient ruins. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p72');
export default {
  group: 'p72',
  passage: { title: 'Comparative reading: Passage A and Passage B on rebuilding ancient ruins', passage: `<p><b>Passage A</b></p>
<p>A ruin is a puzzle, and visitors rarely solve it. Stand in front of a field of broken columns and most people see only stone; they cannot tell what the building was or what it felt like to enter it. A careful reconstruction, in which fallen columns are raised and missing roofs replaced, turns the puzzle into an experience. Visitors come away understanding scale, light and the way spaces were used, and they care more about a place that they have understood. A theatre whose stone seats have been put back in their curves lets a visitor sit where the audience sat and judge for herself how far a voice carried; no photograph of a heap of blocks can offer that. Children, in particular, who are bored by a field of fragments will often remember a rebuilt gateway for years. Such places also need visitors, since the fees from visitors pay for archaeology and protection. The risk of error is real, but it can be managed: modern reconstructions record exactly which parts are original and which are new, and are built so as to be reversible. A building that is rebuilt on good evidence is a more honest teacher than a pile of rubble that the public cannot read. Left alone, moreover, ruins do not stay as they are: rain, roots and visitors’ feet go on wearing them down, so that doing nothing is itself a choice with consequences, and often a destructive one.</p>
<p><b>Passage B</b></p>
<p>The value of an ancient site lies in its being what remains, and a reconstruction replaces what remains with what someone believes once stood. Evidence for the original appearance is almost never complete, so the builder must guess at heights, colours and roofs, and the guesses then become what the public sees. Several well-known reconstructions made early in the last century were later found to rest on mistaken ideas, such as a smooth white finish where the original had been painted, and they have since been left standing because taking them down would also destroy part of the site. Within a generation, the reconstruction itself becomes the monument, and later scholars can no longer separate original fabric from invention. Record-keeping offers only partial protection, since few visitors read the notices. There are other ways to teach scale and use: scale models, digital images shown on a screen, and trained guides do not alter the stone. A ruin may be hard to read, but its difficulty is honest. It tells the visitor that the past is partly lost, and that what we know of it is inferred, which is a fact worth teaching in itself. To rebuild a fragment into a complete building is to trade evidence for effect, and the loss cannot be undone, whatever the builders say about reversibility.</p>` },
  items: [
    it('lsat-rcc-991', 2, 'main point', 'The primary concern of Passage A is to',
      ['argue that carefully recorded reconstruction helps the public understand ruins', 'prove that all ruins are fakes', 'describe how columns are made', 'oppose the collection of visitor fees', 'argue that archaeology should stop'],
      '<p>A says reconstruction “turns the puzzle into an experience” and can be managed. {A}.</p>'),
    it('lsat-rcc-992', 3, 'relationship', 'Which one of the following best describes the relationship between the passages?',
      ['Passage B argues against a practice that Passage A defends, and disputes A’s claim that the risks can be managed.', 'Passage B restates Passage A.', 'Passage B gives an example for the argument in Passage A.', 'Passage B argues for the same practice on different grounds.', 'Passage B discusses a different kind of site.'],
      '<p>A defends reconstruction and says recording and reversibility manage error; B opposes it and says the loss “cannot be undone”. {A}.</p>'),
    it('lsat-rcc-993', 3, 'detail', 'According to Passage B, one alternative to reconstruction is',
      ['the use of scale models and digital images', 'building new theme parks', 'removing the ruin', 'replacing columns with concrete', 'closing the site to the public'],
      '<p>B lists scale models, digital images and guides. {A}.</p>'),
    it('lsat-rcc-994', 4, 'disagreement', 'The authors would most likely disagree about whether',
      ['recording which parts are new adequately protects the historical record', 'visitors find ruins hard to read', 'evidence for original appearances is sometimes incomplete', 'sites should be studied by archaeologists', 'ancient columns have fallen'],
      '<p>A relies on recording; B says “Record-keeping offers only partial protection”. {A}. A concedes “risk of error is real” ({C}).</p>', 'Picking a point that both accept.'),
    it('lsat-rcc-995', 4, 'agreement', 'Which one of the following is an assumption on which both passages rely?',
      ['Understanding an ancient site matters to the public.', 'Reconstruction is cheap.', 'Fees are the main goal of archaeology.', 'Ruins are always misread.', 'Scale models harm sites.'],
      '<p>A wants visitors to understand; B proposes other ways “to teach scale and use”. Both assume public understanding is worth pursuing. {A}.</p>'),
    it('lsat-rcc-996', 5, 'inference', 'Passage B suggests that Passage A’s statement that reconstructions are “reversible” misses a problem because',
      ['a reconstruction can become the monument itself so that the original fabric can no longer be told from the invention', 'reversible buildings are unsafe', 'no builder can undo anything', 'visitors dislike reversing', 'archaeologists never record their work'],
      '<p>B says the reconstruction becomes the monument within a generation and that few visitors read notices; the loss “cannot be undone, whatever the builders say about reversibility”. {A}.</p>'),
    it('lsat-rcc-997', 5, 'application', 'Which one of the following, if true, would most strengthen Passage B’s argument?',
      ['Surveys find that many visitors to a reconstructed site believe that the whole building is original.', 'Visitors to a ruin pay fees.', 'Archaeologists keep records of reconstructions.', 'Some ruins have no roofs.', 'Scale models are inexpensive.'],
      '<p>B’s worry is that the public takes invention for fact. Visitors’ belief that everything is original supports that directly. {A}. The others do not bear on it.</p>'),
  ],
};
