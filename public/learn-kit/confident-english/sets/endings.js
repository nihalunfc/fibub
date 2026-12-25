// Lesson 2.2: the three sounds of -s and the three sounds of -ed.
import { maker } from '../../english/make.js';
const { pick, best } = maker('end');
const S = { s: 's, quiet, as in cats', z: 'z, buzzing, as in dogs', iz: 'iz, one more beat, as in roses' };
const D = { t: 't, as in looked', d: 'd, as in played', id: 'id, one more beat, as in wanted' };
const ask = (w, a, set, why) => pick(`What is the ending sound of <b>${w}</b>?`, set[a], Object.keys(set).filter((k) => k !== a).map((k) => set[k]), why);
const quiet = 'The sound before it is quiet (no voice), so the ending is quiet too.', voice = 'The sound before it has voice, so the ending has voice too.';
export default { title: 'How does the word end?', accent: 'en-IN', items: [
  ask('books', 's', S, quiet), ask('shops', 's', S, quiet), ask('laughs', 's', S, 'laugh ends in an f sound, which is quiet: laughs.'),
  ask('friends', 'z', S, voice), ask('trees', 'z', S, 'After a vowel sound it always buzzes.'), ask('plays', 'z', S, 'After a vowel sound it always buzzes.'), ask('girls', 'z', S, voice),
  ask('buses', 'iz', S, 'After s, z, sh, ch and j sounds we need an extra beat: bus-iz.'), ask('watches', 'iz', S, 'After ch we need an extra beat: watch-iz.'), ask('pages', 'iz', S, 'page ends in a j sound: page-iz, two beats.'),
  ask('washed', 't', D, quiet + ' One beat: washt.'), ask('stopped', 't', D, quiet + ' One beat: stopt.'), ask('laughed', 't', D, 'The f sound is quiet: laft.'),
  ask('called', 'd', D, voice + ' One beat: calld.'), ask('opened', 'd', D, voice + ' Two beats, not three: o-pend.'), ask('cried', 'd', D, 'After a vowel sound: cried.'),
  ask('needed', 'id', D, 'The word already ends in d, so we need an extra beat: need-id.'), ask('started', 'id', D, 'The word already ends in t, so we need an extra beat: start-id.'),
  pick('How many beats are in <b>walked</b>?', 'One: walkt', ['Two: walk-ed', 'Three'], 'Only words ending in a t or d sound get the extra beat.', 'We see "ed" and want to say it. The spelling is old; the sound is just t.'),
  pick('How many beats are in <b>roses</b>?', 'Two: roz-iz', ['One: roz', 'Three'], 'rose ends in z, so the plural needs one more beat.'),
  best('She cooks well.', ['She cook well.', 'She cookes well.'], 'The small s at the end shows that you know the grammar. Let people hear it.'),
  best('Yesterday I watched a film.', ['Yesterday I watch a film.', 'Yesterday I watcheded a film.'], 'The quiet t at the end of <b>watched</b> is what tells the listener it is past.'),
] };
