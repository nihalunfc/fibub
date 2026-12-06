---
title: "How many times tables facts are there to learn? Fewer than you think"
seoTitle: "How many times tables facts are there to learn?"
summary: "The 12 by 12 grid has 144 questions but only 78 different facts, and 36 once the easy tables are known. How to learn them with patterns and short rounds."
tools: [times-tables-practice, flashcards, long-division-calculator, fraction-calculator]
updated: 2026-12-06
sources:
  - "Multiplication facts are plain arithmetic. No outside rules or rates."
---

Times tables look like a mountain: twelve tables of twelve facts each. In fact the mountain is much smaller, and the right order makes it smaller still. This article explains how many facts there really are, which ones cause most trouble and how short daily practice turns them into instant recall. It is for parents, teachers and learners of any age. Once the tables are secure, they power everything else: written division in the [[long-division-calculator]], simplifying in the [[fraction-calculator]], and any other subject you want to drill with [[flashcards]].

## What it is

**A times table fact** is one multiplication, such as 7 × 8 = 56. The 1 to 12 tables make a 12 × 12 grid of **144** questions.

**Half of them are repeats.** Multiplication works in either order: 7 × 8 and 8 × 7 are both 56. This is called the **commutative** property. Counting each pair once leaves **78** different facts (the 12 square facts like 7 × 7, plus 66 pairs).

**Some tables come almost free.** The 1 table is the number itself. The 10 table adds a zero. The 2 table is doubling. The 5 table ends in 0 or 5 and is half of the 10 table. Once those are known, only **36** different facts are left, and some of those have patterns of their own:

- **9 table:** the digits add up to 9 (36, 45, 54), and 9 × n = 10 × n − n.
- **4 table:** double, then double again.
- **11 table** up to 9: the digit repeated (11, 22, ... 99).
- **Square facts** (6 × 6, 7 × 7, 8 × 8) are worth learning as a set, because nearby facts can be worked out from them: 7 × 8 = 7 × 7 + 7.

**Recall versus working out.** Working a fact out is fine at first. The goal is to know it in a second or two, so that longer sums are not slowed down. That is why practice switches from "in order" (to see the pattern) to "mixed" (so the answer cannot come from counting on) and finally "timed".

## How to use it

1. Open the [[times-tables-practice|times tables quiz]] and tap the numbers of the tables to practise. Start with one or two.
2. Choose **Up to** 12, or 20 for a stretch.
3. Pick **In order** for a new table, **Mixed** for 20 random facts, or **Timed** for 60 seconds.
4. Press **Start**, type each answer and press Enter. Wrong answers show the right one.
5. At the end, read the score and the **Tricky facts**, then press **Practise tricky facts** to drill only those.
6. Press **Print chart** for a paper grid of the tables you picked.

## A worked example

A learner ticks the **6** and **8** tables and chooses **In order**. That is 2 × 12 = **24 questions**, from 6 × 1 to 8 × 12.

- She answers 6 × 7 as 48 (it is **42**) and 8 × 7 as 54 (it is **56**). Everything else is right.
- Score: 22 out of 24. 22 ÷ 24 = 0.9167, shown as **92%**.
- Tricky facts: **6 × 7 = 42** and **8 × 7 = 56**, each missed once.
- Practise tricky facts gives just those two questions, so the practice goes where it is needed.

Both misses involve 7, which is common: the 7 table has the fewest shortcuts. A useful link: 56 = 7 × 8 reads "5, 6, 7, 8" in order.

## Checked with the tools

The score and tricky-fact list came from the tool's own functions (`build`, `record`, `percent` and `tricky` in `src/lib/everyday/times-tables-practice.ts`) run in Node with the answers above. The chart counts facts with the same `allFacts()` the quiz uses.

<!-- fig:facts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Tables 1 to 12 have 144 questions, 78 once repeats are removed, and 36 once the easy 1, 2, 5 and 10 tables are known." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many facts are really in the times tables</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many facts are really in the times tables</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">400</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="410.4" x2="410.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="410.4" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Tables 1 to n, each up to × n</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Facts to learn</text><line x1="329.1" x2="329.1" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="333.1" y="62" text-anchor="start" style="fill:var(--muted)">12 × 12</text><path d="M58 250L85.1 247.5L112.2 243.9L139.3 239.4L166.4 233.8L193.6 227.3L220.7 219.7L247.8 211.1L274.9 201.5L302 190.9L329.1 179.3L356.2 166.7L383.3 153L410.4 138.4L437.6 122.7L464.7 106.1L491.8 88.4L518.9 69.7L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250.5L85.1 249L112.2 247L139.3 244.4L166.4 241.4L193.6 237.9L220.7 233.8L247.8 229.3L274.9 224.2L302 218.7L329.1 212.6L356.2 206L383.3 199L410.4 191.4L437.6 183.3L464.7 174.7L491.8 165.6L518.9 156.1L546 146" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L85.1 251.5L112.2 250.5L139.3 250.5L166.4 249L193.6 247L220.7 244.4L247.8 241.4L274.9 241.4L302 237.9L329.1 233.8L356.2 229.3L383.3 224.2L410.4 218.7L437.6 212.6L464.7 206L491.8 199L518.9 191.4L546 183.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Every question</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Without repeats</text><line x1="318.8" x2="330.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 4"/><text x="334.8" y="40" style="fill:var(--muted)">Also without 1, 2, 5, 10</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Counted with the tool's own allFacts(): the 1 to 12 tables hold 144 questions, but only 78 different facts because 6 × 7 and 7 × 6 are the same, and 36 once the 1, 2, 5 and 10 tables are known. Up to 20 × 20 the same counts are 400, 210 and 136.</figcaption></figure>
<!-- /fig:facts -->

While checking, one bug turned up and was fixed: pressing **Practise tricky facts** after a timed round started the drill in timed mode, and the page stopped with an error after the last tricky fact. The drill now always runs in order with no clock, and the tool's tests check it.

## Where it is used

- **School maths:** fractions, division, area and percentages all lean on quick multiplication.
- **Everyday sums:** prices for several items, recipe scaling and time (7 days a week, 12 months a year).
- **Mental arithmetic tests:** some school systems check times tables recall at a set age.
- **Adults brushing up:** before an aptitude test or a job that needs quick sums.

## Common mistakes

- **Practising only in order.** Reciting "7, 14, 21..." can hide the fact that 7 × 8 needs counting up. Mix the order once a table is familiar.
- **Long sessions.** Ten minutes a day beats an hour on Sunday. Short, frequent rounds stick better.
- **Drilling the facts already known.** Spend the time on the tricky list, not on the 10 table.
- **Racing too early.** Timed rounds help once answers are accurate. Under time pressure too soon, guesses become habits.

## Questions people ask

**Which order should the tables be learned in?** A common order is 10, 2, 5, then 3, 4, 9, 11, and finally 6, 7, 8 and 12. Each step leans on the ones before.

**Why learn up to 12 and not just 10?** Twelve turns up in dozens, inches, months and hours. Some schools stop at 10; the tool lets you choose 12 or 20.

**How do I know a fact is really learned?** When it comes back right, in a couple of seconds, in a mixed round a few days later.
