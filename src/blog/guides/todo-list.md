---
title: "Deadline first or most important first? How to order a to-do list"
seoTitle: "How to order a to-do list: deadline or importance first?"
summary: "Why sorting by due date and by priority give different lists, when each one helps, how tags and a done list keep things clear, and how to keep a list short."
tools: [todo-list, planner, habit-tracker, task-board]
updated: 2026-12-06
sources:
  - "Sort rules are fibub's own and shown on the page."
---

A to-do list does two jobs at once. It remembers things so you do not have to, and it helps you decide what to do next. The first job is easy; the second depends on how the list is ordered. Sort by deadline and the most urgent task rises to the top; sort by importance and the task that matters most does. This guide explains how those two orders differ and when to use each, for students juggling coursework, people running a home and anyone whose list has grown too long to read. To lay out a whole week, use the [[planner]]; for things you do every day, the [[habit-tracker]] fits better; and to share out a team's jobs fairly, try the [[task-board]].

## What it is

Every task on a good list carries a little information beyond its name:

- **Priority**: how much it matters. Three levels (high, medium, low) are enough; more levels mean more time spent deciding.
- **Due date**: when it must be done, if there is a real deadline. Many tasks have none, and inventing one only adds noise.
- **Tags**: short labels such as *home*, *work* or *errands*, so you can see one area of life at a time.

Those fields allow different **sorts**, and each answers a different question.

- **Due date** answers "what is about to run out of time?" Soonest dates go first, tasks without a date go last, and tasks with the same date are ordered by priority.
- **Priority** answers "what matters most?" High goes first, then medium, then low, and within each level the soonest date leads.
- **Newest first** answers "what did I just add?" Useful right after a planning session.
- **A to Z** answers "where is that task?" Useful in a long list.

An **overdue** task is one that is not done and has a due date before today. A **done list** keeps finished tasks out of the way, but still visible, which is both a record and a small reward.

The two main sorts often disagree, and that is the point. A low-priority task due tomorrow (return the library books) can sit at the top of the due-date list while an important task due next month (renew a passport) sits near the bottom. Switching between the two views helps you avoid both missed deadlines and important work that never starts.

## How to use it

1. Type the **Task**, pick a **Priority**, and add a **Due date (optional)** and **Tags (optional, comma between)**. Press **Add task**.
2. Choose **Sort by**: Due date, Priority, Newest first or A to Z.
3. Narrow the list with **Show priority** and **Show tag**.
4. Tick a task when it is done; it moves to the **Done** list. Untick it there to bring it back.
5. **Print list** or **Copy list** to take it with you.
6. Tick **Keep on this device** to find the list next visit, or use **Export JSON** to save a file.

## A worked example

It is Sunday 6 December 2026. After removing the three example tasks, someone adds five of their own:

| Task | Priority | Due | Tags |
| --- | --- | --- | --- |
| Renew passport | High | 20 Jan 2027 | home |
| Return library books | Low | 8 Dec | errands |
| Send invoice | High | 10 Dec | work |
| Fix bike light | Medium | none | home |
| Book flu jab | Medium | 4 Dec | health |

The header reads **5 open, 1 overdue, 0 done**: the flu jab was due two days ago.

- **Sort by due date**: Book flu jab, Return library books, Send invoice, Renew passport, Fix bike light. The task with no date goes last.
- **Sort by priority**: Send invoice, Renew passport (both high, the sooner date first), Book flu jab, Fix bike light (medium), Return library books (low).
- **Show tag: home** leaves Renew passport and Fix bike light.

A sensible plan reads both: book the flu jab today (overdue), send the invoice (high and soon), drop the books off on the way, and put an hour aside this week to start the passport form.

## Checked with the tools

The To-do list's sorting lives inside its page (`src/tools/todo-list/Tool.astro`), so we copied its four comparison functions line for line into `scripts/blog-figures/todo-list-guide.mjs` and sorted the five tasks with them. The orders above are what they returned. The chart shows where each task lands under each sort.

