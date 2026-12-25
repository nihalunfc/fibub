---
title: "What makes a data analysis reproducible? Keeping every step from raw CSV to result"
seoTitle: "What makes a data analysis reproducible?"
summary: "Why a number in a report should come with its exact input and every step that made it, how a step log and a file fingerprint help, and a worked example."
tools: [data-check-notebook, csv-profiler, plot-maker, data-dictionary]
updated: 2026-12-06
sources:
  - "Repeatability: Sandve G.K. et al. (2013), Ten Simple Rules for Reproducible Computational Research, PLoS Computational Biology 9(10): e1003285 (rules on recording every step and keeping the exact input; citation given from memory, not re-checked on 2026-12-05)."
  - "Table reading, missing-value spellings and formula reader: fibub's own shared code, the same as the CSV profiler and the plot maker. The fingerprint is a SHA-256 hash computed by your browser."
---

A figure in a report is only as good as the path that led to it. If nobody can say which rows were dropped, which formula made a column or which version of the file was used, the figure cannot be checked, and mistakes stay hidden. This article explains what "reproducible" means for everyday data work, and how a simple step log gets you there without learning a programming language. It is for students writing up experiments, analysts and researchers. Before the analysis, look over the raw file with the [[csv-profiler]] and describe each column with the [[data-dictionary]]; for a finished chart with more styling options, use the [[plot-maker]].

## What it is

**Reproducible** means that someone else (or you, six months later) can start from the same input, apply the same steps and get exactly the same result. It needs three things:

1. **The exact input.** Not "the sales file" but this file, byte for byte.
2. **Every step, in order.** Filters, sorts, new columns, groupings, each written down with its settings.
3. **A way to run the steps again** without retyping or re-clicking from memory.

**Why clicking is not enough.** In a spreadsheet, a filter can be switched on and off, a formula can be pasted as values, and a sort can be undone. The final sheet does not remember what happened. A list of steps does.

**A fingerprint proves the input is the same.** A **hash** such as SHA-256 turns a file into a 64-character code. Change a single digit in the file and the code changes completely. If the fingerprint in the log matches the one of the file you have, you are starting from the identical data.

**Order matters.** "Filter out the missing rows, then average" and "average, then filter" can give different answers. A log keeps the order, and when a step is removed, the steps after it go too, because they were built on its result.

**Missing values need a rule.** Blank cells, NA, N/A and similar spellings are read as missing. A formula over a missing cell gives an empty result rather than a guess, and the log says how many.

## How to use it

1. Paste a table into the [[data-check-notebook|data step logger]] with column names in the first row, or open a CSV or Excel file.
2. Pick a kind of step (filter, sort, new column, group and summarise, or plot), fill in its boxes and press **Add this step**.
3. Read the result under the step: how many rows are left and the first rows of the table. Stop and fix anything surprising now.
4. Keep adding steps. A step that cannot run explains why and is not added.
5. Download the **log** as Markdown (with the fingerprint), the **final table** as CSV, and the **steps** as a JSON file.
6. Later, paste the same data and open the saved steps to get the same result again.

## A worked example

A class grows ten bean seedlings (made-up data for this article) in full light, half light and darkness, and measures their height on day 14 and day 21:

```
plant,light,day14_cm,day21_cm
P1,full,6.2,11.0
P2,full,5.8,10.4
P3,full,6.5,11.9
P4,half,7.1,10.9
P5,half,6.8,10.2
P6,half,7.4,NA
P7,dark,9.0,11.1
P8,dark,8.6,10.3
P9,dark,9.3,11.6
P10,dark,8.1,9.5
```

- **Step 1:** keep rows where day21_cm is not empty. Result: **kept 9 of 10 rows** (P6 was not measured).
- **Step 2:** new column growth_cm = day21_cm − day14_cm. P1 grew 11.0 − 6.2 = **4.8 cm**; P10 grew 9.5 − 8.1 = **1.4 cm**.
- **Step 3:** group by light, with count, mean, min and max of growth_cm. Result: **full light 3 plants, mean 4.93 cm** (4.6 to 5.4); **half light 2 plants, mean 3.6 cm** (3.4 to 3.8); **dark 4 plants, mean 1.875 cm** (1.4 to 2.3).

The plants in the dark were tallest on day 14 but grew least in the second week. Anyone with the same file and saved steps gets these numbers exactly.

## Checked with the tools

The three steps were run in Node with the notebook's own code (`run` and `describe` in `src/lib/sci/data-check-notebook.ts`, reading the table with `readTable` from `src/lib/sci/dataset.ts`), and the counts and means above are its output. The chart plots each plant's growth from step 2 and the group means from step 3.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="Mean growth: full 4.93 cm, half 3.60 cm, dark 1.88 cm. Plants in the dark start taller but grow least in the second week." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Growth from day 14 to day 21 by light level</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Growth from day 14 to day 21 by light level</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="164.7" y2="164.7" style="stroke:var(--line)"/><text x="52" y="168.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="107.3" y2="107.3" style="stroke:var(--line)"/><text x="52" y="111.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="139.3" x2="139.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="139.3" y="239" text-anchor="middle" style="fill:var(--muted)">full light</text><line x1="302" x2="302" y1="222" y2="226" style="stroke:var(--muted)"/><text x="302" y="239" text-anchor="middle" style="fill:var(--muted)">half light</text><line x1="464.7" x2="464.7" y1="222" y2="226" style="stroke:var(--muted)"/><text x="464.7" y="239" text-anchor="middle" style="fill:var(--muted)">dark</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Light</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Growth (cm)</text><circle cx="139.3" cy="84.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="149.1" cy="90.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="129.6" cy="67.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="113.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="311.8" cy="124.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="161.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="474.4" cy="173.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="454.9" cy="156.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="181.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="80.6" r="6" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="118.8" r="6" style="fill:var(--c-tools);opacity:1"/><circle cx="464.7" cy="168.3" r="6" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Each plant (step 2)</text><circle cx="225.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="236.8" y="40" style="fill:var(--muted)">Group mean (step 3)</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The made-up seedling data after the notebook's steps: each plant's growth from step 2 and the group means from step 3 (full 4.93 cm, n = 3; half 3.60 cm, n = 2; dark 1.88 cm, n = 4). P6 is left out because its day 21 height is missing.</figcaption></figure>
<!-- /fig:growth -->

Notice how the half-light group rests on only two plants once P6 is removed. The log makes that visible; a bare average would hide it.

## Where it is used

- **School and university labs:** writing up an experiment so a marker can follow every number.
- **Fact-checking:** repeating the calculation behind a figure quoted in an article or report.
- **Business reporting:** monthly summaries built the same way each month from a fresh export.
- **Research:** a methods section that lists the cleaning steps, with the log attached as supplementary material.

## Common mistakes

- **Editing the raw file.** Fix problems with steps, not by typing over the input, or the fingerprint and the original values are lost.
- **Dropping rows without saying so.** Every filter should be a logged step with its count of rows kept.
- **Averaging before cleaning.** Filter out missing or impossible values first, then summarise.
- **Ignoring small groups.** A mean of two values is fragile. Always look at the count column.
- **Keeping only the final chart.** Save the log and the steps file with it, or the chart cannot be checked later.

## Questions people ask

**Is this the same as version control?** No, but they work together. Version control keeps every version of files; a step log explains how one result was made from one input.

**Can I change the data and keep the steps?** Yes. Paste new data and open the steps file. The fingerprint will differ, which is right: the log then records that the input changed.

**Why not just use a spreadsheet's undo history?** It is lost when the file closes, it is not written in words, and it cannot be handed to someone else to rerun.
