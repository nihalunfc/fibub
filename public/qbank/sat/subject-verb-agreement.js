// SAT Reading and Writing · Standard English conventions · subject-verb agreement. Original sentences (fibub).
import { choose, place, shuffleOpts } from './_util.js';
const F = { section: 'rw', domain: 'conventions' };
const Q = 'Which choice completes the text so that it conforms to the conventions of Standard English?';
// [singular subject head, plural subject head, a phrase that sits between subject and verb, verb set [sing, plural, past-ish wrong, -ing]]
const SUBJ = [
  ['The collection', 'The collections', 'of handwritten letters from the early settlers', 'gives', 'give', 'giving', 'having given'],
  ['The study', 'The studies', 'of coral reefs near the two islands', 'suggests', 'suggest', 'suggesting', 'having suggested'],
  ['The leader', 'The leaders', 'of the volunteer firefighters in the valley towns', 'plans', 'plan', 'planning', 'having planned'],
  ['The map', 'The maps', 'showing the old trade routes across the desert', 'reveals', 'reveal', 'revealing', 'having revealed'],
  ['The flock', 'The flocks', 'of migrating geese that pass over the lake', 'returns', 'return', 'returning', 'having returned'],
  ['The report', 'The reports', 'on rising water levels in the coastal wetlands', 'warns', 'warn', 'warning', 'having warned'],
  ['The design', 'The designs', 'for the new bridges over the river', 'includes', 'include', 'including', 'having included'],
  ['The painting', 'The paintings', 'by the artist\'s many students', 'hangs', 'hang', 'hanging', 'having hung'],
  ['The recipe', 'The recipes', 'passed down through four generations of bakers', 'calls', 'call', 'calling', 'having called'],
  ['The telescope', 'The telescopes', 'built by the university\'s engineering students', 'tracks', 'track', 'tracking', 'having tracked'],
];
const REST = { gives: 'historians a vivid picture of daily life.', suggests: 'that warmer water slows their growth.', plans: 'to train new members every spring.', reveals: 'how goods moved between distant cities.', returns: 'each autumn to the same marshes.', warns: 'that several roads may flood within a decade.', includes: 'wide lanes for cyclists.', hangs: 'in the museum\'s main hall.', calls: 'for an unusual amount of cardamom.', tracks: 'faint objects at the edge of the solar system.' };

