// LSAT RC passage (natural science): booming sand dunes. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p306');
export default {
  group: 'p306',
  passage: { title: 'Passage: the dunes that hum', passage: `<p>Travellers crossing certain deserts have reported for centuries that the dunes make music. When sand slides down the steep face of a dune, a low, droning note rises from it, loud enough to be heard a few kilometres away and lasting as long as the sand moves. Listeners have compared it to a distant aircraft or a low organ pipe, and a walker who slides down the slope on her heels can start it. Only a minority of dunes do this. Those that boom tend to share a recipe: the sand must be dry, its grains must be rounded and of nearly the same size, usually a few tenths of a millimetre across, and their surfaces must be clean enough that dust does not coat them. Sand taken from the same dune on a damp day produces nothing at all.</p>
<p>An early explanation held that the whole dune acted like the body of a drum, so that the pitch depended on its size and shape. That idea has not survived measurement. The note of a given dune is remarkably steady, close to a hundred vibrations a second for many dunes, and it does not change when a smaller or larger patch of the slope is set sliding. What does change it is the sand. Dunes made of coarser grains give a different note from those of finer grains, which suggests that the sound originates in the grains’ own motion rather than in the dune’s shape.</p>
<p>The current account runs as follows. When an avalanche begins, layers of sand slide over one another. Collisions between grains in the sheared layer send out vibrations, and under the right conditions these become synchronised, so that countless grains move in time with one another and produce a single pure tone instead of a hiss. The slope beneath, whose layers of loose sand and firmer sand differ in stiffness, then traps the sound and carries it, much as a pipe amplifies a vibrating reed. This helps explain why a handful of the same sand poured in a laboratory makes only a faint squeak: the grains can start the vibration, but the dune supplies the amplifier.</p>
<p>The conditions for singing show how delicate the effect is. Moisture forms tiny bridges of water between grains and damps the vibrations. Dust coats the surfaces and makes the collisions soft. Even a change in wind can matter, since it sorts and polishes the sand, and dunes that have been silent for years have been reported to sing again after a season of strong winds. Researchers have therefore suggested that the sound of a dune can serve as a quick, rough indicator of the state of its grains.</p>` },
  items: [
    it('lsat-rcd-2008', 2, 'detail', 'According to the passage, which one of the following is true of dunes that boom?',
      ['Their sand is dry, rounded and of nearly uniform size.', 'Their sand is always damp.', 'They are always larger than silent dunes.', 'Their grains are coated in dust.', 'Their note varies with the size of the avalanche.'],
      '<p>Paragraph 1 gives the recipe. {A}. Damp sand and dust prevent singing; the note does not depend on how much slope slides (paragraph 2).</p>'),
    it('lsat-rcd-2009', 3, 'detail', 'According to the passage, why did the drum explanation fail?',
      ['The note of a dune stays steady when the size of the sliding patch changes, but varies with the grains.', 'Dunes produce no note at all.', 'Drums make no sound in the desert.', 'The note changes whenever the dune grows.', 'The dune’s shape was never measured.'],
      '<p>Paragraph 2: the note "does not change" when a smaller or larger patch slides, but does change with the sand. {A}.</p>'),
    it('lsat-rcd-2010', 3, 'inference', 'The passage suggests that sand from a booming dune, poured in a laboratory, makes only a faint squeak because',
      ['the laboratory pile lacks the sloping structure that traps and amplifies the sound', 'the sand is too wet', 'the grains lose their roundness in transport', 'grains cannot vibrate in a laboratory', 'the laboratory air is too warm'],
      '<p>Paragraph 3: the grains start the vibration "but the dune supplies the amplifier." {A}. Dampness and roundness are not what the passage offers here.</p>'),
    it('lsat-rcd-2011', 4, 'inference', 'It can be inferred from the passage that a dune that stops booming and later booms again after strong winds probably',
      ['has had its grains sorted or cleaned by the wind', 'has become larger', 'has become damper', 'has changed its location', 'has had its grains coated with dust'],
      '<p>Paragraph 4: wind "sorts and polishes the sand" and previously silent dunes sing again after strong winds. {A}. {E} would silence a dune.</p>'),
    it('lsat-rcd-2012', 4, 'inference', 'The passage most strongly supports which one of the following?',
      ['Two dunes made of grains of different sizes may give different notes.', 'All dunes of the same size produce the same note.', 'The pitch of a dune depends on its length.', 'Wet sand produces the loudest booming.', 'Booming requires wind at the moment of sliding.'],
      '<p>Paragraph 2: "Dunes made of coarser grains give a different note from those of finer grains." {A}.</p>'),
    it('lsat-rcd-2013', 4, 'detail', 'According to the passage, the role of the layers of the slope beneath the sliding sand is to',
      ['trap and carry the sound, somewhat as a pipe amplifies a reed', 'create the vibration by themselves', 'dampen the vibration', 'keep the grains dry', 'determine the colour of the sand'],
      '<p>Paragraph 3: the slope "traps the sound and carries it". {A}.</p>'),
    it('lsat-rcd-2014', 5, 'application', 'A researcher finds that sand from a silent dune, once washed, dried and sieved to uniform grains, squeaks when poured in the laboratory just as sand from a booming dune does. Which one of the following is best supported by the passage?',
      ['The original silence may have been caused by damp, dust or mixed grain sizes on the dune.', 'The dune’s shape is what normally gives it a note.', 'Washing sand makes grains irregular.', 'Silent dunes contain no sand.', 'A booming dune requires a drum-like shape.'],
      '<p>The passage names moisture, dust and uneven grains as the things that prevent singing; washing, drying and sieving would remove them. {A}. {B} is the rejected drum explanation.</p>'),
  ],
};
