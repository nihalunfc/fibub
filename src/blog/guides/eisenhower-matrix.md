---
title: "Urgent versus important: how the four-box method sorts a busy week"
summary: "Why urgent and important are different questions, what each of the four boxes means, and how to stop a growing Do now box. A plain guide to the method."
tools: [eisenhower-matrix, todo-list, task-board, planner, habit-tracker]
updated: 2026-12-06
sources:
  - "The urgent/important four-box method is credited to US president Dwight D. Eisenhower and popularised by Stephen Covey in The 7 Habits of Highly Effective People. The page's boxes and wording are fibub's own."
---

Some days everything feels like a fire. The four-box method gives you two questions that cut a long list down to size, and it works for students, parents, managers and anyone with more to do than time. After sorting, put dated tasks on a [[todo-list]], move work through stages on a [[task-board]], or lay out the week in the [[planner]].

## What it is

The method rests on one idea: **urgent is not the same as important**.

- **Urgent** means waiting will cause a problem soon, such as a bill due tomorrow.
- **Important** means it moves forward something you care about, such as health, learning, a main project or a relationship.

Two yes-or-no answers give four boxes:

| | Urgent | Not urgent |
|---|---|---|
| **Important** | Do now | Schedule |
| **Not important** | Delegate | Drop |

**Do now** is for real deadlines that matter. **Schedule** holds the work that builds your future but never shouts, so it needs a date. **Delegate** is noise with a deadline: hand it on, answer it in a minute or set a rule. **Drop** is neither, so let it go.

The credit for the idea goes to Dwight D. Eisenhower, a US president who is said to have sorted his own work this way, and Stephen Covey made it widely known. The page here is fibub's own wording of the method.

## How to use it

1. Type a task in the box.
2. Tick **Urgent**, **Important**, both or neither.
3. Press **Add task**. It lands in the matching box and the summary line updates.
4. To change your mind, drag the task to another box, or use the small menu on the task if you are on a phone.
5. Tap **Done** to remove finished tasks.
6. Print the page or use **Copy as text** to paste the four lists into a note.

## A worked example

Four tasks:

- "Pay the electricity bill": urgent and important, so **Do now**.
- "Plan next month's budget": important only, so **Schedule**.
- "Reply to a group chat": urgent only, so **Delegate** (or a quick one-line answer).
- "Scroll through old emails": neither, so **Drop**.

The summary reads 4 tasks: 1 to do now, 1 to schedule, 1 to delegate, 1 to drop. The next step is to give the budget task a day and a time, because Schedule tasks that never get a date quietly turn into Do now tasks later.

## Checked with the tools

All four answers above were checked by running the tool's own `quadOf()` for every combination of urgent and important (`src/lib/eisenhower-matrix.ts`). They gave do, schedule, delegate and drop as in the table, and `counts()` returned 1 for each box. There are no rates or outside data here, so the check is the logic itself.

The tool's maths is only sorting and counting, so there is nothing to plot about your tasks. What we can plot is the size of the **Copy as text** output. The chart feeds `asText()` with 0 to 40 tasks of about 20 characters spread evenly across the four boxes, and shows the length of the text you would paste. It grows by about 22 characters per task, because each line is a dash, the task and a line break.

<!-- fig:copy -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="With no tasks the copied text is 170 characters of box headings; with 40 tasks it is 1014 characters." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Length of the Copy as text output</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Length of the Copy as text output</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="161.9" y2="161.9" style="stroke:var(--line)"/><text x="52" y="165.9" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="89.7" y2="89.7" style="stroke:var(--line)"/><text x="52" y="93.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Tasks in the matrix (spread over the four boxes)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters copied</text><path d="M58 209.5L70.2 207.6L82.4 205.7L94.6 203.8L106.8 202L119 198.8L131.2 195.6L143.4 192.4L155.6 189.3L167.8 186.1L180 182.9L192.2 179.7L204.4 176.6L216.6 173.4L228.8 170.2L241 167.1L253.2 163.9L265.4 160.7L277.6 157.5L289.8 154.4L302 151.2L314.2 148L326.4 144.8L338.6 141.7L350.8 138.5L363 135.3L375.2 132.1L387.4 129L399.6 125.8L411.8 122.6L424 119.4L436.2 116.3L448.4 113.1L460.6 109.9L472.8 106.7L485 103.6L497.2 100.4L509.4 97.2L521.6 94L533.8 90.9L546 87.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The text asText() builds for 0 to 40 tasks of about 20 characters each, shared evenly between the four boxes. The empty matrix already costs about 170 characters of headings and "(none)" lines; each task then adds its own text plus a dash, a space and a line break.</figcaption></figure>
<!-- /fig:copy -->

## Where it is used

- **Study.** Revision for an exam in a month is Schedule; a worksheet due tomorrow is Do now.
- **Work.** Most email and many meetings are Delegate or Drop; strategy and learning are Schedule.
- **Home.** Paperwork with a deadline is Do now; fixing the leaky tap before it floods moves from Schedule into Do now if ignored.
- **Planning a week.** Sort on Sunday, then put Schedule items into real slots.

## Common mistakes

- **Calling everything important.** If every task is ticked, the matrix cannot help. Ask whether it serves a goal you can name.
- **Living in Do now.** A box that keeps growing is a sign that planning tasks were left alone too long. Move them into Schedule early.
- **Scheduling without a date.** A Schedule task needs a day, or it stays a wish.
- **Delegating what only you can do.** If it needs you, it is probably important.

## Questions people ask

**Where do repeating chores go?** Put them in a habit or routine rather than the matrix. A [[habit-tracker]] suits things you do every day.

**Do I redo the matrix every day?** Many people sort once a week and check Do now each morning.

**Why no priority numbers?** The four boxes are the point. Inside a box, work from the top.