const it = (id, level, sub, text, options, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['sat'], sub, facets: F, q: `<p>${text}</p><p>${Q}</p>`, options, answer: 0, sol, trap });
export default {
  topic: 'subject-verb-agreement',
  gens: [
    { id: 'sat-sv-g01', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'words between subject and verb', facets: F, format: 'single',
      make(r) {
        const s = choose(r, SUBJ), plural = r() < 0.5;
        const subj = plural ? s[1] : s[0], right = plural ? s[4] : s[3], wrong = plural ? s[3] : s[4];
        const o = shuffleOpts(r, right, [wrong, s[6], s[5]]);
        return { q: `<p>${subj} ${s[2]} ______ ${REST[s[3]]}</p><p>${Q}</p>`, ...o,
          sol: `<p>The verb must agree with the subject, <b>${subj.replace('The ', '').toLowerCase()}</b>, which is ${plural ? 'plural' : 'singular'}. The words "${s[2]}" sit between them and do not change it. So the verb is "<b>${right}</b>". A form like "${s[5]}" would leave the sentence with no main verb.</p>`,
          trap: `Matching the verb to the nearest noun in "${s[2]}" instead of to the real subject.` };
      } },
  ],
  items: [
    { id: 'sat-sv-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'compound subject', facets: F,
      q: `<p>The mayor and the city's chief engineer ______ the new flood barrier at a public meeting next week.</p><p>${Q}</p>`,
      options: ['will present', 'presents', 'is presenting', 'has presented'], answer: 0,
      sol: '<p>Two subjects joined by "and" make a plural subject, so singular forms ("presents", "is presenting", "has presented") are wrong. "Next week" also needs a future form: <b>will present</b>.</p>' },
    { id: 'sat-sv-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'each and every', facets: F,
      q: `<p>Each of the twelve new trails in the national park ______ a sign showing its length and difficulty.</p><p>${Q}</p>`,
      options: ['has', 'have', 'having', 'are having'], answer: 0,
      sol: '<p>The subject is "Each", which is singular; "of the twelve new trails" does not change it. So: <b>has</b>.</p>' },
    { id: 'sat-sv-003', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'inverted order', facets: F,
      q: `<p>Beneath the floor of the ancient temple ______ a network of narrow tunnels that archaeologists mapped only in 2019.</p><p>${Q}</p>`,
      options: ['lies', 'lie', 'are lying', 'lying'], answer: 0,
      sol: '<p>The sentence is inverted: the subject comes after the verb. Ask "what lies beneath the floor?" A <i>network</i> (singular), so <b>lies</b>. "Tunnels" is inside the phrase "of narrow tunnels".</p>' },
    { id: 'sat-sv-004', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'neither nor', facets: F,
      q: `<p>Neither the original blueprints nor the architect's own notebook ______ how the dome was supported during construction.</p><p>${Q}</p>`,
      options: ['explains', 'explain', 'explaining', 'have explained'], answer: 0,
      sol: '<p>With "neither ... nor", the verb agrees with the nearer subject: "notebook", singular. So <b>explains</b>.</p>' },
    it('sat-sv-105', 2, 'basic agreement', 'The flowers in the community garden ______ every spring, and visitors come from nearby towns to see them.',
      ['bloom', 'blooms', 'blooming', 'has bloomed'], '<p>The subject is the plural "flowers", so the verb is plural: <b>bloom</b>. "Garden" is inside the phrase "in the community garden" and does not control the verb.</p>'),
    it('sat-sv-106', 2, 'compound subject', 'Both the pilot and the co-pilot ______ completed the safety checks before the flight.',
      ['have', 'has', 'is', 'having'], '<p>"Both ... and" makes a plural subject, so <b>have</b>.</p>'),
    it('sat-sv-107', 2, 'words between subject and verb', 'The box of old photographs that my grandmother kept in the attic ______ many memories for our family.',
      ['holds', 'hold', 'holding', 'have held'], '<p>The subject is the singular "box", not "photographs": <b>holds</b>.</p>', 'Matching the verb to the nearest noun.'),
    it('sat-sv-108', 3, 'indefinite pronoun', 'Everyone on the team ______ expected to arrive at the stadium by seven o\'clock.',
      ['is', 'are', 'were', 'being'], '<p>"Everyone" is singular, so <b>is</b>. "Of the team" is just a phrase.</p>'),
    it('sat-sv-109', 3, 'either or', 'Either the students or their teacher ______ going to present the findings at the assembly.',
      ['is', 'are', 'were', 'being'], '<p>With "either ... or", the verb agrees with the nearer subject, "teacher", which is singular: <b>is</b>.</p>'),
    it('sat-sv-110', 3, 'collective noun', 'The committee ______ its final report to the council on Thursday.',
      ['submits', 'submit', 'submitting', 'have submitted'], '<p>"Committee" acts as one unit here, so it takes a singular verb: <b>submits</b>. The pronoun "its" confirms the singular.</p>'),
    it('sat-sv-111', 3, 'there is', 'In the northern corner of the valley ______ several ancient stone circles that scientists are still studying.',
      ['stand', 'stands', 'standing', 'has stood'], '<p>The sentence is inverted. The subject, "circles", comes after the verb and is plural: <b>stand</b>.</p>'),
    it('sat-sv-112', 3, 'noun after "one of"', 'One of the oldest manuscripts in the library ______ written entirely in a script no one can read today.',
      ['is', 'are', 'were', 'being'], '<p>The subject is "One", so the verb is singular: <b>is</b>. "Manuscripts" belongs to the phrase "of the oldest manuscripts".</p>'),
    it('sat-sv-113', 3, 'who clause', 'Anyone who ______ to join the choir should speak to Ms. Okafor after the rehearsal.',
      ['wishes', 'wish', 'wishing', 'have wished'], '<p>"Anyone" is singular, and "who" refers to it, so the verb in the clause is singular: <b>wishes</b>.</p>'),
    it('sat-sv-114', 4, 'phrase between subject and verb', 'The accuracy of the instruments, together with the skill of the technicians, ______ the reliability of the laboratory\'s results.',
      ['ensures', 'ensure', 'ensuring', 'to ensure'], '<p>"Together with ..." does not make the subject plural. The subject is "accuracy", singular: <b>ensures</b>.</p>', 'Treating "together with" like "and".'),
    it('sat-sv-115', 4, 'quantity phrase', 'Three hundred kilometres ______ a long distance to cycle in a single day, even for an experienced rider.',
      ['is', 'are', 'were', 'have been'], '<p>A distance treated as a single amount takes a singular verb: <b>is</b>.</p>'),
    it('sat-sv-116', 4, 'neither nor', 'Neither the manager nor the engineers ______ aware of the fault until the system failed.',
      ['were', 'was', 'is', 'being'], '<p>With "neither ... nor", the verb agrees with the nearer subject, "engineers", which is plural. The past tense also fits "until the system failed": <b>were</b>.</p>'),
    it('sat-sv-117', 4, 'inverted order', 'Among the artefacts found at the site ______ a bronze mirror that dates from around 200 BCE.',
      ['is', 'are', 'were', 'have been'], '<p>The subject is "mirror", singular, and it comes after the verb. Hence <b>is</b>. The plural "artefacts" is inside the opening phrase.</p>', 'Using the plural noun in the opening phrase as the subject.'),
    it('sat-sv-118', 5, 'long subject', 'The decision of the three judges, after weeks of reviewing hundreds of applications from schools across the country, ______ announced next Monday.',
      ['will be', 'were', 'be', 'having been'], '<p>The subject is "decision", singular, and the sentence needs a future form: <b>will be</b>. "Were" is plural and past.</p>'),
    it('sat-sv-119', 5, 'relative pronoun', 'Marta is one of the few researchers who ______ studied how the glaciers of the Andes are changing.',
      ['have', 'has', 'is', 'having'], '<p>"Who" refers to "researchers", which is plural, so the verb is plural: <b>have</b>. The phrase "one of the few researchers who" takes a plural verb.</p>', 'Linking "who" to "one" instead of "researchers".'),
  ],
};
