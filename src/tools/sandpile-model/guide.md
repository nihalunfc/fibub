---
name: Sandpile model
num: 3923
shelf: science
code: T1599
section: applied-mathematics
title: "Sandpile model: avalanches, power laws and the identity pile of the abelian sandpile (free)"
summary: "Drop grains on a grid and watch the abelian sandpile topple: avalanche sizes on a log-log chart, the pattern from 2^k grains at one site, the fractal identity pile of an N by N grid, and a demo that toppling order does not matter. Runs in your browser."
status: live
ads: false
order: 3923
icon: chart
works: offline
updated: 2026-12-08
related: [percolation-simulator, cellular-automata, chaos-explorer, fractal-explorer, random-walk-diffusion, langtons-ant]
sources:
  - "Model: Bak, Tang and Wiesenfeld, Self-organized criticality, Physical Review Letters 59 (1987); Dhar, Self-organized critical state of sandpile automaton models, Physical Review Letters 64 (1990) for the abelian property, recurrent piles, the identity recipe and the burning test."
  - "Checks: the number of reachable piles on an n by n grid equals the number of spanning trees of the grid with a sink (OEIS A007341: 4, 192, 100352, 557568000 for n = 1 to 4); the 3 by 3 identity 212/101/212; the mean density tends to 17/8 (Priezzhev 1994). Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick pile" }
  - { icon: play, label: "Drop grains" }
  - { icon: chart, label: "Read chart" }
---

## What it does

The sandpile is the simplest picture of a system that organises itself into a critical state. Grains of sand fall one at a time on a square grid. Any site that holds 4 or more grains topples: it hands one grain to each of its four neighbours and keeps the rest. Those neighbours may now be too full and topple too, so one grain can set off a chain, an avalanche. Grains pushed over the edge are lost. Bak, Tang and Wiesenfeld introduced this model in 1987 to explain why earthquakes, forest fires and many other things show events of every size with no typical scale.

This tool lets you see four things. **Random grains** shows the avalanche sizes on a log-log chart: after a warm-up they fall roughly on a straight line, a power law. **Grains at one site** settles 2^k grains (up to 16 384) dropped on one place and shows the symmetric pattern that appears. **Identity element** shows the one pile that does nothing when added to any reachable pile, a fractal mosaic found with Dhar's recipe. **Abelian property** topples the same random pile in two very different orders and shows that the result is identical. If you want to follow the percolation side of critical systems, try [[percolation-simulator]]; for other grid rules see [[cellular-automata]], and [[fractal-explorer]] for fractal patterns made another way.

## How to use it

1. Pick an example. Each one explains in a line what you are about to see.
2. In the random mode press **Run** (or **Drop 1 grain**), or tap the grid to drop a grain exactly where you tap. The first thousands of grains are a warm-up; then the chart fills in.
3. Switch the chart between **Topplings** (every toppling counts) and **Sites touched** (each site counts once per avalanche).
4. In the other modes slide the size or the exponent k; tap any site to read how many grains it holds.
5. Download the picture as a PNG, or the avalanche sizes (or the grid) as a CSV file.

## What each setting does

- **Grid size**: the grid is this many sites on each side. A bigger grid has longer avalanches and a longer straight stretch on the chart, but runs slower.
- **Edges**: open edges let grains fall off, which is what makes a steady state possible. Closed walls keep every grain, so the pile eventually cannot settle (a deliberate "broken" case).
- **Speed**: how many grains to drop per screen frame; the tool also stops each frame after about 14 milliseconds so the page stays responsive.
- **k**: with k the pile starts with 2^k grains at the middle site. The width of the settled pattern grows like the square root of the number of grains.

## Worked example

Choose **Four grains at one site**. The middle site holds 4 grains, so it topples once: it gives one grain to each neighbour and keeps 0. The result is a plus of four single grains, and the grains are all still there (4 in, 4 on the grid). Now choose **2^10 grains**: 1024 grains settle into a pattern about 24 sites wide, with the same shape every time because nothing random is involved. Finally choose **Identity element, 3 by 3**: the pile is 2 1 2 / 1 0 1 / 2 1 2, and the page confirms that adding it to itself gives itself. The number of piles that can be reached again and again on a 3 by 3 grid is 100 352, the number of spanning trees of the grid with a sink, which the tool lists next to the check.

## Where it breaks

- **A tiny grid** (8 by 8) has no room for a power law: the biggest avalanche is at most 64 sites, so the chart bends down at once. Real power laws are only seen over the range between the smallest event and the system size.
- **The all-3 pile** is the fullest stable pile. One grain on it topples every site. Self-organisation never leaves the pile there; the steady state holds about 2.1 grains per site.
- **Closed walls** never let a grain out, so the pile eventually holds too much and one avalanche never ends. The tool stops it at 200 000 topplings and shows the unstable sites in red.

## FAQs

**Is the power law exact?** The fitted slope on a few thousand grains is a rough guide. Large simulations on grids with thousands of sites on a side give an exponent of about 1.0 to 1.3 depending on whether you count topplings, sites, or time, and theorists still discuss the exact value. On small grids the line bends over because of the edge.

**Why is the final pile the same whichever site topples first?** Toppling one site never stops another site from toppling later; it can only make it more likely. So every order ends in the same pile, and every site topples the same number of times. This is the abelian property, and it is what makes the identity element and the group structure possible.

**What are the colours?** Dark blue is an empty site, grey-blue 1 grain, khaki 2 grains and yellow 3 grains. Red marks an unstable site with 4 or more grains, which you only see when an avalanche was cut off.

**What does this not do?** Only the square grid with the usual threshold of 4 is covered, not other lattices, random thresholds or the Manna model. Nothing is uploaded; everything runs in your browser and works offline once loaded.
