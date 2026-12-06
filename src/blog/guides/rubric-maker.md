---
title: "How a marking rubric turns levels into a percentage, and why the points you pick matter"
seoTitle: "How a marking rubric turns levels into a percentage"
summary: "What criteria and levels are, how a rubric score becomes a percentage, why 4-3-2-1 points never give less than 25%, and how to write clear levels."
tools: [rubric-maker, rubric-grade-calculator, weighted-grade-calculator, essay-outline-maker]
updated: 2026-12-06
sources:
  - "Standard arithmetic, no outside rates: total = sum of the chosen levels' points; maximum = number of criteria x the highest level's points; percentage = total / maximum x 100."
---

A rubric is a promise made before the work is handed in: this is what each level of quality looks like, and this is what it is worth. Done well, it makes marking faster and fairer and tells students exactly how to improve. This article explains how a rubric is built, how the score becomes a percentage, and one choice that quietly changes every grade: the points you give the lowest level. It is for teachers, trainers, team leads who review work and students who want to read a rubric well. To weight some criteria more than others and set grade bands for a class, use the [[rubric-grade-calculator]]; to fold the result into a course mark, the [[weighted-grade-calculator]]; and to plan the essay that will be marked, the [[essay-outline-maker]].

## What it is

A rubric is a grid.

- Each **row** is a **criterion**: one thing being judged, such as content, organisation, use of evidence or writing.
- Each **column** is a **level** of quality, such as Excellent, Good, Fair and Needs work, and carries **points**.
- Each **cell** describes, in plain words, what work at that level looks like for that criterion.

To mark, you choose one cell in each row. Then:

total = sum of the points of the chosen levels

maximum = number of criteria × points of the top level

percentage = total ÷ maximum × 100

Because every row uses the same level points, each criterion counts equally. If one criterion should count double, a weighted rubric is needed instead.

**The lowest level's points matter.** With levels worth 4, 3, 2 and 1, a student who reaches only "Needs work" in every row still scores a quarter of the maximum: 25 %. With levels worth 3, 2, 1 and 0, the same student scores 0 %, and every level in between moves too. Neither is wrong. A 1-point floor rewards handing something in; a 0 floor keeps the percentage closer to a strict reading of the descriptions. Pick on purpose, and tell students which you use.

**Good descriptions** say what is present at each level, not just "good" or "poor". "Uses at least two sources and explains how each supports the claim" is something a student can check; "good use of sources" is not.

## How to use it

1. Stay on **Build the rubric**. Type a **Rubric title**, rename the criteria and levels, set each level's points and write what each cell looks like.
2. Press **Add criterion** or **Add level** to grow the grid, or × to remove a row or column.
3. Switch to **Score a student** and type the **Student name** if you like.
4. Tap one cell in each row. Tap it again to clear it. The total, the maximum and the percentage update as you go.
5. Press **Print** for a copy to hand back, **Download CSV** for a spreadsheet, or **Copy result** for a one-line score. The download buttons also give PDF and Word copies.

## A worked example

A science report rubric with four criteria (Content, Organisation, Use of evidence, Writing) and four levels worth 4, 3, 2 and 1.

- Maximum: 4 criteria × 4 points = **16**.
- A student is Excellent for content (4), Good for organisation (3), Good for evidence (3) and Fair for writing (2).
- Total: 4 + 3 + 3 + 2 = **12 out of 16 = 75 %**.

The same choices on a 3-2-1-0 scale give 3 + 2 + 2 + 1 = **8 out of 12 = 66.7 %**. Same work, same descriptions, an 8-point difference in the percentage.

Halfway through marking, with only the first two rows chosen, the page shows 7 out of 16 (43.8 %), because the maximum always counts every row. Finish all rows before reading the percentage.

## Checked with the tools

The scoring lives inside `src/tools/rubric-maker/Tool.astro`, so the chart script copies its `calc()` and `max()` functions line for line and names that file. Run in Node, they gave 12 of 16 = 75 % and 8 of 12 = 66.7 % for the example. The chart shows what a student scores if they reach the same level in every row of a four-criterion rubric, on both scales. The two lines meet only at the top.

<!-- fig:floor -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="On a 4-3-2-1 scale the levels give 25, 50, 75 and 100 %; on a 3-2-1-0 scale 0, 33.3, 66.7 and 100 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Score when every row gets the same level (4 criteria)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Score when every row gets the same level (4 criteria)</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="146" y2="146" style="stroke:var(--line)"/><text x="52" y="150" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="98" y2="98" style="stroke:var(--line)"/><text x="52" y="102" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="98.7" x2="98.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="98.7" y="259" text-anchor="middle" style="fill:var(--muted)">Needs work</text><line x1="234.2" x2="234.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="234.2" y="259" text-anchor="middle" style="fill:var(--muted)">Fair</text><line x1="369.8" x2="369.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="369.8" y="259" text-anchor="middle" style="fill:var(--muted)">Good</text><line x1="505.3" x2="505.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="505.3" y="259" text-anchor="middle" style="fill:var(--muted)">Excellent</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Level reached in every row</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Percentage</text><path d="M98.7 194L234.2 146L369.8 98L505.3 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 242L234.2 178.1L369.8 113.9L505.3 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Points 4-3-2-1</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">Points 3-2-1-0</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>calc() copied from the tool, for a four-criterion rubric where the student reaches the same level in every row, on two common point scales.</figcaption></figure>
<!-- /fig:floor -->

## Where it is used

- **Schools and colleges.** Essays, lab reports, projects and presentations.
- **Peer and self-assessment.** Students score their own or a classmate's draft before handing it in.
- **Workplace reviews.** Code reviews, sales calls and customer service checks often use a rubric of skills and levels.
- **Competitions and grants.** Judges score entries against shared criteria so different judges agree.

## Common mistakes

- **Vague levels.** "Excellent" and "Good" mean little without a description. Write what is different between them.
- **Too many criteria.** Eight or ten rows slow marking and blur the main goals. Four to six is often enough.
- **Two ideas in one row.** "Spelling and argument" cannot be scored with one tap. Split it.
- **Reading the percentage too early.** Unscored rows still count in the maximum.

## Questions people ask

**How many levels should a rubric have?** Three to five is common. An even number, such as four, stops markers from always choosing the middle.

**Should I share the rubric before the work is done?** Yes. Students do better when they can check their work against the descriptions before handing it in.

**Can I give half points?** Yes. Type a value such as 2.5 as a level's points.
