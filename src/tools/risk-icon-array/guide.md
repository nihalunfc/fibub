---
name: Risk icon array maker
num: 4533
shelf: science
code: T2233
section: epidemiology
title: "Risk icon array maker: show absolute risk with 100 or 1000 people (SVG, PNG)"
summary: "Turn one, two or three risks into icon arrays of 100 or 1000 people, with a plain sentence that gives the absolute and relative difference. Download as SVG for slides and papers, or as an image, PDF or Word file."
status: live
ads: false
order: 4533
icon: chart
works: offline
updated: 2026-12-19
related: [nnt-calculator, hazard-ratio-to-absolute-risk, odds-risk-ratio]
sources:
  - "Icon arrays: Galesic, Garcia-Retamero and Gigerenzer (2009), Using icon arrays to communicate medical risks, Health Psychol 28:210; Zikmund-Fisher et al. (2014), Blocks, ovals, or people? Icon type affects risk perceptions and recall of pictographs, Med Decis Making 34:443 (person icons and filled-first layouts are easiest to read)."
  - "Colours from Okabe and Ito's colour-blind safe palette. Example numbers are made up."
flow:
  - { icon: pencil, label: "Risks" }
  - { icon: chart, label: "Icons" }
  - { icon: download, label: "SVG" }
---

## What it does

People understand "15 in 100" better than "15 %", and they understand a picture of 100 people with 15 coloured in better still. An **icon array** (or pictograph) does exactly that. It is one of the best-tested ways to explain a risk, and it stops a relative change from sounding bigger than it is: a treatment that lowers a risk from 20 in 100 to 15 in 100 is a 25 % relative reduction, but only 5 people in 100 are helped.

Type up to three risks, pick 100 or 1000 people, and the tool draws one block of icons per group with a sentence that gives both the absolute and the relative difference. Download it as an SVG for slides, posters and papers, or as an image, PDF or Word file.

To get the numbers from a trial's hazard ratio use [[hazard-ratio-to-absolute-risk]]; from event counts, the [[nnt-calculator]]; and for odds and risk ratios, [[odds-risk-ratio]].

## How to use it

1. Name each group and type its risk as a percentage (12 %), a proportion (0.12) or "12 in 100".
2. Choose 100 people (for risks above about 2 %) or 1000 (for small risks).
3. Say what the event is, so the sentence reads well.
4. Choose people, circles or squares, and whether the coloured icons come first or are scattered.
5. Download the picture.

## What each setting does

- **Out of**: 100 icons in a 10 by 10 grid, or 1000 in a 40 by 25 grid.
- **Icons**: person shapes are read most easily in studies; circles and squares print well when small.
- **Arrange**: filled first makes counting easy; scattered shows that we cannot know in advance who will be affected.

## Worked example

Without treatment, cancer comes back within 10 years in 20 in 100 people; with treatment in 15 in 100. The array colours 20 and 15 people. The sentence reads: 5 fewer in 100, 5.0 percentage points, a 25 % relative reduction. A risk of 0.006 against 3 in 1000 on the 1000 scale shows 6 and 3 coloured icons: 3 fewer in 1000.

## FAQs

**Why not a bar chart?** Bars show the size of a difference well but hide the people who are not affected. Icon arrays show both.

**Can I use the pictures in a paper?** Yes. The SVG is vector, so it stays sharp at any size; fibub's tools are free to use.

**Is anything uploaded?** No. The picture is made in your browser.
