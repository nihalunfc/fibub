// Lesson 2.6: word stress.
import { maker } from '../../english/make.js';
const { pick } = maker('str');
// syllables, index of the strong one, note
const W = [
  [['ho', 'tel'], 1, 'Many people here say HO-tel.'], [['com', 'pu', 'ter'], 1], [['hos', 'pi', 'tal'], 0], [['ba', 'na', 'na'], 1], [['de', 'vel', 'op'], 1, 'Not DE-ve-lop.'],
  [['e', 'vent'], 1], [['en', 'gi', 'neer'], 2, 'Words ending in -eer are strong at the end.'], [['Sat', 'ur', 'day'], 0, 'All the days are strong at the start.'],
  [['im', 'por', 'tant'], 1], [['gui', 'tar'], 1], [['fa', 'mi', 'ly'], 0], [['to', 'mor', 'row'], 1], [['pho', 'to', 'graph'], 0], [['pho', 'tog', 'ra', 'pher'], 1, 'The strong part moves: PHO-to-graph, pho-TOG-ra-pher.'],
  [['ed', 'u', 'ca', 'tion'], 2, 'Words ending in -tion are strong just before it.'], [['cat', 'e', 'gor', 'y'], 0], [['e', 'lec', 'tric'], 1, 'Words ending in -ic are strong just before it.'], [['com', 'mit', 'tee'], 1],
];
const show = (s, k) => s.map((x, i) => (i === k ? x.toUpperCase() : x.toLowerCase())).join('-');
export default { title: 'Find the strong part', accent: 'en-IN', items: [
  ...W.map(([s, k, note]) => pick(`Which is right for <b>${s.join('')}</b>?`, show(s, k), s.map((_, i) => i).filter((i) => i !== k).slice(0, 2).map((i) => show(s, i)), `<b>${show(s, k)}</b>. ${note || 'Make the strong part longer and louder, and let the others be short.'}`)),
  pick('"They will <b>record</b> the song." How do you say record here?', 're-CORD, because it is an action', ['REC-ord, because it is a thing', 'Both parts equal'], 'Thing: a <b>REC</b>ord. Action: to re<b>CORD</b>.'),
  pick('"She gave me a <b>present</b>." How do you say present here?', 'PRES-ent, because it is a thing', ['pre-SENT, because it is an action', 'Both parts equal'], 'Thing: a <b>PRES</b>ent. Action: to pre<b>SENT</b> a project.'),
  pick('What makes a part of a word strong in English?', 'It is longer, louder and a little higher', ['It is said twice', 'It is said faster'], 'Longer is the most useful one to practise: ba-NAAA-na.'),
] };
