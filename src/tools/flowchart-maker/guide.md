---
name: Flowchart maker
num: 3256
shelf: documents
code: T1237
section: templates
title: "Flowchart maker: turn simple text into a flowchart online"
summary: "Type steps joined by arrows, like Start -> Check ID? -> yes: Approve; no: Reject, and get a flowchart with start, step and decision shapes. Download as SVG, PNG or PDF."
status: live
ads: false
order: 3256
icon: curve
works: offline
updated: 2026-12-05
related: [gantt-chart, project-scheduler, planner, org-chart-maker, sankey-diagram]
sources:
  - "Layout, shapes and syntax are fibub's own. Shape meaning (rounded start and end, rectangle step, diamond decision) follows the common flowchart convention."
flow:
  - { icon: pencil, label: "Type steps" }
  - { icon: curve, label: "Chart" }
  - { icon: eye, label: "Check" }
  - { icon: download, label: "Download" }
---

## What it does

A flowchart shows how a process moves from step to step and where it splits on a yes or no. Drawing one by dragging boxes is slow, so this tool lets you write it instead. Each line is a path, with steps joined by arrows: "Start -> Check ID? -> yes: Approve; no: Reject". The chart appears as you type, with rounded start and end shapes, rectangles for steps and diamonds for questions, laid out top to bottom with the arrows routed around the boxes.

Because the same words always mean the same box, you can write each branch on its own line and join them at the end ("Approve -> End", "Reject -> End"). Loops back to an earlier step are drawn up the right-hand side. Download the result as an SVG, PNG or PDF for a slide, a document or a wall. To plan the work in time see the [[gantt-chart]]; to schedule it use the [[project-scheduler]]; to set out who does it try the [[org-chart-maker]].

## How to use it

1. Write one path per line, with steps separated by "->".
2. End a step with a question mark to make it a decision, then write each answer, a colon and where it goes, separated by semicolons.
3. Add more lines for branches, loops and joins.
4. Open "Syntax help" if the chart is not what you expected, then download it.

## What each setting does

- **Start, End, Stop, Begin, Finish, Done**: these exact words are drawn as rounded start and end shapes.
- **A step ending in ?**: a diamond. Its arrows carry the answer you wrote before the colon.
- **Repeating a step**: matched by its words, ignoring upper and lower case, so it points to the same box.
- **Lines starting with #**: ignored, so you can leave notes.

## Worked example

The three lines "Start -> Check ID? -> yes: Approve; no: Reject", "Approve -> End" and "Reject -> End" make 5 shapes (Start, Check ID?, Approve, Reject, End), 5 arrows and one decision with its yes and no branches, which meet again at End. Add "Reject -> Check ID?" and the arrow loops back up the right side so the person can try again.

## FAQs

**Why is my step drawn as a diamond?** Its text ends with a question mark. Remove it to make it a plain step.

**Can a branch continue with more steps?** Yes: write the branch target as the first step of another line, for example "Approve -> Send email -> End".

**What about very big charts?** Up to 150 shapes. Beyond that, split it into smaller charts so it stays readable.

**Does anything leave my device?** No. The chart is drawn on the page and nothing is uploaded or stored.
