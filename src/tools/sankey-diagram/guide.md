---
name: Sankey diagram
num: 3720
shelf: science
code: T1590
section: figures-and-data-presentation
title: "Sankey diagram maker: flows from a table, SVG, PNG and PDF (free)"
summary: "Turn rows of source, target and value into a layered Sankey diagram with node and link colours, value labels and journal or slide sizes. Download SVG, PNG or PDF. Loops are detected and explained."
seoTitle: "Sankey Diagram Maker (Free, SVG, PNG and PDF)"
seoDescription: "Make a Sankey diagram from rows of source, target and value, with colours, labels, journal sizes and SVG, PNG or PDF download. Free, in your browser."
status: live
ads: false
order: 3707
icon: chart
works: offline
updated: 2026-12-08
related: [plot-maker, flowchart-maker, prisma-flow-diagram, polar-plot]
sources:
  - "Layout idea: the node-column and iterative relaxation approach of d3-sankey (Mike Bostock, BSD licence), written again from scratch for fibub and checked against it. Example data made up."
flow:
  - { icon: table, label: "Your flows" }
  - { icon: sliders, label: "Colours" }
  - { icon: chart, label: "Diagram" }
  - { icon: download, label: "SVG/PNG/PDF" }
---

## What it does

A Sankey diagram shows how a quantity splits and merges as it moves through stages: money from funders to projects to results, patients from referral to outcome, energy from sources to uses. Each node is a block as tall as its total flow, and each ribbon between blocks is as wide as the amount it carries, so the biggest flows are visible at once.

Paste one flow per row (source, target, value) and the tool places the nodes in columns, spreads them vertically so ribbons cross as little as possible, and draws the diagram. If your rows contain a loop (A flows to B, B back to A), it names the loop and tells you how to fix it, because a Sankey diagram needs flows that only move forward. Use [[plot-maker]] for ordinary charts, [[flowchart-maker]] for process diagrams without amounts, and [[prisma-flow-diagram]] for study-selection flows.

## How to use it

1. Paste rows or open a CSV or Excel file. The first three columns are source, target and value. A header row is fine.
2. Choose a **size**: slide, journal one column (85 mm), one and a half columns (114 mm), two columns (180 mm), square or report. The text size follows the size; change it if you need to.
3. Pick the node and link colours, the opacity of the ribbons, and whether to show values.
4. Download **SVG** or **PDF** (vector, sharp at any size, editable in Illustrator or Inkscape) or **PNG** at 150, 300 or 600 dpi.

## What each setting does

- **Node colours**: one colour per node, by column, or all the same. Choose colours for some nodes by listing them as "Name, #hex".
- **Link colours**: ribbons take the colour of their source or target node, or are grey.
- **Columns**: "Spread to the last column" moves nodes that have no outflow to the right edge (like d3-sankey's default); "left" keeps each node as close to the start as it can be; "right" as close to the end.
- **Order in a column**: the order of your data, or largest first.
- **Value labels** show each node's total (the larger of what comes in and what goes out), with an optional unit.

## Worked example (made-up data)

Three funders give 730 (Government), 440 (Charity) and 240 (Industry) million to three programmes (Biology 600, Physics 460, Medicine 350), which produce Papers (850), Patents (310) and Training (250). The diagram has 9 nodes, 15 flows and 3 columns. On a 400-unit-high frame the scale is 380 / 1,410 = 0.2695 per million, so Government is 196.7 units tall and Papers 229.1: the same sizes d3-sankey gives. A row such as "Papers, Government, 5" would close a loop (Government → Biology → Papers → Government) and the tool would say so.

## How it was checked

Columns, node values, node heights (value times one common scale) and node x positions equal those of d3-sankey on the example. The vertical arrangement comes from our own relaxation, so it differs from d3's in detail; it is checked to keep every node inside the frame, apart by the padding, and every ribbon inside its nodes.

## Frequently asked questions

**Why does the tool refuse my data?** Probably a loop. The message lists the rows in the loop; remove or reverse one.

**Do the ribbons into a node add up to its size?** The node is as tall as the larger of its in and out totals. If they differ, the ribbons fill only part of the node, which is the honest picture of a leak or a source.

**Can I use it in a paper?** Yes: pick a journal width, set the text to the journal's size, and download SVG or PDF.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
