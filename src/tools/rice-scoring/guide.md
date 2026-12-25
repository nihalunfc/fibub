---
name: RICE scoring
num: 3526
shelf: money
code: T1426
section: small-business
title: "RICE scoring: rank ideas and features by reach, impact, confidence and effort"
summary: "Score a list of ideas with RICE or ICE, sort the table, and copy the ranked list as CSV. Rows add and remove, and nothing leaves your device."
status: live
ads: false
order: 3526
icon: target
works: offline
updated: 2026-12-07
related: [swot-analysis-maker, raci-matrix-maker, kpi-dashboard]
sources:
  - "RICE (reach x impact x confidence / effort) was described by Sean McBride at Intercom in 2016; the impact scale 3, 2, 1, 0.5, 0.25 is the one Intercom published. ICE (impact, confidence, ease) comes from Sean Ellis's growth-hacking work. Checked 2026-12-07."
flow:
  - { icon: pencil, label: "List ideas" }
  - { icon: sliders, label: "Score" }
  - { icon: chart, label: "Rank" }
  - { icon: copy, label: "Copy" }
---

## What it does

When you have more ideas than time, gut feeling picks the loudest one. RICE gives each idea a score from four things: how many people it reaches, how much it moves them, how sure you are, and how much work it takes. The higher the score, the more value for the effort.

Enter your ideas, see them ranked, sort by any column and copy the table as CSV for a spreadsheet or document. If you are still deciding what to compare, a [[swot-analysis-maker]] helps before scoring, and a [[raci-matrix-maker]] or [[kpi-dashboard]] helps once the winner is chosen.

## How to use it

1. Choose RICE or ICE.
2. Type an idea name and its numbers in a row. Use Add an idea for more.
3. The score and rank update as you type. Click a column name to sort.
4. Press Copy as CSV to take the ranked list away.

## What each setting does

- **Reach**: how many people or events in a set period, such as customers per quarter.
- **Impact**: 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal.
- **Confidence**: 100% when you have data, 80% for some evidence, 50% for a guess.
- **Effort**: work needed in one unit, such as person-weeks. It must be more than 0.
- **ICE**: skips reach and effort. Impact (1 to 10) x confidence x ease (1 is hard, 10 is easy).

## Worked example

Better search: reach 2,000, impact 2, confidence 80%, effort 4. Score = 2,000 x 2 x 0.8 / 4 = 800. Dark mode: reach 500, impact 1, confidence 100%, effort 1 gives 500. Referral page: 800 x 0.5 x 0.5 / 2 = 100. Better search comes first. In ICE mode, impact 2, confidence 80% and ease 6 gives 9.6.

## FAQs

**Is the score a forecast?** No. It only orders ideas. Use the same scales in every row.

**Why is a score missing?** A required box is empty, or effort is 0.

**What about dependencies and strategy?** A score cannot see them. Use it to start a discussion, not to end one.

**Is my list saved?** No. It stays on this page and is gone when you close it. Copy it as CSV first.
