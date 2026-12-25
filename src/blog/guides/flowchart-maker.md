---
title: "What flowchart shapes mean, and how to draw a process people can follow"
seoTitle: "Flowchart shapes and symbols explained, with an example"
summary: "What the rounded box, rectangle and diamond mean, how decisions, joins and loops work, and why a flowchart grows tall with steps and wide with answers."
tools: [flowchart-maker, org-chart-maker, gantt-chart, project-scheduler]
updated: 2026-12-06
sources:
  - "Layout, shapes and syntax are fibub's own. Shape meaning (rounded start and end, rectangle step, diamond decision) follows the common flowchart convention."
---

A flowchart is a map of a process: where it starts, what happens next, where it splits on a question and where it ends. It is one of the oldest diagrams in business and computing because anyone can read it without training. This article explains the shapes, the few rules that keep a chart readable, and how the Flowchart maker turns lines of text into a laid-out drawing. To show who is responsible for each step, draw the team with the [[org-chart-maker]]; to put the steps on a calendar, use the [[gantt-chart]]; and to work out start and finish dates from durations, the [[project-scheduler]].

## What it is

A flowchart uses a small set of shapes joined by arrows. The common convention, which the Flowchart maker follows, is:

- **Rounded box (terminator)**: the start or end of the process. In the tool, the words Start, Begin, End, Stop, Finish and Done become this shape.
- **Rectangle (process)**: one action, written as a verb: "Fill kettle", "Send invoice".
- **Diamond (decision)**: a question with a small set of answers, each leaving by its own labelled arrow. In the tool, any step ending in a question mark becomes a diamond.
- **Arrows**: the order. Each arrow goes from one shape to the next.

Three patterns cover most real processes:

- **A branch**: a decision whose answers lead to different steps, such as yes to "Approve" and no to "Reject".
- **A join**: two branches that meet again at a later step, such as both "Approve" and "Reject" leading to "End".
- **A loop**: an arrow back to an earlier step, such as "Try again", which repeats until the answer changes. Every loop needs a way out, or the process never ends.

**Layout.** The tool places shapes in **layers** from top to bottom: each shape sits one layer below the furthest step that points to it, so the main flow always runs downward. Arrows that would point back up are found first and drawn up the right-hand side, so they stand apart from the forward flow. Shapes in the same layer are ordered to cut down crossing arrows.

## How to use it

1. Write one path per line in the big box, steps joined by `->`, such as `Start -> Take order -> Paid? -> yes: Ship; no: Remind`.
2. End a step with `?` to make it a decision. After it, write each answer, a colon and where it goes, with answers separated by semicolons.
3. Add more lines for branches, joins and loops. The same words always mean the same shape, in any mix of upper and lower case.
4. Start a line with `#` to leave a note that is not drawn.
5. Read the count of shapes, decisions and arrows under the chart, and any warning (for example, a loop or a step pointing at itself).
6. Download the chart as SVG, PNG or PDF.

## A worked example

Making tea, written in five lines:

```
Start -> Kettle full? -> yes: Switch on; no: Fill kettle
Fill kettle -> Switch on
Switch on -> Boiled? -> yes: Pour water; no: Wait a minute
Wait a minute -> Boiled?
Pour water -> End
```

- The tool draws **8 shapes**: 2 rounded (Start, End), **2 diamonds** (Kettle full?, Boiled?) and 4 rectangles. There are **9 arrows**, four of them labelled yes or no.
- "Switch on" is a **join**: both the yes answer and "Fill kettle" lead to it, so it sits below Fill kettle, in layer 3 of 7 (counting Start as layer 0).
- "Wait a minute -> Boiled?" is a **loop**. The page warns "1 loop arrow goes back up the chart on the right-hand side" and draws it there.
- The drawing is **484 by 1,048 pixels**: seven layers, 150 pixels apart.

## Checked with the tools

The example was run through the tool's own `build()` in `src/lib/everyday/flowchart-maker.ts`, which gave the shapes, layers, arrows, labels, the loop warning and the size above. The two charts use the same function to show how a drawing grows. A straight chain adds exactly 150 pixels of height per step. One question with many answers adds about 212 pixels of width per answer (176 for the box, 36 for the gap), so a question with 8 answers is already 1,708 pixels wide.

