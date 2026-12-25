// Confident English (nihal, 2026-12-25): spoken English, grammar, writing and literature for children, teenagers and
// young adults in Kerala. Plan: /mnt/project-files/english-course/plan.md. All text, stories, talks and questions are
// original or out of copyright; nothing is copied from SCERT, NCERT or any publisher's books. English only (nihal does
// not want hand-made Malayalam translations): differences between the two languages are explained in simple English.
//
// How it works: the lesson kit (`kit: true`) plus the English figures in public/learn-kit/english/: shadow (hear, say,
// record, compare), ears (which word did you hear?), roleplay (scripts in public/learn-kit/confident-english/talks/),
// ladder (same talk in 60, 45, 30 seconds), level (where to start) and drill (sets in .../sets/). The voice is the
// device's own; recordings stay in the tab. Speech recognition is left out on purpose: in most browsers it sends the
// voice to a company's server. Checks: tests/english.mjs.
import type { CourseSyllabus } from '../types';

export const CONFIDENT_ENGLISH: CourseSyllabus = {
  id: 'confident-english',
  name: 'Confident English',
  title: 'Confident English: free spoken English and grammar for Kerala students',
  text: 'Speak English without fear, with grammar that comes out right. Made for students who think in Malayalam: hear a line, say it, record yourself and compare, talk in role plays, and fix the mistakes Malayalam speakers make most.',
  audience: 'For students of about 10 and up, teenagers and young adults in Kerala, in Malayalam or English medium. You only need to be able to read simple English.',
  updated: '2026-12-25',
  kit: true,
  footnote: 'All talks, lines and questions here are original. fibub is an independent free site, not part of SCERT Kerala or any school board. The voice is your own device\'s; recordings stay in this tab and are never sent anywhere.',
  parts: [
    { name: 'Part A: Speak from day one', modules: [
      { n: 1, name: 'Start speaking', lessons: [
        ['1.1', 'speak-without-fear', 'How to speak English without fear, in 15 minutes a day'],
        ['1.2', 'level-check', 'Find your level: a 10-minute check'],
        ['1.3', 'introduce-yourself', 'Introduce yourself in English'],
        ['1.4', 'english-word-order', 'Word order: the verb goes in the middle'],
        ['1.5', 'asking-questions', 'Asking questions the right way'],
        ['1.6', 'polite-english', 'Polite English: requests, thanks and sorry'],
      ] },
      { n: 2, name: 'Clear sounds', lessons: [
        ['2.1', 'z-and-s-sounds', 'Zoo or Sue: the z sound'],
        ['2.2', 's-and-ed-endings', 'Word endings: dogs, roses, looked, wanted'],
        ['2.3', 'english-vowels', 'Cat, cut, cot: vowels that change the word'],
        ['2.4', 'silent-and-double-letters', 'Silent letters and double letters'],
        ['2.5', 'th-f-v-w-sounds', 'Think, fan, van, wet: sounds made with teeth and lips'],
        ['2.6', 'word-stress', 'Word stress: which part is strong'],
        ['2.7', 'sentence-rhythm', 'Rhythm: strong words and small words'],
      ] },
    ] },
    { name: 'Part B: Grammar that comes out right', modules: [
      { n: 3, name: 'Tenses for talking', lessons: [
        ['3.1', 'am-is-are-have', 'Am, is, are and have'],
        ['3.2', 'present-simple-continuous', 'I go or I am going'],
        ['3.3', 'past-tense', 'Talking about yesterday: the past'],
        ['3.4', 'present-perfect-since-for', 'I have lived here for five years: since and for'],
        ['3.5', 'talking-about-future', 'Will, going to and tomorrow'],
        ['3.6', 'did-you-went', 'Did you go, not did you went'],
      ] },
      { n: 4, name: 'Small words, big difference', lessons: [
        ['4.1', 'a-an-the', 'A, an, the or nothing'],
        ['4.2', 'prepositions-place-time', 'In, on, at and to'],
        ['4.3', 'one-of-my-friends', 'One of my friends is: matching the verb'],
        ['4.4', 'question-tags', 'Isn\'t it? Question tags'],
        ['4.5', 'can-could-should-must', 'Can, could, should and must'],
        ['4.6', 'joining-sentences', 'Joining sentences: because, although, so, who, which'],
        ['4.7', 'if-sentences', 'If sentences'],
        ['4.8', 'passive-reported-speech', 'Passive voice and reported speech for school and life'],
      ] },
      { n: 5, name: 'Thinking in Malayalam, speaking in English', lessons: [
        ['5.1', 'word-for-word-traps', 'Word-for-word traps and what to say instead'],
        ['5.2', 'indian-english', 'Indian English: what is fine and what confuses people'],
        ['5.3', 'only-itself-simply', 'Only, itself, simply, also: words we overuse'],
        ['5.4', 'think-in-english', 'How to stop translating in your head'],
      ] },
    ] },
    { name: 'Part C: Real conversations', modules: [
      { n: 6, name: 'Everyday talk', lessons: [
        ['6.1', 'talking-with-friends', 'Small talk with friends and classmates'],
        ['6.2', 'english-in-class', 'English in class: asking, answering, not understanding'],
        ['6.3', 'shop-bus-hospital', 'At the shop, on the bus, at the hospital'],
        ['6.4', 'phone-calls', 'Phone calls and voice messages'],
        ['6.5', 'telling-a-story', 'Tell what happened: a story in five sentences'],
        ['6.6', 'giving-opinions', 'Giving an opinion and disagreeing politely'],
      ] },
      { n: 7, name: 'Speaking in front of people', lessons: [
        ['7.1', 'first-speech', 'Your first speech: assembly, welcome and thanks'],
        ['7.2', 'debate-group-discussion', 'Debates and group discussions'],
        ['7.3', 'presenting-a-project', 'Presenting a project'],
        ['7.4', 'interview-english', 'College and job interviews'],
      ] },
    ] },
    { name: 'Part D: Reading, writing and literature', modules: [
      { n: 8, name: 'Writing well', lessons: [
        ['8.1', 'write-a-paragraph', 'A clear paragraph'],
        ['8.2', 'letters-and-emails', 'Letters, leave notes and emails'],
        ['8.3', 'diary-notice-report', 'Diary entry, notice and news report'],
        ['8.4', 'essay-and-speech-writing', 'Essays and written speeches'],
        ['8.5', 'write-a-story', 'Write a story people want to finish'],
      ] },
      { n: 9, name: 'Enjoying literature', lessons: [
        ['9.1', 'start-reading-for-pleasure', 'Start reading for pleasure: what to read first'],
        ['9.2', 'how-stories-work', 'How stories work: plot, character, theme'],
        ['9.3', 'how-to-read-a-poem', 'How to read a poem, aloud'],
        ['9.4', 'figures-of-speech', 'Simile, metaphor and other figures of speech'],
        ['9.5', 'answering-literature-questions', 'Answering questions on a passage or poem'],
        ['9.6', 'write-an-appreciation', 'Writing an appreciation of a poem'],
      ] },
    ] },
    { name: 'Part E: Keep going', modules: [
      { n: 10, name: 'The 30-day challenge', lessons: [
        ['10.1', 'thirty-day-challenge', 'Thirty days of speaking'],
        ['10.2', 'three-minute-talk', 'Your three-minute talk'],
        ['10.3', 'what-next', 'What next: IELTS, college and work'],
      ] },
    ] },
  ],
};
