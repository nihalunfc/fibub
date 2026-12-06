---
title: "How to write good quiz questions: choices, true or false, and short answers"
seoTitle: "How to write good quiz questions that test real understanding"
summary: "What makes a fair multiple choice question, why true or false is easy to guess, how short answers are marked, and how shuffling stops answer patterns."
tools: [quiz-maker, flashcards, rubric-maker, group-maker]
updated: 2026-12-06
sources:
  - "Standard arithmetic for scores and chance of guessing; no outside rules or rates. Question-writing advice is fibub's own summary of common classroom practice."
---

A quiz is only as good as its questions. A well-made one shows what a learner really knows; a poorly made one rewards guessing, careful reading of the choices or spotting patterns. This guide explains how each kind of question works, how a score is worked out, and the small habits that make a quiz fair. It is for teachers, tutors, trainers and parents. Before the quiz, learners can practise the facts with [[flashcards]]; for longer written answers, mark against a [[rubric-maker|rubric]]; and to run the quiz as a team game, split the class with the [[group-maker]].

## What it is

**Multiple choice** gives one right answer (the **key**) and several wrong ones (the **distractors**). Good distractors are mistakes a learner might really make: a common misconception, a sum done the wrong way round, a nearby date. Silly distractors are as good as no distractors, because nobody picks them.

**True or false** is quick to write and to answer, but a guess is right half the time. It works best for clear-cut facts and for checking common misconceptions ("Heavier objects fall faster: true or false?").

**Short answer** asks the learner to type the answer. There is nothing to recognise, so it tests recall, but marking must allow for small differences in how people type. The quiz maker ignores capital letters, accents, extra spaces and most punctuation, so "mount everest." matches "Mount Everest". It does not guess at meaning: "fifty six" does not match "56", and "Pacific" does not match "Pacific Ocean" unless you list both.

The **score** is right answers ÷ questions, shown as a percentage rounded to a whole number.

**Guessing** sets a floor under every score. With four choices a blind guess is right 1 time in 4, with true or false 1 time in 2, and with short answers almost never. That is why a quiz of only true or false questions tells you little.

**Shuffling** changes the order each time. People writing questions tend to put the right answer in the same place, often B or C, and quick learners notice. Shuffling the choices moves the key around while keeping it marked as right.

## How to use it

1. Type a title, then add questions and pick each one's type first.
2. For multiple choice, fill in at least two choices and mark the right one.
3. For true or false, mark which is right. For short answer, list every answer you will accept, one per line.
4. Tick **Shuffle questions** and **Shuffle choices** for a fresh order every time.
5. Press **Play** to try it yourself, or **Question sheet** for a printable page with an answer key at the end.
6. Press **Save quiz** to keep it as a file, and **Load quiz** to open it later.

## A worked example

A 10-question science check for a class: 6 multiple choice questions with 4 choices each, 2 true or false, and 2 short answer.

- A learner gets 7 right. The end screen shows **Score: 7 out of 10 (70%)** and lists the 3 they missed with the right answers.
- A learner who guessed everything would expect 6 × 1/4 + 2 × 1/2 + 2 × 0 = **2.5 right**, or 25%. So any score near 25% says "probably guessing", not "knows a quarter of it".
- One short answer asks for the highest mountain above sea level, accepting "Mount Everest" and "Everest". A learner who types "mount everest." is marked right; one who types "Everest" is right because you listed it.

## Checked with the tools

The marking and shuffling above come from the tool's own logic (`isRight`, `norm` and `shuffleOpts` in `src/lib/quiz-maker.ts`), run in Node by the script `scripts/blog-figures/quiz-maker-guide.mjs`. It confirmed the short-answer matches described above, including the ones that do not match ("fifty six" against "fifty-six", and "3.50" against "3.5"). It then wrote one question with the right answer in place B, shuffled its choices 4,000 times with a fixed random seed, and counted where the right answer landed.

<!-- fig:shuffle -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Written with the answer always B, the shuffled quiz put it in A, B, C and D 25.4, 25.9, 25.3, 23.4 per cent of the time." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where the right answer lands after 4,000 shuffles</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the right answer lands after 4,000 shuffles</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="119" x2="119" y1="232" y2="236" style="stroke:var(--muted)"/><text x="119" y="249" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="241" x2="241" y1="232" y2="236" style="stroke:var(--muted)"/><text x="241" y="249" text-anchor="middle" style="fill:var(--muted)">B</text><line x1="363" x2="363" y1="232" y2="236" style="stroke:var(--muted)"/><text x="363" y="249" text-anchor="middle" style="fill:var(--muted)">C</text><line x1="485" x2="485" y1="232" y2="236" style="stroke:var(--muted)"/><text x="485" y="249" text-anchor="middle" style="fill:var(--muted)">D</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Position of the right answer</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of shuffles (%)</text><line x1="58" x2="546" y1="186.5" y2="186.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="181.5" text-anchor="end" style="fill:var(--muted)">25 %</text><circle cx="119" cy="232" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="50" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="232" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="232" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="185.8" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="184.9" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="363" cy="186" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="189.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Written order</text><circle cx="182.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="193.6" y="40" style="fill:var(--muted)">After Shuffle choices</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One four-choice question written with the right answer in B, shuffled 4,000 times with the tool's own shuffleOpts() and a fixed random seed. Each place gets about a quarter, and the right answer is never lost.</figcaption></figure>
<!-- /fig:shuffle -->

The right answer landed in A, B, C and D 25.4%, 25.9%, 25.3% and 23.4% of the time, close to a quarter each, and it was never lost or mislabelled.

## Where it is used

- **Classrooms.** A five-minute check at the start of a lesson shows what needs going over again.
- **Workplace training.** A short quiz after a safety briefing confirms the key points landed.
- **Home learning.** Parents can make a practice quiz from a child's revision list.
- **Clubs and events.** Pub-style quizzes for fundraising nights, printed on the question sheet.

## Common mistakes

- **Making the right answer the longest one.** Learners spot it. Keep choices about the same length.
- **Using "all of the above".** One true choice gives the game away. Write separate questions instead.
- **Negative wording.** "Which is NOT..." trips people on reading rather than knowledge. If you use it, put NOT in capitals.
- **Accepting only one spelling or form.** List the forms you would accept: "56" and "fifty-six", "UK" and "United Kingdom".
- **Too many true or false questions.** Half the answers can come from guessing. Mix in choices and short answers.

## Questions people ask

**How many choices should a multiple choice question have?** Three or four is usual. A fourth choice only helps if it is a believable mistake.

**Should a quiz count for marks?** Short, low-stakes quizzes are best used for practice and feedback, where a wrong answer teaches something.

**Is a 70% score a pass?** That depends on the course. Set the pass mark before the quiz, and allow for the guessing floor when you choose it.
