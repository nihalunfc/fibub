// LSAT · Logical Reasoning · quantifier drills: all, most, some, none. Templated with everyday groups (original, fibub).
import { sample, choose, shuffle5, place } from './_util.js';
const F = { section: 'lr', qtype: 'must-be-true' };
const G = ['students in the art class', 'people who play chess', 'residents of Elm Street', 'people who own bicycles', 'employees of the bakery', 'people who speak French',
  'members of the book club', 'volunteers at the animal shelter', 'runners in the marathon', 'people who grow tomatoes', 'guests at the reunion', 'people who drink coffee',
  'nurses at the clinic', 'people who sing in a choir', 'engineers at the firm', 'people who swim every week', 'players on the soccer team', 'people who collect stamps'];
const all = (a, b) => `All ${a} are ${b}.`, some = (a, b) => `Some ${a} are ${b}.`, most = (a, b) => `Most ${a} are ${b}.`, none = (a, b) => `No ${a} are ${b}.`;
const qi = (id, level, sub, stmts, options, sol) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: F, format: 'single',
  q: `<p>${stmts}</p><p>If the statements above are true, which one of the following must also be true?</p>`, options, answer: 0, sol });

const PAT = [
  { p: (A, B, C) => [all(A, B), all(B, C)], c: (A, B, C) => all(A, C), w: (A, B, C) => [all(C, A), all(B, A), none(A, C), all(C, B), most(C, A)],
    why: 'All A are B and all B are C link into a chain, A → B → C, so all A are C. The chain only runs forward: nothing says every C is an A.' },
  { p: (A, B) => [some(A, B)], c: (A, B) => some(B, A), w: (A, B, C) => [all(A, B), all(B, A), most(B, A), most(A, B), none(A, C)],
    why: '"Some" works both ways: if some A are B, there is at least one thing that is both, so some B are A. It says nothing about all or most.' },
  { p: (A, B, C) => [all(A, B), some(C, A)], c: (A, B, C) => some(C, B), w: (A, B, C) => [all(C, B), most(C, B), all(B, C), all(B, A), none(C, B)],
    why: 'The C that are A are also B (every A is a B), so at least some C are B. We cannot say all or most, because the "some" may be only a few.' },
  { p: (A, B, C) => [most(A, B), most(A, C)], c: (A, B, C) => some(B, C), w: (A, B, C) => [most(B, C), all(B, C), most(C, B), all(A, C), none(B, C)],
    why: 'Two "mosts" about the same group must overlap: more than half of the A are B and more than half are C, so at least one A is both, and some B are C. This is the one way two "mosts" give a conclusion.' },
  { p: (A, B, C) => [all(A, B), none(B, C)], c: (A, B, C) => none(A, C), w: (A, B, C) => [none(A, B), some(A, C), all(C, A), most(C, A), all(C, B)],
    why: 'Every A is inside the B group, and no B is a C, so no A can be a C.' },
  { p: (A, B, C) => [most(A, B), all(B, C)], c: (A, B, C) => most(A, C), w: (A, B, C) => [all(A, C), most(C, A), most(C, B), all(C, B), all(A, B)],
    why: 'The A that are B (more than half of them) are all C, so more than half of the A are C: most A are C.' },
];

