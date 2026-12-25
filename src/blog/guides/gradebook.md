---
title: "How weighted grades and dropped scores work, step by step"
seoTitle: "How weighted grades and drop-lowest work in a gradebook"
summary: "How a weighted average is built from categories, what dropping the lowest score does, why blank work is not a zero, and how letter cut-offs turn a percent into a grade."
tools: [gradebook, weighted-grade-calculator, grade-scale, final-grade-calculator]
updated: 2026-12-06
sources:
  - "Weighted average and drop-lowest are standard teaching practice; the letter cut-offs (90, 80, 70, 60) are a common default you can change. Check your school or district policy for its own scale and rounding. Standard arithmetic, no outside rates."
---

A class gradebook looks like a table of scores, but the grade at the end comes from a few simple rules: group the work into categories, weight each category, maybe drop the lowest score, and turn the result into a letter. This article explains each rule and shows how a single mark can move a grade. To work out a single student's grade from known weights, use the [[weighted-grade-calculator]]; to turn a percent into a letter on different scales, try the [[grade-scale]]; and to find what a student needs on the final, see the [[final-grade-calculator]].

## What it is

**Categories and weights.** Work is grouped, for example Homework 20, Quizzes 30 and Exams 50. Inside a category, the percent is total points earned divided by total points possible, so a 100-point exam counts for more than a 10-point quiz in the same category. The overall grade is the weighted mean:

overall = sum(category percent x weight) / sum(weights).

The weights do not have to add up to 100. Dividing by their sum keeps the answer a percent either way.

**Drop lowest.** A category can ignore its lowest score or scores. The tool ranks scores by percent, not by points, drops that many, and always keeps at least one.

**Blank is not zero.** A category with nothing marked yet is left out and the other weights are scaled up, so an unmarked exam does not drag a student to zero.

**Letter scale.** One line per grade: the lowest percent that earns it, then the letter. The default is 90 A, 80 B, 70 C, 60 D, 0 F. The scale needs a line starting at 0 so every score gets a letter.

## How to use it

1. Set the categories, their weights and how many lowest scores each drops.
2. Add each assignment, choose its category and its maximum points.
3. Add students, one name per line, and type their scores. Leave a box empty for work not marked.
4. Edit the letter grades if your school uses other cut-offs.
5. Read each student's category percents, overall percent and letter, then download a CSV, copy the results or print. Import CSV brings a spreadsheet in.

## A worked example

Maya has homework marks 9, 7 and 3 out of 10, a quiz of 16 out of 20 and an exam of 82 out of 100. Weights are 20, 30 and 50, and homework drops its lowest score.

- Homework: drop the 3, leaving (9 + 7) / 20 = **80%**.
- Quiz: 16 / 20 = **80%**. Exam: **82%**.
- Overall: 0.2 x 80 + 0.3 x 80 + 0.5 x 82 = 16 + 24 + 41 = **81%**, a B.

Without the drop, homework is 19 / 30 = 63.3% and the overall is 12.7 + 24 + 41 = **77.7%**, a C. One bad homework is the difference between a B and a C.

Omar has homework 8, 9 and 7, a quiz of 12 out of 20 and an exam not yet marked. Homework with the lowest dropped is (9 + 8) / 20 = 85% and the quiz is 60%. The exam is left out, so the overall is (85 x 20 + 60 x 30) / 50 = **70%**, a C. If the blank had counted as zero, the overall would have been 35%, an F.

## Checked with the tools

Both students were run through the gradebook's own code (`src/lib/gradebook.ts`) in Node: `grade()` returned 81 and 77.67 for Maya with and without the drop, and 70 for Omar; with the exam entered as zero it returned 35. `parseScale()` read the default scale and `letterFor()` gave B, C and C.

<!-- fig:drop -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With the other marks fixed, a 3 out of 10 homework gives 77.67 % if it counts and 81 % if the lowest homework is dropped." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Overall % as one homework score changes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Overall % as one homework score changes</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">85</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="106.8" x2="106.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="106.8" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="204.4" x2="204.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="204.4" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="399.6" x2="399.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="399.6" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="497.2" x2="497.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="497.2" y="279" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Score on the third homework (out of 10)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Overall grade (%)</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="151" text-anchor="end" style="fill:var(--muted)">B starts at 80</text><path d="M58 145.4L106.8 145.4L155.6 145.4L204.4 145.4L253.2 145.4L302 145.4L350.8 145.4L399.6 145.4L448.4 134.8L497.2 124.2L546 113.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 201.9L106.8 194.9L155.6 187.8L204.4 180.7L253.2 173.7L302 166.6L350.8 159.5L399.6 152.5L448.4 145.4L497.2 138.3L546 131.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Lowest homework dropped</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="265.6" y="40" style="fill:var(--muted)">Every homework counts</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One student's overall percent (homework 9, 7 and a changing third mark; quiz 16 of 20; exam 82 of 100; weights 20, 30, 50) from grade(), with and without "drop lowest 1" on Homework. While the third mark is the lowest (7 or less) dropping it holds the grade flat at 81 %; above 7 the 7 is dropped instead and the third mark starts to count.</figcaption></figure>
<!-- /fig:drop -->

The chart moves Maya's third homework from 0 to 10. With the drop on, the grade stays flat while that mark is the lowest, because it is thrown away. It only starts to rise once the mark beats her 7.

## Where it is used

- **Teachers and tutors** keeping a class record without a school system.
- **Students** testing "what if" scores before an exam.
- **Training courses** that weight assignments and a final project.
- **Parents** checking how a report grade was made.

## Common mistakes

- **Weights that do not match the syllabus.** Check the weights total shown on the page before you trust the grades.
- **Entering a missing score as 0.** Leave it empty unless the school really counts it as zero.
- **Forgetting that drop-lowest goes by percent.** A low score on a short quiz can be the one that drops, not the lowest points.
- **Assuming rounding.** 89.6% is a B on the default scale; it is not rounded up to 90. Ask your school whether it rounds.
- **A category with a weight of 0.** Imported categories that are new start at 0, so set a weight to count them.

## Questions people ask

**Can weights add to more than 100?** Yes. The page divides by the total, so the result is still a percent. It is easier to read when they add to 100.

**Is my class list uploaded?** No. Scores stay in the browser, and are kept on the device only if you tick the box to keep the gradebook.

**Which scale should I use?** Use the one your school or district publishes. The default is only a common choice.
