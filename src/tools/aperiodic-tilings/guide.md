---
name: Aperiodic tilings
num: 3440
shelf: science
code: T1373
section: geometry-and-topology
title: "Aperiodic tilings: Penrose, Ammann-Beenker, the hat monotile and Fibonacci chains (free)"
summary: "Build Penrose tilings by pentagrid and by inflation, Ammann-Beenker tilings, patches of the 2023 hat monotile and Fibonacci chains, count tiles against the golden ratio, and see the diffraction patterns with 8-fold and 10-fold symmetry."
seoTitle: "Aperiodic tilings: Penrose, Ammann-Beenker and hat monotile"
status: live
ads: false
order: 3440
icon: star
works: offline
updated: 2026-12-07
related: [poincare-disk, fourier-visualiser, exotic-algebra, number-patterns, equation-atlas, four-d-viewer, continued-fractions, wallpaper-symmetry, polyominoes]
sources:
  - "Penrose tilings by the multigrid (pentagrid) method: N. G. de Bruijn (1981), Algebraic theory of Penrose's non-periodic tilings of the plane, Indagationes Mathematicae 84. Inflation of Robinson triangles: R. Penrose and R. M. Robinson; Ammann-Beenker tiling: R. Ammann, F. P. M. Beenker (1982) Algebraic theory of non-periodic tilings of the plane by two simple building blocks."
  - "The hat: D. Smith, J. S. Myers, C. S. Kaplan and C. Goodman-Strauss (2023), An aperiodic monotile, arXiv:2303.10798 (a 13-sided polykite of 8 kites). The patches on this page are found by a computer search of the kite grid, not copied from the paper."
  - "Checked in tests/eqviz2/aperiodic-tilings.mjs: thick : thin tends to the golden ratio (1.618), rhombi : squares to the square root of 2, corner angles add to 360 degrees at every inner corner, hat area 8 kites of area the square root of 3, and equal heights of Bragg peaks turned by 72 degrees."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Zoom in" }
  - { icon: check, label: "Count" }
  - { icon: target, label: "Break it" }
---

## What it does

A tiling is aperiodic when it covers the plane with no gaps and never repeats by sliding. This tool builds the famous examples and measures them. You can make a Penrose tiling in two ways: from a pentagrid of five families of lines, where every crossing becomes a rhombus, or by inflation, where ten triangles round a point are cut into smaller and smaller ones. You can also draw an Ammann-Beenker tiling (squares and rhombi with eight-fold symmetry), a patch of the 2023 hat monotile (one 13-sided shape that tiles only without repeating), and a Fibonacci chain, which is the same idea in one dimension.

Each tiling comes with numbers you can check: the ratio of thick to thin Penrose rhombi tends to the golden ratio 1.618, rhombi to squares in the Ammann-Beenker tiling tends to the square root of 2, and the angles at every corner add up to exactly 360 degrees. A diffraction pattern shows what an X-ray beam would see if the corners were atoms: sharp spots with ten-fold or eight-fold symmetry, which no ordinary crystal can have. That was the surprise of the 1984 quasicrystal discovery. For the hyperbolic side of tilings see the [[poincare-disk]], and for the spectrum behind diffraction the [[fourier-visualiser]].

## How to use it

1. Choose a tiling. The line under the list says what to look for.
2. Drag to move and scroll or pinch to zoom. Reset view brings the patch back.
3. Press New random patch to slide the grid offsets, which gives a different part of the same tiling family.
4. Read the numbers card: counts, ratios and the corner check.
5. Download a PNG or an SVG (the SVG is good for printing or laser cutting).

## What each setting does

- **Size**: the radius of the patch, in tile edges.
- **Inflations**: how many times the ten starting triangles are cut up (each step multiplies the count by about 2.618, the square of the golden ratio).
- **Offsets add up to 0**: a pentagrid gives a true Penrose tiling only when the five offsets add up to a whole number. Untick it to see what changes.
- **Show the grid lines**: draws the pentagrid or four-grid itself, so you see which crossing made which tile.
- **Allow reflected hats**: the hat patch uses some hats turned over. Without them the search finds no cover of a larger disc.
- **Show the 8 kites**: the hat is made of 8 kite shapes, each with sides 1 and the square root of 3.

## Worked example

Choose the Penrose tiling by inflation and set Inflations to 5. There are 10, then 20, 50, 130, 340 and 890 triangles, and in the last step the counts of the two kinds are 340 acute and 550 obtuse (the matrix [[1,1],[1,2]] applied five times to 10 acute triangles). The thick : thin ratio is 550/340 = 1.6176, the golden ratio 1.6180 to three digits. The total area stays 2.939 = 10 x half of sin 36 degrees, because inflation only cuts triangles. Now try the pentagrid with size 11: the angles at every inner corner add up to 360 degrees, and corners have 3, 4, 5, 6 or 7 edges.

## FAQs

**Are these real Penrose tilings?** Yes when the offsets add up to 0 (the default). The inflation tiling and the pentagrid tiling are the same family; this page checks both numerically.

**Where does the hat patch come from?** The hat shape is the polygon from the 2023 paper. The patch is found by an exact search that fits hats (and their mirror images) onto the grid of kites, so it is a legal patch but not the paper's hierarchy of metatiles.

**Why does the hat need reflections?** The search shows it: a disc of radius 5 cannot be covered without turned-over hats. Roughly one hat in seven is reflected in the patches found.

**What is left out?** The spectre tile, three-dimensional quasicrystals and the matching rules (arrows) that force Penrose tilings. Nothing leaves your browser.
