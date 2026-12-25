---
title: "What RACI means: Responsible, Accountable, Consulted and Informed explained"
seoTitle: "What does RACI mean? Roles and the one-A rule explained"
summary: "What the four RACI letters mean, why every task needs exactly one Accountable person, how to spot overloaded people, and where a power/interest grid fits in."
tools: [raci-matrix-maker, gantt-chart, task-board, project-scheduler]
updated: 2026-12-06
sources:
 - "RACI means Responsible, Accountable, Consulted, Informed. The 'exactly one A per task, at least one R' rule is the usual project-management convention (for example the PMBOK Guide's responsibility assignment matrix). It is a team convention, not a law; use what your organisation agrees. Checked 2026-12-05."
 - "The power/interest grid (keep satisfied, manage closely, monitor, keep informed) is Mendelow's stakeholder matrix, a common management teaching tool. The score of 3 or more out of 5 counts as high here; that cut is fibub's choice. Check the official source your course or employer uses."
---

Most projects that stall do not fail for lack of effort. They stall because two people each thought the other was handling something, or because a decision waited for someone who did not know they were meant to make it. A RACI matrix is a simple table that prevents this by writing down, for every task, who does it, who owns it, who should be asked and who should be told. This article explains the four letters, the rules that make a chart useful, and how to read it for overload. Once roles are clear, put the tasks on a timeline in the [[gantt-chart]], track them day to day on the [[task-board]], and work out dates and dependencies in the [[project-scheduler]].

## What it is

A RACI chart is a grid: tasks down the side, people across the top, and one letter in each cell.

- **R, Responsible:** does the work. A task can have several R people.
- **A, Accountable:** the one person who answers for the result and signs it off.
- **C, Consulted:** asked for their view before the work is done or a decision made.
- **I, Informed:** told once it is done or decided.

In small teams the same person often does the work and owns it. The tool writes that as **A/R**, which counts as both.

**The two rules.** The usual convention, found in project management guides such as the PMBOK Guide's responsibility assignment matrix, is:

1. **Exactly one A per task.** No A means nobody owns the outcome. Two or more means each can assume the other will decide, which is the same as none.
2. **At least one R per task.** Someone has to actually do it.

**Reading across a row** checks a task. **Reading down a column** checks a person: many A and R letters may mean overload, and many C letters may mean that person slows every decision.