export default {
  topic: 'quantifiers',
  gens: [
    { id: 'lsat-qt-g01', type: 'mcq', marks: 1, level: 3, exams: ['lsat'], sub: 'all, most, some, none', facets: F, format: 'single',
      make(r) {
        const [A, B, C] = sample(r, G, 3), pat = choose(r, PAT);
        const prem = pat.p(A, B, C), right = pat.c(A, B, C);
        const o = shuffle5(r, right, pat.w(A, B, C));
        return { q: `<p>${prem.join(' ')}</p><p>If the statements above are true, which one of the following must also be true?</p>`, ...o,
          sol: `<p>${pat.why}</p><p>Answer: <b>${right}</b> Each other option could be false while the statements are true.</p>`,
          trap: 'Treating "some" or "most" as if it were "all", or reversing an "all" statement.' };
      } },
  ],
  items: [
    { id: 'lsat-qt-001', type: 'mcq', marks: 1, level: 2, exams: ['lsat'], sub: 'some and some', facets: F,
      q: '<p>Some architects are painters. Some painters are sculptors.</p><p>If the statements above are true, which one of the following must also be true?</p>',
      options: ['None of these must be true: some architects might or might not be sculptors.', 'Some architects are sculptors.', 'Some sculptors are architects.', 'No architects are sculptors.', 'Most painters are architects.'], answer: 0,
      sol: '<p>Two "some" statements never combine. The architects who paint might be completely different painters from the ones who sculpt. So nothing follows about architects and sculptors.</p>' },
    qi('lsat-qt-002', 2, 'all and none', 'All of the surgeons at the hospital are careful. No careful person is reckless.',
      ['No surgeon at the hospital is reckless.', 'All careful people are surgeons.', 'Some surgeons at the hospital are reckless.', 'No careful person is a surgeon.', 'Most surgeons at the hospital are reckless.'],
      '<p>Surgeon → careful, and careful → not reckless, so every surgeon is not reckless. The other options reverse the chain or contradict it.</p>'),
    qi('lsat-qt-003', 3, 'most and all', 'Most of the hikers in the group carry maps. Everyone who carries a map also carries a compass.',
      ['Most of the hikers in the group carry compasses.', 'All of the hikers in the group carry compasses.', 'Everyone who carries a compass carries a map.', 'Some hikers carry a compass but no map.', 'Fewer than half of the hikers carry compasses.'],
      '<p>More than half carry maps, and all those map-carriers carry compasses, so more than half carry compasses. "All" is too strong, since the non-map-carriers may have none.</p>'),
    qi('lsat-qt-004', 3, 'some not', 'Some of the bakery’s loaves are not gluten-free. All of the bakery’s rye loaves are gluten-free.',
      ['Some of the bakery’s loaves are not rye loaves.', 'No rye loaf is gluten-free.', 'Some rye loaves are not gluten-free.', 'All of the bakery’s loaves are rye.', 'Most of the bakery’s loaves are rye.'],
      '<p>The loaves that are not gluten-free cannot be rye, because all rye loaves are gluten-free. So some loaves are not rye.</p>'),
    qi('lsat-qt-005', 3, 'none and some', 'No sailor on the ship is afraid of storms. Some of the ship’s passengers are sailors.',
      ['Some of the ship’s passengers are not afraid of storms.', 'Some of the ship’s passengers are afraid of storms.', 'No passenger is afraid of storms.', 'Most passengers are sailors.', 'All the passengers on the ship are sailors.'],
      '<p>The passengers who are sailors fear no storms, so at least some passengers are not afraid. We cannot say anything about the other passengers.</p>'),
    qi('lsat-qt-006', 4, 'overlap by counting', 'Of the ten members of a book club, seven read poetry and six write fiction.',
      ['At least three of the members both read poetry and write fiction.', 'At least six of the members both read poetry and write fiction.', 'Exactly three of the members both read poetry and write fiction.', 'Some members neither read poetry nor write fiction.', 'No member both reads poetry and writes fiction.'],
      '<p>7 + 6 = 13, which is 3 more than the 10 members, so at least 3 must be counted twice. We cannot say "exactly" three, as the overlap might be larger.</p>'),
    qi('lsat-qt-007', 3, 'all and none', 'Every volunteer at the festival is either a student or a retiree. No volunteer at the festival is a student.',
      ['Every volunteer at the festival is a retiree.', 'Some volunteers at the festival are students.', 'No volunteer at the festival is a retiree.', 'Most retirees volunteer at the festival.', 'Some retirees are students.'],
      '<p>Student or retiree, and not a student, leaves retiree. The conclusion applies to every volunteer.</p>'),
    qi('lsat-qt-008', 4, 'chain of three', 'Some of the village’s farmers keep goats. All goat-keepers in the village make cheese. No cheese-maker in the village sells at the market.',
      ['Some of the village’s farmers do not sell at the market.', 'All of the village’s farmers make cheese.', 'Most of the village’s farmers sell at the market.', 'No farmer in the village keeps goats.', 'Some cheese-makers in the village are not goat-keepers.'],
      '<p>The farmers who keep goats make cheese and so do not sell at the market. So some farmers do not sell there. The other options go beyond the chain or contradict it.</p>'),
    qi('lsat-qt-009', 4, 'only', 'Only registered members may vote in the club election. Most of the people who voted were over fifty.',
      ['Some registered members are over fifty.', 'Most registered members are over fifty.', 'All registered members voted.', 'Some people over fifty are not registered members.', 'No one under fifty is a registered member.'],
      '<p>All voters are members, and most voters are over fifty, so some of those voters are members over fifty. We cannot move from voters to all members, since the members who did not vote are unknown.</p>'),
    qi('lsat-qt-010', 5, 'most and none', 'Most of the lakeside cabins have a boat dock. No cabin with a boat dock has a garden.',
      ['Most of the lakeside cabins have no garden.', 'All cabins without a boat dock have a garden.', 'Some cabins with gardens have a boat dock.', 'Most of the lakeside cabins have a garden.', 'No lakeside cabin has a garden.'],
      '<p>More than half of the cabins have a dock, and none of those has a garden. So more than half of the cabins have no garden. We know nothing about the cabins without docks.</p>'),
    qi('lsat-qt-011', 5, 'some and not all', 'Some of the museum’s paintings are on loan. None of the paintings on loan is by a living artist. All of the museum’s paintings by living artists are for sale.',
      ['Some of the museum’s paintings are not by a living artist.', 'Some of the museum’s paintings on loan are for sale.', 'All of the museum’s paintings are on loan.', 'Some paintings for sale are on loan.', 'No painting that is not for sale is on loan.'],
      '<p>The paintings on loan are not by living artists, so at least some paintings are not by living artists. The remaining options either contradict the statements or claim more than they give.</p>'),
  ],
};
