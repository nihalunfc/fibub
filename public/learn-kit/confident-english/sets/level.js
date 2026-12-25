// Lesson 1.2: the level check. step 1 = first sentences, 2 = everyday grammar, 3 = longer and more careful English.
const q = (step, n, text, right, wrong, sol) => ({ id: `lv-${step}${n}`, type: 'mcq', step, q: text, options: [right, ...wrong], answer: 0, sol });
const S = 'Which sentence is right?';
export default { title: 'Level check', accent: 'en-IN',
  result: {
    1: { title: 'Start at Step 1: build your first sentences', text: 'Begin at lesson 1.1 and do every lesson in order. Take your time with 1.4 (word order) and 1.5 (questions): they fix the most.' },
    2: { title: 'Start at Step 2: everyday grammar', text: 'Your basic sentences are good. Do lesson 1.3 and the role plays in 1.6 to warm up, all of Module 2 for clear sounds, and then the grammar in Modules 3 and 4.' },
    3: { title: 'Start at Step 3: longer, more careful English', text: 'You have the everyday grammar. Do Module 2 for clear speech, then Module 5 (thinking in Malayalam, speaking in English) and the real conversations in Modules 6 and 7.' },
    4: { title: 'Your grammar is strong', text: 'Now work on how you sound and how easily you talk: Module 2, then speaking in front of people (Module 7) and literature (Module 9). If you plan to study abroad, look at the IELTS course too.' },
  },
  items: [
    q(1, 1, S, 'My brother plays football.', ['My brother football plays.', 'Plays my brother football.'], 'English order: who, action, what.'),
    q(1, 2, S, 'She is a teacher.', ['She a teacher.', 'She is teacher.'], 'You need <b>is</b> and <b>a</b>.'),
    q(1, 3, 'Where ______ you live?', 'do', ['are', 'is'], 'Where <b>do</b> you live?'),
    q(1, 4, 'I ______ two sisters.', 'have', ['am', 'has'], 'I <b>have</b>; she has.'),
    q(1, 5, 'He ______ to school by bus.', 'goes', ['go', 'going'], 'He, she, it: add -s or -es.'),
    q(1, 6, S, 'There are thirty students in my class.', ['In my class thirty students.', 'My class is having thirty students.'], '<b>There are</b> says that something exists.'),
    q(1, 7, 'This is my father. ______ name is Suresh.', 'His', ['Her', 'He'], 'For a man or boy: <b>his</b> name.'),
    q(2, 1, 'We ______ to Munnar last year.', 'went', ['go', 'have gone'], 'Last year is finished, so use the past: <b>went</b>.'),
    q(2, 2, 'Did you ______ the match yesterday?', 'see', ['saw', 'seen'], 'After <b>did</b>, use the plain verb.'),
    q(2, 3, 'One of my friends ______ in Dubai.', 'lives', ['live', 'living'], 'The verb matches <b>one</b>.'),
    q(2, 4, S, 'I have a fever.', ['I am having fever.', 'To me fever is there.'], 'For illness we say <b>I have</b>.'),
    q(2, 5, 'She was born ______ 2012.', 'in', ['on', 'at'], '<b>in</b> with years and months.'),
    q(2, 6, 'My mother ______ dinner now. Please wait.', 'is cooking', ['cooks', 'cook'], 'It is happening now: <b>is cooking</b>.'),
    q(2, 7, 'My school is ______ from here than yours.', 'farther', ['more far', 'most far'], 'Far, <b>farther</b> (or further), farthest.'),
    q(3, 1, 'I ______ in Thrissur since 2019.', 'have lived', ['am living', 'live'], 'It began in 2019 and is still true: <b>have lived</b> since.'),
    q(3, 2, 'If I ______ more time, I would learn the violin.', 'had', ['have', 'would have'], 'An imagined situation: <b>If I had</b>, I would...'),
    q(3, 3, S, 'Can you tell me where the station is?', ['Can you tell me where is the station?', 'Can you tell me the station is where?'], 'Inside another question, use normal order: where the station <b>is</b>.'),
    q(3, 4, S, 'We discussed the problem.', ['We discussed about the problem.', 'We discussed on the problem.'], '<b>Discuss</b> already means "talk about".'),
    q(3, 5, 'You have finished your homework, ______?', 'haven\'t you', ['isn\'t it', 'didn\'t you'], 'The tag repeats the helping verb: have, <b>haven\'t you</b>.'),
    q(3, 6, 'She asked me where I ______.', 'lived', ['do live', 'did lived'], 'Reported question: where I <b>lived</b>.'),
    q(3, 7, 'The film was boring, so I was ______.', 'bored', ['boring', 'bore'], 'The film is boring; the person is <b>bored</b>.'),
  ] };
