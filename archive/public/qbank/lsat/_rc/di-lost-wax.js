// LSAT RC passage (humanities, detail and inference): lost-wax casting. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p2709');
export default {
  group: 'p2709',
  passage: { title: 'Passage: the wax that disappears', passage: `<p>Workshops in the Indus valley, Greece, West Africa and China all arrived, independently or by exchange, at the same method for casting metal figures. The sculptor first models the figure in beeswax, down to the folds of cloth and the lines of the face. Wax rods are attached to it to serve as channels, and the whole is covered in layers of fine clay, then a coarser one, which dries into a shell. When the shell is heated, the wax melts and runs out, leaving a hollow in the exact shape of the model. Molten bronze is poured into the cavity through the channels left by the rods. After it cools, the shell is broken away and the channels are cut off, and the figure is cleaned and polished. The wax is lost; hence the name.</p>
<p>The method has advantages that explain its long life. Because the wax can be shaped by hand, the sculptor is free to make undercuts, such as an arm held clear of the body, that would trap a mould made in two pieces. Fine detail survives, since the clay takes the impression of every mark in the wax. A figure can also be cast hollow: if the model is built over a core of clay and the wax is only a thin layer, the metal fills only the space left by the wax. A hollow figure uses far less bronze, which was costly, and is easier to carry; it also cools more evenly, which lessens the risk of cracking.</p>
<p>The price of this freedom is that the mould is broken to release the cast, so each casting is a one-off. A workshop that wished to make many copies had to make another wax model from the first figure, a step that adds a chance of error. Casting also requires care, since a poorly vented shell may trap air and leave a hole in the figure, and flaws are often discovered only after the shell is broken. Workshops repaired them by patching, which is why close study of an old bronze often shows squares of metal let into the surface and polished to blend with the rest.</p>
<p>Because the surface of the cast records the surface of the wax, archaeologists can sometimes read the sculptor’s hand: a thumbprint in a fold of cloth, or a line where two pieces of wax were joined. A figure cast in this way thus preserves two things, the shape of the finished image and a trace of the moment in which it was made.</p>` },
  items: [
    it('lsat-rcd-25008', 2, 'detail', 'According to the passage, what happens to the wax during casting?',
      ['It is melted out of the clay shell before the metal is poured.', 'It is mixed with the bronze.', 'It is polished after the casting.', 'It is kept to make the next figure.', 'It is replaced by a second wax model.'],
      '<p>The first paragraph says the shell is heated, "the wax melts and runs out", and the molten bronze is then poured into the hollow. {A}.</p>'),
    it('lsat-rcd-25009', 2, 'detail', 'According to the passage, why can a sculptor make an arm held clear of the body in lost-wax casting?',
      ['The wax can be shaped by hand, so undercuts do not trap a mould made of pieces.', 'The arm is cast separately in every case.', 'Bronze is lighter than wax.', 'The clay shell is not broken.', 'Hollow figures cannot have arms.'],
      '<p>The second paragraph says wax allows "undercuts, such as an arm held clear of the body, that would trap a mould made in two pieces". {A}.</p>'),
    it('lsat-rcd-25010', 3, 'inference', 'The passage suggests that a bronze figure cast hollow, compared with one cast solid, would most likely be',
      ['lighter and cheaper in metal', 'heavier and more likely to crack', 'unable to show fine detail', 'impossible to repair', 'made without wax'],
      '<p>The passage says a hollow figure "uses far less bronze" and "is easier to carry", and cools more evenly. {A}.</p>'),
    it('lsat-rcd-25011', 3, 'detail', 'According to the passage, a workshop that wanted many copies of a figure had to',
      ['make a new wax model from the first figure', 'reuse the original clay shell', 'cast the figures without wax', 'avoid undercuts', 'break the first figure'],
      '<p>Each casting is a one-off because the mould is broken, so the workshop had to make another wax model from the first figure. {A}. The shell cannot be reused because it is broken.</p>'),
    it('lsat-rcd-25012', 4, 'inference', 'The passage most strongly suggests that squares of metal let into the surface of an old bronze indicate that',
      ['the casting had a flaw, such as a hole left by trapped air, that was repaired', 'the figure was cast in two pieces on purpose', 'the figure was made of different metals for beauty', 'the figure was made without wax', 'the sculptor’s thumbprint was added later'],
      '<p>The third paragraph says flaws, such as holes from trapped air, were repaired by patching, "which is why" squares of metal are found. {A}.</p>'),
    it('lsat-rcd-25013', 4, 'inference', 'It can be inferred from the passage that a thumbprint can be found on the surface of a bronze because',
      ['the cast preserves the surface of the wax model in which the thumbprint was made', 'the sculptor pressed the bronze while hot', 'the clay shell was polished with the thumb', 'thumbprints are made in bronze after casting', 'the print was added to identify the owner'],
      '<p>The last paragraph says the surface of the cast records the surface of the wax, so a mark made in the wax appears in the metal. {A}.</p>'),
    it('lsat-rcd-25014', 5, 'application', 'Which one of the following would be the best example of a drawback of lost-wax casting described in the passage?',
      ['A workshop discovers after breaking the shell that trapped air has left a hole in a figure’s shoulder.', 'A sculptor finds that wax can be shaped by hand.', 'A figure is cast with an arm held clear of the body.', 'A hollow figure turns out lighter than expected.', 'An archaeologist finds a thumbprint in a fold of cloth.'],
      '<p>The third paragraph lists the drawbacks: broken moulds, an error-prone copying step, and flaws "discovered only after the shell is broken". {A} is a flaw found late. The others are advantages or evidence.</p>')
  ],
};