**Stakeholders beyond the team.** RACI covers people who work on tasks. People who do not, such as a client, a landlord or a regulator, are often placed on a power/interest grid (Mendelow's matrix): high power and high interest, **manage closely**; high power and low interest, **keep satisfied**; low power and high interest, **keep informed**; low on both, **monitor**.

## How to use it

1. Open the RACI matrix maker. Type task names down the left and people across the top; **Add task** and **Add person** add more, and the cross removes one.
2. Tap a cell to cycle through blank, R, A, A/R, C, I and back to blank.
3. Read **Checks** under the grid. Each red line names a task with no A, too many A letters, or no R.
4. Look at the per-person letter counts to see who holds the most R and A.
5. Optionally open **Stakeholder power and interest (optional)**, press **Add stakeholder**, and score each from 1 to 5.
6. **Download CSV**, **Copy result**, or download the chart as an image, PDF or Word file. **Start over** clears it.

## A worked example

Four volunteers, Dana, Eli, Farah and Gus, are running a fundraising dinner with four tasks. A first draft:

| Task | Dana | Eli | Farah | Gus |
|---|---|---|---|---|
| Choose venue | A | R | C | |
| Book catering | A | | R | I |
| Send invitations | | A/R | C | A |
| Run on the day | I | C | | |

The checks flag three problems:

- "Send invitations" has **2 Accountable people** (Eli through A/R, and Gus).
- "Run on the day" has **no Accountable person**.
- "Run on the day" has **nobody Responsible**.

The fix: Gus moves from A to I on invitations, and takes the A for the day itself, with Farah as R. Now every task has one A and at least one R, and the checks are clear.

Reading down the columns of the fixed chart: Dana holds **A 2, I 1**; Eli **R 2, A 1, C 1**; Farah **R 2, C 2**; Gus **A 1, I 2**. Eli carries the most.

The venue owner is not on the team. Scored power 4 (they can cancel the booking) and interest 2 (it is one of many events), they fall in **keep satisfied**: confirm details early, then leave them alone.

## Checked with the tools

The checks and letter counts above came from the tool's own `check()` and `load()` in `src/lib/documents/raci-matrix-maker.ts`, run in Node on both drafts; `quadrant(4, 2)` gave "Keep satisfied". The chart plots `load()` for the fixed chart: each person's count of each letter. It makes the column reading easy to see: Eli and Farah do most of the work, Dana and Gus hold the ownership.

<!-- fig:load -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Dana: R 0, A 2, C 0, I 1; Eli: R 2, A 1, C 1, I 0; Farah: R 2, A 0, C 2, I 0; Gus: R 0, A 1, C 0, I 2" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Letters each person holds in the fixed chart</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Letters each person holds in the fixed chart</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="171.3" y2="171.3" style="stroke:var(--line)"/><text x="52" y="175.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3</text><line x1="119" x2="119" y1="232" y2="236" style="stroke:var(--muted)"/><text x="119" y="249" text-anchor="middle" style="fill:var(--muted)">Dana</text><line x1="241" x2="241" y1="232" y2="236" style="stroke:var(--muted)"/><text x="241" y="249" text-anchor="middle" style="fill:var(--muted)">Eli</text><line x1="363" x2="363" y1="232" y2="236" style="stroke:var(--muted)"/><text x="363" y="249" text-anchor="middle" style="fill:var(--muted)">Farah</text><line x1="485" x2="485" y1="232" y2="236" style="stroke:var(--muted)"/><text x="485" y="249" text-anchor="middle" style="fill:var(--muted)">Gus</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Person</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Number of letters</text><circle cx="97" cy="232" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="219" cy="110.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="341" cy="110.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="463" cy="232" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="111.7" cy="110.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="233.7" cy="171.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="355.7" cy="232" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="477.7" cy="171.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="126.3" cy="232" r="5" style="fill:var(--ink);opacity:1"/><circle cx="248.3" cy="171.3" r="5" style="fill:var(--ink);opacity:1"/><circle cx="370.3" cy="110.7" r="5" style="fill:var(--ink);opacity:1"/><circle cx="492.3" cy="232" r="5" style="fill:var(--ink);opacity:1"/><circle cx="141" cy="171.3" r="5" style="fill:var(--muted);opacity:1"/><circle cx="263" cy="232" r="5" style="fill:var(--muted);opacity:1"/><circle cx="385" cy="232" r="5" style="fill:var(--muted);opacity:1"/><circle cx="507" cy="110.7" r="5" style="fill:var(--muted);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Responsible</text><circle cx="168.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="179.2" y="40" style="fill:var(--muted)">Accountable</text><circle cx="273.4" cy="36" r="4" style="fill:var(--ink)"/><text x="284.4" y="40" style="fill:var(--muted)">Consulted</text><circle cx="364.2" cy="36" r="4" style="fill:var(--muted)"/><text x="375.2" y="40" style="fill:var(--muted)">Informed</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>R, A, C and I counts per person for the fixed fundraising-dinner chart, from the tool's load(). A/R counts as one R and one A. Our own example.</figcaption></figure>
<!-- /fig:load -->

## Where it is used

- **Workplace projects.** Product launches, office moves, audits and system changes, where several teams touch each task.
- **Student group work.** It heads off "I thought you were doing that".
- **Events and volunteering.** Clear owners for venue, food and money.

## Common mistakes

- **Making a committee Accountable.** "The team" is not one person. Name an individual for each A.
- **Too many C letters.** Every Consulted person adds a conversation. Ask whether they need to be asked, or just told.
- **Confusing A with seniority.** The A is whoever owns the result, not always the most senior person.
- **Tasks that are too big.** "Deliver the project" will have many R letters and a vague A. Break it into tasks one person can own.

## Questions people ask

**Is there a version with more letters?** Yes, such as RASCI, which adds S for Support. The tool keeps to the classic four.

**Can the A and R be different people?** Often they are: a manager is A, team members are R. In small teams they are often the same person, written A/R.

**Is the one-A rule a law?** No, it is a widely used convention. If your organisation agrees a different rule, follow that.
