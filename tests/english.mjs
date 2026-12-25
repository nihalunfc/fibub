// Checks for the English exam courses (CELPIP, TOEFL): score and plan rules, every practice set (ids, answers,
// options, groups, word-order chips), and every lesson (figures and sets exist, quiz, key points, sources).
// Run: node tests/english.mjs (part of npm test).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import yaml from 'js-yaml';
const S = await import('../public/learn-kit/english/scores.js');
const { makePlan } = await import('../public/learn-kit/english/plan-core.js');
const { checkItem, norm } = await import('../public/learn-kit/english/check.js');

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.error('FAIL ' + name)); };
const eq = (name, got, want) => ok(`${name}: got ${got}, want ${want}`, got === want);

// Score rules (IRCC CRS table, ETS overall-band rule)
eq('CELPIP 11 → CLB', S.celpipToClb(11), 10);
eq('CELPIP 7 → CLB', S.celpipToClb(7), 7);
eq('CELPIP 3 → CLB', S.celpipToClb(3), 0);
eq('CRS CLB 9 single', S.crsFirstLanguage(9), 31);
eq('CRS CLB 10 spouse', S.crsFirstLanguage(10, true), 32);
eq('CRS max single', S.crsTotal([10, 10, 10, 10]), 136);
eq('CRS max spouse', S.crsTotal([10, 10, 10, 10], true), 128);
eq('CRS CLB 7 x4', S.crsTotal([7, 7, 7, 7]), 68);
eq('TOEFL ETS example 5.125', S.toeflOverall([5.5, 5, 5, 5]), 5);
eq('TOEFL 4.625 → 4.5', S.toeflOverall([5, 4.5, 4, 5]), 4.5);
eq('TOEFL 4.25 → 4.5', S.toeflOverall([4, 4.5, 4, 4.5]), 4.5);
eq('CEFR for 4', S.toeflCefr(4), 'B2');
eq('CEFR for 5.5', S.toeflCefr(5.5), 'C1');

// Study plans: one row per week, weeks 1..n in order, weakest skill gets at least as many weeks as any other
for (const mode of ['celpip', 'toefl']) for (const weeks of [2, 3, 4, 6, 8, 12, 16]) for (const weak of ['listening', 'reading', 'writing', 'speaking']) {
  const p = makePlan(weeks, 6, weak, mode);
  ok(`${mode} plan ${weeks}w ${weak}: one row per week`, p.length === weeks && p.every((r, i) => r.week === i + 1));
  const count = (s) => p.filter((r) => r.phase === s).length;
  ok(`${mode} plan ${weeks}w ${weak}: weakest skill gets the most weeks`, ['listening', 'reading', 'writing', 'speaking'].every((s) => count(weak) >= count(s)));
}

// Answer checking
ok('text check ignores case and full stop', checkItem({ type: 'text', answer: ['Grade'] }, 'grade.'));
ok('text check respects maxWords', !checkItem({ type: 'text', answer: ['T4'], maxWords: 1 }, 'a T4 slip'));
ok('order check', checkItem({ type: 'order', answer: ['I think it is in room 204'] }, 'I think it is in room 204'));

