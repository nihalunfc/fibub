// LSAT RC passage (humanities): tuning systems for keyboards. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p12');
export default {
  group: 'p12',
  passage: { title: 'Passage: the problem of the keyboard', passage: `<p>A stringed instrument that can bend a note, such as a violin, can play in tune in any key, because the player’s ear places each pitch exactly. A keyboard cannot. Once its strings or pipes are tuned, each key sounds a single fixed pitch, and a tuner must decide in advance which pitches to provide. This would be easy if music were built from perfectly pure intervals, but it is not. The mathematics of sound contains a stubborn mismatch: if one tunes a series of twelve pure fifths, the result is a note slightly higher than the one reached by climbing seven octaves. The gap, called the comma, is small but audible, and no arrangement of twelve fixed notes can remove it without compromise.</p>
<p>For centuries, keyboard makers and theorists tried different compromises. In the system known as meantone, the major thirds were tuned to be pure and the small error was thrown onto a few fifths, so that chords in the common keys sounded sweet and chords in remote keys sounded harsh. Composers working in this system learned to treat each key as having its own colour: a piece in a key whose chords were close to pure sounded serene, while one in a distant key might be intentionally rough. The system rewarded composers who stayed near home and penalised those who wandered.</p>
<p>As music grew more adventurous, moving freely among keys, the limits of meantone became a nuisance. Other systems spread the error more evenly, so that every key was usable but each retained a slightly different character. Eventually the idea of equal temperament, in which each of the twelve fifths is made slightly narrow by the same amount and every semitone is identical, became standard. In equal temperament all keys are equally usable, and a piece may be moved up or down without altering its sound. The price is that no interval except the octave is perfectly pure, and thirds in particular sound a little restless to ears trained on older systems.</p>
<p>Musicians have since disputed whether the change was a loss. Advocates of historical tunings claim that the old systems gave the music a variety that equal temperament flattened, and that the sound of baroque and earlier works is best heard on instruments tuned as their composers expected. Defenders of equal temperament reply that the variety is exaggerated, that most listeners cannot tell the difference, and that without a single standard the modern repertoire, with its rapid changes of key, would be impossible to play on one instrument.</p>
<p>What the dispute shows is that tuning is not a matter of finding the correct pitches but of choosing which imperfections to accept. Each system buys something and gives something up. The question for the musician is not which tuning is right in the abstract, but which suits the music being played.</p>` },
  items: [
    it('lsat-rdi-821', 2, 'detail', 'According to the passage, the "comma" is',
      ['the small gap between twelve pure fifths and seven octaves', 'a rest in a musical score', 'the name of a tuning system', 'the difference between two violins', 'an error caused by poor tuners'],
      '<p>Paragraph 1. {A}.</p>'),
    it('lsat-rdi-822', 2, 'detail', 'According to the passage, in the meantone system',
      ['the major thirds were pure and the error fell on a few fifths', 'all keys sounded the same', 'every interval except the octave was impure', 'chords in remote keys sounded the sweetest', 'the fifths were all pure'],
      '<p>Paragraph 2. {A}. {C} describes equal temperament.</p>'),
    it('lsat-rdi-823', 3, 'inference', 'The passage most strongly suggests that a composer writing for a keyboard in meantone tuning might',
      ['choose a distant key to produce a deliberately harsh effect', 'be unable to write in any key but one', 'be unaffected by the choice of key', 'avoid all chords', 'write only for the violin'],
      '<p>Paragraph 2: a piece in a distant key "might be intentionally rough". {A}.</p>'),
    it('lsat-rdi-824', 3, 'inference', 'It can be inferred from the passage that a violinist, unlike a keyboard player,',
      ['can adjust the pitch of a note while playing', 'must tune in equal temperament', 'cannot play in remote keys', 'is not affected by the comma at all', 'must choose a tuning system in advance'],
      '<p>Paragraph 1: the player’s ear places each pitch exactly. {A}. {D} overstates: the passage says only that the player can adjust.</p>'),
    it('lsat-rdi-825', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['Equal temperament made it possible to play in any key and to transpose without changing the sound, at the cost of purity in most intervals.', 'Equal temperament produces perfectly pure thirds.', 'Meantone was abandoned because it was inaccurate.', 'Historical tunings are universally preferred by modern audiences.', 'The comma disappears in equal temperament.'],
      '<p>Paragraph 3 states the benefit and the price. {A}. {E} is wrong because the error is spread out, not removed ("no arrangement ... can remove it").</p>', 'Thinking equal temperament cures the comma.'),
    it('lsat-rdi-826', 4, 'inference', 'The defenders of equal temperament, as described in the fourth paragraph, would most likely agree that',
      ['one standard tuning allows music that changes key rapidly to be played on one instrument', 'baroque music cannot be played at all', 'older tunings should be forbidden', 'listeners always prefer equal temperament', 'meantone has no historical interest'],
      '<p>They argue that without a single standard "the modern repertoire ... would be impossible to play on one instrument". {A}. The others overstate.</p>'),
    it('lsat-rdi-827', 5, 'author’s attitude', 'The last paragraph most strongly suggests that the author regards the dispute about tuning as',
      ['not resolvable by finding a single correct answer, since each system has trade-offs', 'proof that equal temperament is mistaken', 'a quarrel without any basis', 'a sign that musicians are unskilled', 'easily settled by measuring pitch'],
      '<p>"Tuning is not a matter of finding the correct pitches but of choosing which imperfections to accept." {A}.</p>'),
  ],
};