<!-- fig:height -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 240" role="img" aria-label="A chain of 2 steps is 298 px tall; 16 steps is 2398 px." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each step adds 150 px of height</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each step adds 150 px of height</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="161.6" y2="161.6" style="stroke:var(--line)"/><text x="52" y="165.6" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="129.2" y2="129.2" style="stroke:var(--line)"/><text x="52" y="133.2" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="96.8" y2="96.8" style="stroke:var(--line)"/><text x="52" y="100.8" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="64.4" y2="64.4" style="stroke:var(--line)"/><text x="52" y="68.4" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="88.5" x2="88.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="88.5" y="211" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="149.5" x2="149.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="149.5" y="211" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="210.5" x2="210.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="210.5" y="211" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="271.5" x2="271.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="271.5" y="211" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="332.5" x2="332.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="332.5" y="211" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="393.5" x2="393.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="393.5" y="211" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="454.5" x2="454.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="454.5" y="211" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="515.5" x2="515.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="515.5" y="211" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--muted)"/><text x="302" y="232" text-anchor="middle" style="fill:var(--ink)">Steps in a straight chain</text><text transform="translate(14 113) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Drawing height (px)</text><circle cx="88.5" cy="174.7" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="149.5" cy="155.2" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="210.5" cy="135.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="271.5" cy="116.4" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="332.5" cy="96.9" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="393.5" cy="77.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="454.5" cy="58" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="515.5" cy="38.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="232" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Height of the drawing for a straight chain of steps, from the Flowchart maker's own build(): one layer per step, 150 px apart.</figcaption></figure>
<!-- /fig:height -->

<!-- fig:width -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 240" role="img" aria-label="Two answers make a drawing 436 px wide; eight make it 1708 px." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each answer adds about 212 px of width</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each answer adds about 212 px of width</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="149" y2="149" style="stroke:var(--line)"/><text x="52" y="153" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="104" y2="104" style="stroke:var(--line)"/><text x="52" y="108" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="59" y2="59" style="stroke:var(--line)"/><text x="52" y="63" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="92.9" x2="92.9" y1="194" y2="198" style="stroke:var(--muted)"/><text x="92.9" y="211" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="162.6" x2="162.6" y1="194" y2="198" style="stroke:var(--muted)"/><text x="162.6" y="211" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="232.3" x2="232.3" y1="194" y2="198" style="stroke:var(--muted)"/><text x="232.3" y="211" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="194" y2="198" style="stroke:var(--muted)"/><text x="302" y="211" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="371.7" x2="371.7" y1="194" y2="198" style="stroke:var(--muted)"/><text x="371.7" y="211" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="441.4" x2="441.4" y1="194" y2="198" style="stroke:var(--muted)"/><text x="441.4" y="211" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="511.1" x2="511.1" y1="194" y2="198" style="stroke:var(--muted)"/><text x="511.1" y="211" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--muted)"/><text x="302" y="232" text-anchor="middle" style="fill:var(--ink)">Answers leaving one question</text><text transform="translate(14 113) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Drawing width (px)</text><circle cx="92.9" cy="154.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="135.7" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="116.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="97.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="78.4" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="59.4" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="40.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="232" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Width of the drawing when one question has 2 to 8 answers, each to its own step, from the same build(). Wide fans quickly outgrow a slide or a phone screen.</figcaption></figure>
<!-- /fig:width -->

## Where it is used

- **Office procedures.** Expense approval, refunds, onboarding: who checks what, and what happens on a no.
- **Software.** Programmers sketch the logic of a function before writing it; testers use the chart to list every path.
- **Teaching.** Algorithms in computing classes, and step-by-step methods in science practicals.
- **Help desks.** Troubleshooting guides ("Is it plugged in?") are flowcharts written as text.

## Common mistakes

- **Questions without answers.** A diamond with one arrow is not a decision. Give every answer its own arrow, or make it a plain step.
- **Loops with no exit.** Make sure one answer of the looping question leads forward.
- **Two names for one step.** "Send email" and "Email sent" become two shapes. Use exactly the same words where paths should meet.
- **Too much in one chart.** Beyond 20 or so shapes, split the process into parts. The tool stops at 150.
- **Long text in shapes.** Shapes hold about three short lines. Put detail in a note or a separate document.

## Questions people ask

**Can a decision have more than yes and no?** Yes. Write as many answers as you need, each with a colon and a target, such as `Size? -> small: Box A; medium: Box B; large: Box C`.

**Why did my step become a diamond?** Its text ends with a question mark. Remove it to make a plain step.

**What other shapes exist?** Formal standards add shapes for documents, data and manual input. The tool keeps to the three most widely understood, which most readers need.