// Practice sets
const courses = ['celpip', 'toefl', 'confident-english'];
for (const c of courses) {
  const setDir = new URL(`../public/learn-kit/${c}/sets/`, import.meta.url);
  const ids = new Set();
  for (const f of readdirSync(setDir).filter((f) => f.endsWith('.js'))) {
    const set = (await import(new URL(f, setDir))).default;
    ok(`${c}/${f}: has a title and items`, typeof set.title === 'string' && set.items?.length >= 4);
    for (const it of set.items) {
      const tag = `${c}/${f} ${it.id}`;
      ok(`${tag}: unique id`, !ids.has(it.id)); ids.add(it.id);
      ok(`${tag}: has question and solution`, [it.q, it.sol].every((s) => typeof s === 'string' && s.length > 3 && !/undefined|NaN/.test(s)));
      if (it.group) ok(`${tag}: group exists`, !!set.groups?.[it.group]);
      if (it.type === 'mcq') {
        ok(`${tag}: mcq answer is a valid index`, Number.isInteger(it.answer) && it.answer >= 0 && it.answer < it.options.length);
        ok(`${tag}: mcq options distinct`, new Set(it.options.map((o) => String(o).trim())).size === it.options.length && it.options.length >= 2);
      } else if (it.type === 'text') {
        ok(`${tag}: text answers`, Array.isArray(it.answer) && it.answer.length > 0 && it.answer.every((a) => norm(a)));
        if (it.maxWords) ok(`${tag}: first answer fits maxWords`, norm(it.answer[0]).split(' ').length <= it.maxWords);
      } else if (it.type === 'order') {
        const chips = it.options.map(norm).sort().join('|');
        ok(`${tag}: every accepted sentence uses exactly the chips`, it.answer.every((a) => norm(a).split(' ').sort().join('|') === chips));
      } else ok(`${tag}: known type`, false);
    }
    for (const [k, g] of Object.entries(set.groups || {})) {
      ok(`${c}/${f} group ${k}: has a passage or audio`, !!(g.passage || g.audio?.length));
      if (g.audio) ok(`${c}/${f} group ${k}: audio lines have text`, g.audio.every((l) => typeof l.text === 'string' && l.text.length > 2));
      ok(`${c}/${f} group ${k}: used by an item`, set.items.some((it) => it.group === k));
    }
  }
  // Lessons
  const dir = new URL(`../src/courses/${c}/`, import.meta.url);
  const figDir = new URL(`../public/learn-kit/${c}/figs/`, import.meta.url);
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const md = readFileSync(new URL(f, dir), 'utf8');
    for (const m of md.matchAll(/data-fig="([a-z0-9-]+)"/g)) ok(`${c}/${f}: figure ${m[1]} exists`, existsSync(new URL(m[1] + '.js', figDir)));
    for (const m of md.matchAll(/data-set="([a-z0-9-]+)"/g)) ok(`${c}/${f}: set ${m[1]} exists`, existsSync(new URL(m[1] + '.js', setDir)));
    let fm = null; try { fm = yaml.load(md.split('\n---\n')[0].replace(/^---\n/, '')); } catch (e) { console.log(String(e).split('\n')[0]); }
    ok(`${c}/${f}: front matter is valid YAML with a 3-question quiz`, fm?.quiz?.length === 3 && fm.seoTitle?.length <= 60 && fm.summary?.length <= 160 && fm.quiz.every((q) => q.ans < q.choices.length));
    ok(`${c}/${f}: has key points`, md.includes('class="keypoints"'));
    ok(`${c}/${f}: has practice (a drill, timer or writing pad)`, /data-fig="(drill|speak|write)"/.test(md));
    ok(`${c}/${f}: has sources`, /\nsources:\n\s+- /.test(md));
    ok(`${c}/${f}: every image has alt text`, !/<img(?![^>]*alt=)/.test(md));
  }
}
// Confident English: speaking lines, sound pairs, role plays and the level check
{
  const { plain, balanced, list, pairs } = await import('../public/learn-kit/english/marks.js');
  const { startAt } = await import('../public/learn-kit/english/level-core.js');
  eq('level: nothing right', startAt({}), 1);
  eq('level: step 1 fine', startAt({ 1: 5, 2: 4, 3: 6 }), 2);
  eq('level: steps 1 and 2 fine', startAt({ 1: 6, 2: 5, 3: 2 }), 3);
  eq('level: all fine', startAt({ 1: 6, 2: 6, 3: 5 }), 4);
  const kit = new URL('../public/learn-kit/confident-english/', import.meta.url), dir = new URL('../src/courses/confident-english/', import.meta.url);
  const level = (await import(new URL('sets/level.js', kit))).default;
  for (const s of [1, 2, 3]) ok(`level check: at least 6 questions for step ${s}`, level.items.filter((i) => i.step === s).length >= 6);
  ok('level check: a result for every outcome', [1, 2, 3, 4].every((s) => level.result[s]?.title && level.result[s]?.text));
  for (const f of readdirSync(new URL('talks/', kit))) {
    const t = (await import(new URL(`talks/${f}`, kit))).default;
    ok(`talk ${f}: two speakers, one of them you`, new Set(t.lines.map((l) => l.who)).size === 2 && t.lines.some((l) => l.who === t.me));
    ok(`talk ${f}: every line has a name, text and hint`, t.lines.every((l) => l.name && l.text && l.cue && balanced(l.text)));
  }
  const syl = readFileSync(new URL('syllabus.ts', dir), 'utf8');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const md = readFileSync(new URL(f, dir), 'utf8');
    ok(`${f}: listed in the syllabus`, syl.includes(`'${f.replace(/\.md$/, '')}'`));
    ok(`${f}: something to say aloud`, /data-fig="(shadow|roleplay|ladder|speak)"/.test(md));
    for (const m of md.matchAll(/data-lines="([^"]*)"/g)) ok(`${f}: practice lines`, list(m[1]).length >= 3 && list(m[1]).every((l) => balanced(l) && plain(l).length > 1));
    for (const m of md.matchAll(/data-pairs="([^"]*)"/g)) ok(`${f}: sound pairs`, pairs(m[1]).length >= 4 && pairs(m[1]).every((p) => p.length === 2 && p[0] !== p[1]));
    for (const m of md.matchAll(/data-talk="([^"]*)"/g)) ok(`${f}: role play ${m[1]} exists`, existsSync(new URL(`talks/${m[1]}.js`, kit)));
  }
}
// Mock tests: each pattern draws a full paper (sets kept whole) from the CELPIP/TOEFL banks, many times.
{
  const { buildPaper, PATTERNS, topicItems } = await import('../src/lib/qbank/core.mjs');
  const mocks = { celpip: [['celpip-listening', 'general'], ['celpip-reading', 'general']], toefl: [['toefl-reading', 'ibt'], ['toefl-listening', 'ibt']] };
  for (const [bank, pats] of Object.entries(mocks)) {
    const pool = [];
    for (const f of readdirSync(`public/qbank/${bank}`)) if (f !== 'index.js') pool.push(...topicItems((await import(`../public/qbank/${bank}/${f}`)).default, f.replace(/\.js$/, '')));
    for (const [pat, ex] of pats) {
      const p = PATTERNS[pat];
      let short = 0, split = 0;
      for (let k = 0; k < 40; k++) {
        const paper = buildPaper(p, pool.filter((i) => !i.exams || i.exams.includes(ex)), []);
        for (const s of paper.sections) {
          short += s.short;
          const seen = {};
          for (const it of s.items) if (it.group) seen[`${it.topic}/${it.group}`] = (seen[`${it.topic}/${it.group}`] ?? 0) + 1;
          for (const [g, n] of Object.entries(seen)) if (n !== pool.filter((i) => `${i.topic}/${i.group}` === g && i.type === s.type && (!i.exams || i.exams.includes(ex)) && Object.entries(p.sections.find((x) => x.name === s.name).only).every(([a, b]) => i.facets?.[a] === b)).length) split++;
        }
      }
      ok(`mock ${pat}: 40 papers drawn with no missing questions`, short === 0, `short ${short}`);
      ok(`mock ${pat}: recordings and passages never split`, split === 0, `split ${split}`);
    }
  }
}
console.log(`english courses: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
