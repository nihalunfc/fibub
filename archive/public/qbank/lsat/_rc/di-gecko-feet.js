// LSAT RC passage (natural science, detail and inference): how geckos cling to smooth surfaces. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p1508');
export default {
  group: 'p1508',
  passage: { title: 'Passage: the lizard that walks on ceilings', passage: `<p>A gecko can run up a polished glass wall and hang from a ceiling by a single toe. For centuries the ability puzzled naturalists, who looked for the answer in the obvious places. The foot does not secrete a glue, for geckos leave no residue on the surfaces they cross. It is not a suction cup, since a gecko adheres equally well in a vacuum, where suction cannot work. Nor does the foot rely on friction alone, because a gecko clings to surfaces so smooth that friction would give it no hold.</p>
<p>The explanation emerged only when the toe pads were examined at high magnification. Each pad is covered with millions of tiny hairs, known as setae, which are about as thick as a human hair is wide. Each seta divides at its tip into hundreds of even finer branches, ending in flat plates only a few hundred billionths of a metre across. When a toe is pressed against a wall, these plates come into extremely close contact with the surface. At that range, a weak attraction exists between any two molecules, the force that physicists call the van der Waals force. The force between one plate and the wall is minute, but the plates are so many that the sum is large enough to hold the animal’s weight many times over.</p>
<p>The structure explains a second puzzle, which is how the gecko lets go. A force strong enough to carry the animal’s weight would seem to make walking impossible, for each foot would stick fast. The setae are angled, however, and the foot is placed with a slight inward drag, which brings the plates into contact. To release, the animal peels its toe from the tip, like a strip of tape removed at a steep angle, and the angle at which the setae meet the surface changes, so that the contact breaks hair by hair with almost no effort. The adhesive is thus switched on and off by the geometry of the foot, and not by any chemical change.</p>
<p>The discovery has led engineers to try to build synthetic adhesives with similar structures. Early versions stuck well but lost their grip after a few uses, as dust and dirt filled the gaps between the fibres. Geckos, by contrast, keep their feet clean almost without effort: the pads shed dirt as the animal walks, so that a few steps on a clean surface restore much of the lost grip. This self-cleaning, which researchers are still trying to explain and copy, has turned out to be harder to reproduce than the stickiness itself.</p>` },
  items: [
    it('lsat-rcd-13050', 2, 'detail', 'According to the passage, a gecko’s foot does not rely on suction because',
      ['the animal clings equally well in a vacuum, where suction cannot work', 'the foot secretes a glue', 'the foot leaves a residue', 'the foot is covered with friction pads', 'geckos cannot climb glass'],
      '<p>Paragraph 1: the gecko "adheres equally well in a vacuum, where suction cannot work". {A}.</p>'),
    it('lsat-rcd-13051', 2, 'detail', 'According to the passage, the force that holds the gecko to a wall is',
      ['a weak attraction between molecules that acts when surfaces are in extremely close contact', 'a chemical glue made in the toes', 'the weight of the animal pressing down', 'a vacuum under each toe', 'static electricity from the animal’s tail'],
      '<p>Paragraph 2 names the van der Waals force, a weak attraction between molecules at close range. {A}.</p>'),
    it('lsat-rcd-13052', 3, 'inference', 'The passage suggests that a single seta’s adhesion to a wall is',
      ['very small, so that the animal’s hold depends on the very large number of setae', 'strong enough to hold the animal alone', 'impossible to measure', 'stronger than the whole foot’s adhesion', 'dependent on a glue'],
      '<p>The force between one plate and the wall is "minute", and the total is large only because the plates are so many. {A}.</p>'),
    it('lsat-rcd-13053', 3, 'function', 'The author compares the gecko’s release of its toe to removing tape from a surface primarily to',
      ['illustrate how adhesion can be broken gradually by peeling and not by pulling the whole foot straight off', 'argue that geckos are sticky like tape', 'show that tape is made from setae', 'suggest that geckos use glue', 'describe the first experiment on gecko feet'],
      '<p>The tape analogy shows that contact breaks hair by hair when the toe is peeled from the tip. {A}.</p>'),
    it('lsat-rcd-13054', 4, 'inference', 'The passage most strongly suggests that a synthetic adhesive that copied the gecko’s fibres but could not clean itself would',
      ['lose its grip as dirt collected in the gaps between the fibres', 'stick better after each use', 'be unable to stick at all on the first use', 'work only in a vacuum', 'be impossible to remove from a surface'],
      '<p>Paragraph 4 says early synthetic versions "lost their grip after a few uses, as dust and dirt filled the gaps". {A}.</p>'),
    it('lsat-rcd-13055', 4, 'inference', 'It can be inferred from the passage that a gecko walking on a wall',
      ['can release its foot easily because of the geometry of its setae, not because of any chemical change', 'must dissolve a glue at each step', 'releases its foot by pulling it straight away from the surface', 'sticks equally well whatever the angle of its setae', 'depends on the weight of the animal for the release'],
      '<p>Paragraph 3: "The adhesive is thus switched on and off by the geometry of the foot, and not by any chemical change." {A}.</p>'),
    it('lsat-rcd-13056', 5, 'strengthen', 'Which one of the following, if true, would most strengthen the explanation that the gecko’s hold comes from the sum of many tiny forces between the setae and the surface?',
      ['When the force on a single seta was measured and multiplied by the number of setae on a foot, the total came close to the force needed to hold the animal’s weight.', 'Geckos live in warm climates.', 'Some lizards have no setae at all.', 'Engineers have made synthetic fibres that lose grip.', 'Geckos can run up a glass wall.'],
      '<p>The explanation predicts that many tiny forces add up to a large one; a measurement showing that the sum matches the animal\'s weight is direct support. {A}. {E} was already known and fits many explanations, and the others do not test the claim.</p>'),
  ],
};
