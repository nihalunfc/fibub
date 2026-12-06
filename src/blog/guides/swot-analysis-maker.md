---
title: "What a SWOT analysis is, and how to turn one into decisions"
seoTitle: "What is a SWOT analysis, and how to turn it into decisions"
summary: "Strengths, weaknesses, opportunities and threats explained: inside versus outside, what makes a good point, and how to turn the grid into actions."
tools: [swot-analysis-maker, break-even, planner, raci-matrix-maker]
updated: 2026-12-06
sources:
  - "SWOT (Strengths, Weaknesses, Opportunities, Threats) is a standard planning frame used in business teaching; strengths and weaknesses are inside the organisation, opportunities and threats outside it."
  - "Lean Canvas is by Ash Maurya (leanstack.com), adapted from Alexander Osterwalder's Business Model Canvas. The nine boxes are Problem, Solution, Unique value proposition, Unfair advantage, Customer segments, Key metrics, Channels, Cost structure and Revenue streams. The prompts under each box here are fibub's own short wording. Checked 2026-12-05."
  - "Pairing the boxes into strategies (strengths with opportunities, and so on) is the widely taught TOWS matrix, described by Heinz Weihrich (1982, Long Range Planning; citation given from memory and not re-checked on 2026-12-06)."
---

A SWOT analysis is one of the first planning tools taught in business courses, and one of the most often filled in and then forgotten. The grid is easy; the hard part is writing points that mean something and doing something with them. This article explains what each box is for, the one rule that keeps them apart, how to tell a strong point from filler, and how to turn the finished grid into decisions. It is for students, small business owners, team leads and anyone weighing a career move. Once you know what you want to do, test the money with the [[break-even]] calculator, put dates on the actions in the [[planner]], and decide who does what with the [[raci-matrix-maker]].

## What it is

**SWOT** stands for **Strengths, Weaknesses, Opportunities and Threats**, laid out as a 2 by 2 grid. The rule that separates the rows is simple:

- **Strengths and weaknesses are inside**: things you control, such as skills, money, equipment, reputation, location, time.
- **Opportunities and threats are outside**: things that happen to you, such as customers' habits, competitors, prices, laws, the seasons.

The columns split helpful from harmful. So a strength is something inside that helps, and a threat is something outside that could hurt.

A good point is **specific, true and about you**. "Friendly" is a weak strength, because every competitor says it. "Good reviews from 6 families" is strong, because it is evidence. "The economy" is not a threat until you say how it touches you: "families cut tutoring first when money is tight".

**From grid to decisions.** A SWOT on its own describes a position. To act on it, pair the boxes, an approach known as the TOWS matrix:

- **Strengths + Opportunities**: use what you are good at to grab a chance.
- **Weaknesses + Opportunities**: fix a weakness so you can take a chance.
- **Strengths + Threats**: use a strength to defend against a risk.
- **Weaknesses + Threats**: the danger zone; reduce or avoid it.

**SWOT or Lean Canvas?** A SWOT looks at where an existing business, project or person stands. A **Lean Canvas**, by Ash Maurya, sketches how a new business would work on one page, in nine boxes from Problem to Revenue streams. Use SWOT to choose a direction; use Lean Canvas to design a new idea.

## How to use it

1. Open the [[swot-analysis-maker|SWOT and Lean Canvas template]] and choose SWOT or Lean Canvas.
2. Give it a title, such as the business or decision you are weighing.
3. Click each box and type one point per line; dashes at the start are ignored.
4. Read the summary line, which counts the points and names any empty boxes.
5. Print it, or save it as an image, PDF or Word file. Tick "Keep this draft on this device" only if you want it back next time.

## A worked example

A maths graduate runs a small tutoring service in the evenings and is weighing whether to grow it.

**First draft**, everything that came to mind: 7 strengths (including "Patient", "Friendly", "Own laptop"), 3 weaknesses (including "Hard work"), 5 opportunities (including "Social media" and "The economy") and 2 threats. The summary says **17 points in 4 of 4 boxes**.