<!-- fig:sorts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 600 300" role="img" aria-label="Due date: Book flu jab, Return library books, Send invoice, Renew passport, Fix bike light. Priority: Send invoice, Renew passport, Book flu jab, Fix bike light, Return library books." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where each task lands under the four sorts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where each task lands under the four sorts</text><line x1="58" x2="586" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="586" y1="87.5" y2="87.5" style="stroke:var(--line)"/><text x="52" y="91.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="586" y1="143" y2="143" style="stroke:var(--line)"/><text x="52" y="147" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="586" y1="198.5" y2="198.5" style="stroke:var(--line)"/><text x="52" y="202.5" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="586" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">5</text><line x1="234" x2="234" y1="254" y2="258" style="stroke:var(--muted)"/><text x="234" y="271" text-anchor="middle" style="fill:var(--muted)">Due date</text><line x1="344" x2="344" y1="254" y2="258" style="stroke:var(--muted)"/><text x="344" y="271" text-anchor="middle" style="fill:var(--muted)">Priority</text><line x1="454" x2="454" y1="254" y2="258" style="stroke:var(--muted)"/><text x="454" y="271" text-anchor="middle" style="fill:var(--muted)">Newest</text><line x1="564" x2="564" y1="254" y2="258" style="stroke:var(--muted)"/><text x="564" y="271" text-anchor="middle" style="fill:var(--muted)">A to Z</text><line x1="58" x2="586" y1="254" y2="254" style="stroke:var(--muted)"/><text x="322" y="292" text-anchor="middle" style="fill:var(--ink)">Sort by</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Place in the list</text><path d="M234 198.5L344 87.5L454 254L564 143" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text x="226" y="202.5" text-anchor="end" style="fill:var(--ink)">Renew passport</text><path d="M234 87.5L344 254L454 198.5L564 198.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><text x="226" y="91.5" text-anchor="end" style="fill:var(--ink)">Return library books</text><path d="M234 143L344 32L454 143L564 254" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><text x="226" y="147" text-anchor="end" style="fill:var(--ink)">Send invoice</text><path d="M234 254L344 198.5L454 87.5L564 87.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><text x="226" y="258" text-anchor="end" style="fill:var(--ink)">Fix bike light</text><path d="M234 32L344 143L454 32L564 32" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><text x="226" y="36" text-anchor="end" style="fill:var(--ink)">Book flu jab</text><text class="fibub-mark" x="586" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The five example tasks sorted four ways by the comparison functions copied from the To-do list page. Place 1 is the top of the list. Names sit at their place in the due-date sort; follow each line to see it move.</figcaption></figure>
<!-- /fig:sorts -->

Only "Book flu jab" stays near the top under every sort. "Return library books" is the clearest case of disagreement: second by deadline, last by priority.

## Where it is used

- **Study.** Coursework deadlines in the due-date view, revision topics in the priority view.
- **Home.** Bills, repairs and appointments, tagged by room or person.
- **Small jobs at work.** One person's own follow-ups, separate from a team's shared board.

## Common mistakes

- **Making everything high priority.** If half the list is high, the label means nothing. Keep high for a few tasks.
- **Giving every task a date.** Fake deadlines push real ones down the list. Leave the date empty when there is none.
- **Tasks that are really projects.** "Renovate kitchen" never gets ticked. Write the next step instead: "Measure the kitchen".
- **Never clearing the done list.** Export it or clear it now and then, so the page stays quick to read.
- **Forgetting the list lives in the tab.** Tick Keep on this device or export it before closing.

## Questions people ask

**Should I sort by deadline or by importance?** Use the due-date view each morning to catch anything urgent, and the priority view when you have a free block of time.

**How long should a to-do list be?** Short enough to read in a glance. If it passes a screenful, move low-priority ideas to a separate note.
