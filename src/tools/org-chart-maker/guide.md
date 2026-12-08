---
name: Org chart maker
num: 3255
shelf: documents
code: T1236
section: templates
title: "Org chart maker: make an organization chart from a list of names"
summary: "Paste Name, Title, Manager lines or an indented list and get a tidy organization chart, coloured by team, to download as PNG, SVG or PDF."
status: live
ads: false
order: 3255
icon: table
works: offline
updated: 2026-12-05
related: [gantt-chart, resume-builder, planner, family-tree-maker]
sources:
  - "Layout and drawing are fibub's own. Nothing here depends on an official source."
flow:
  - { icon: pencil, label: "Paste list" }
  - { icon: table, label: "Chart" }
  - { icon: sliders, label: "Colours" }
  - { icon: download, label: "Download" }
---

## What it does

An org chart shows who reports to whom. Most tools for making one want a sign-up, a drag-and-drop canvas or a subscription. This one needs only a list: type or paste one person per line as Name, Title, Manager (and, if you like, Team) and the chart appears straight away, laid out as a tree with each manager centred above the people who report to them.

People are coloured by team, with a key at the bottom, so you can see departments at a glance. You can also write an indented list instead, with each level indented more than its manager. Download the finished chart as an SVG for editing in a design tool, a PNG for a slide, or a PDF to print. For a plan with dates try the [[gantt-chart]]; for the person's own page see the [[resume-builder]]; to organise the work itself use the [[planner]].

## How to use it

1. Type or paste your list. A spreadsheet paste works: columns separated by tabs are read as Name, Title, Manager, Team.
2. Leave the manager empty for the top person. More than one top person draws several trees side by side.
3. Tick or untick "Colour by team".
4. Check the warnings (for example a manager who is not in the list), then download.

## What each setting does

- **Manager column**: matched to a person's name, ignoring upper and lower case. Spell it the same way.
- **Team column**: optional. Without it, people are coloured by the branch under the top person.
- **Indented list**: use spaces, tabs or "-" bullets; each deeper indent is one level down.
- **Colour by team**: off draws plain black and white boxes, better for printing.

## Worked example

Six lines, one CEO (Ana Lee), two heads reporting to her (Bo Chen in engineering and Cy Diaz in finance) and three people below them, give a chart of 6 boxes on 3 levels with 3 teams. The CEO is centred above the two heads, and each head above their own people. Long names and titles are shortened in the box; point at a box to see the full text.

## FAQs

**What if two people have the same name?** Managers are matched to the first one, and a warning tells you. Add a middle initial to tell them apart.

**How many people can it draw?** Up to 500. For a bigger company chart each department separately.

**Does anything leave my device?** No. The chart is drawn on the page, nothing is uploaded and nothing is stored.

**Can I edit the PNG?** Download the SVG instead; it opens in most design tools with the text editable.