**Second pass**: cut anything vague or true of every tutor, and make the rest specific.

- **Strengths**: good reviews from 6 families; knows the exam syllabus well; lives near two schools.
- **Weaknesses**: only free evenings and weekends; no website, so new parents cannot find the service; no experience teaching groups.
- **Opportunities**: spring exam season demand; parents asking for online lessons; a school asked about group sessions.
- **Threats**: free video lessons online; larger tutoring firms nearby.

Now **11 points in 4 of 4 boxes**, and pairs suggest actions. Strength + opportunity: use the reviews and syllabus knowledge to launch spring exam crash courses. Weakness + opportunity: run one trial group session at the school to learn group teaching. Weakness + threat: a one-page website, so families comparing with the big firms can find the reviews.

In Lean Canvas, typing only a Problem (two lines) and a Customer segment gives "3 points in 2 of 9 boxes" and lists the seven still empty.

## Checked with the tools

A SWOT has no formula to plot, so the honest check is what the tool counts. Both drafts were run through the tool's own `bullets()` and `summary()` in `src/lib/documents/swot-analysis-maker.ts`, which gave the 17 and 11 points and the Lean Canvas line quoted above.

<!-- fig:points -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="The first draft has 7, 3, 5, 2 points in the four boxes; the final one 3, 3, 3, 2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Points per box: first draft and final SWOT</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Points per box: first draft and final SWOT</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179" y2="179" style="stroke:var(--line)"/><text x="52" y="183" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="136" y2="136" style="stroke:var(--line)"/><text x="52" y="140" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="93" y2="93" style="stroke:var(--line)"/><text x="52" y="97" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8</text><line x1="119" x2="119" y1="222" y2="226" style="stroke:var(--muted)"/><text x="119" y="239" text-anchor="middle" style="fill:var(--muted)">Strengths</text><line x1="241" x2="241" y1="222" y2="226" style="stroke:var(--muted)"/><text x="241" y="239" text-anchor="middle" style="fill:var(--muted)">Weaknesses</text><line x1="363" x2="363" y1="222" y2="226" style="stroke:var(--muted)"/><text x="363" y="239" text-anchor="middle" style="fill:var(--muted)">Opportunities</text><line x1="485" x2="485" y1="222" y2="226" style="stroke:var(--muted)"/><text x="485" y="239" text-anchor="middle" style="fill:var(--muted)">Threats</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">SWOT box</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Points</text><circle cx="104.4" cy="71.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="226.4" cy="157.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="348.4" cy="114.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="470.4" cy="179" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="133.6" cy="157.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="255.6" cy="157.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="377.6" cy="157.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="499.6" cy="179" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">First draft</text><circle cx="168.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="179.2" y="40" style="fill:var(--muted)">Final</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Points in each box of the tutoring example, counted with the SWOT maker's own bullets() function: the first draft leans heavily on strengths; the final draft is shorter and more even.</figcaption></figure>
<!-- /fig:points -->

The first draft is lopsided: more than twice as many strengths as anything else, which is common when people write about themselves. The final draft is shorter and evenly spread, and every point could be checked by someone else.

## Where it is used

- **Small businesses**, before a new product, a move or a price change.
- **Students**, in case-study answers and project reports.
- **Careers**, weighing a job offer or a course against where you stand now.
- **Teams and charities**, at the start of a yearly plan.

## Common mistakes

- **Mixing inside and outside.** "Rising rents" is a threat, not a weakness. Ask: could I change this myself tomorrow?
- **Vague points.** "Good quality" says nothing. Write what proves it.
- **Long lists.** Three to five sharp points per box beat fifteen weak ones.
- **Stopping at the grid.** Pair the boxes and write at least one action from each pair.
- **Doing it alone.** Others see weaknesses and threats you are used to.

## Questions people ask

**How often should a SWOT be redone?** When something big changes outside or inside, or once a year as part of planning.

**Can a point be in two boxes?** Sometimes: a small team can be a strength (fast decisions) and a weakness (little cover). Say which side of it you mean in each box.
