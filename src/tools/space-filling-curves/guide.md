---
name: Space-filling curves
num: 4353
shelf: science
code: T2053
section: geometry-and-topology
title: "Space-filling curves: Hilbert, Peano, Moore, Z-order, Sierpinski and Gosper"
summary: "Draw Hilbert, Peano, Moore, Z-order, Sierpinski and Gosper curves to any order, turn a position into a cell and back, compare how well each keeps neighbours close, and unfold a picture along the curve."
seoTitle: "Space-filling curves: Hilbert, Peano, Z-order visualiser"
status: live
ads: false
order: 4353
icon: sliders
works: offline
updated: 2026-12-08
related: [l-systems, spatial-trees, fractal-explorer, dithering, image-fourier]
sources:
  - "G. Peano, Sur une courbe, qui remplit toute une aire plane, Mathematische Annalen 36 (1890), 157-160. D. Hilbert, Ueber die stetige Abbildung einer Linie auf ein Flaechenstueck, Mathematische Annalen 38 (1891), 459-460. W. Sierpinski, Sur une nouvelle courbe continue qui remplit toute une aire plane, Bulletin de l'Academie des Sciences de Cracovie A (1912), 462-478."
  - "E. H. Moore, On certain crinkly curves, Transactions of the American Mathematical Society 1 (1900), 72-90. E. Netto, Beitrag zur Mannigfaltigkeitslehre, Journal fuer die reine und angewandte Mathematik 86 (1879), 263-268 (no continuous one-to-one map from a line onto a square). G. M. Morton, A computer oriented geodetic data base and a new technique in file sequencing, IBM report (1966)."
  - "B. Moon, H. V. Jagadish, C. Faloutsos and J. H. Saltz, Analysis of the clustering properties of the Hilbert space-filling curve, IEEE Transactions on Knowledge and Data Engineering 13 (2001), 124-141: the average number of runs for a box. B. Mandelbrot, The Fractal Geometry of Nature (1982), for the Gosper curve; its edge has dimension 2 ln 3 / ln 7, about 1.129. The Hilbert position and cell maps follow the standard bit-by-bit method; the Peano, Moore, Sierpinski and Gosper constructions are checked in tests/eqviz2/space-filling-curves.mjs."
flow:
  - { icon: sliders, label: "Pick a curve" }
  - { icon: curve, label: "Watch it" }
  - { icon: pencil, label: "Map to cell" }
  - { icon: check, label: "Compare" }
---

## What it does

A space-filling curve is a single unbroken line that, in the limit, passes through every point of a square. The drawings you see are the steps on the way: at order 1 the curve visits four cells, at order 2 sixteen, and each new order splits every cell into four (nine for Peano) and threads the line through the smaller cells. This page draws the Hilbert, Moore, Peano, Z-order (Morton), row-by-row, Sierpinski and Gosper curves to the order you choose, animates the path from start to end and colours it by position so you can see which parts of the line are near each other on the square.

Why bother? Because a line is easy to store, sort and index and a square is not. Put the cells of an image or a map in curve order and cells that are close on the square tend to be close in the list, which helps with caches, databases, map tiles and compressing images. For related ideas see [[l-systems]], which draws the Gosper and Hilbert curves by rewriting rules, [[spatial-trees]], which index the plane another way, and [[dithering]], which also walks across pixels in clever orders.

## How to use it

1. Pick a ready-made example or choose a curve and slide the order. Press Play to watch the curve grow, or drag "Drawn so far".
2. Tap the picture to read the position and cell under your finger. Red lines are jumps, steps longer than one cell.
3. In "From position to cell, and back" type a position to get its cell, or a cell to get its position. For the Hilbert and Z-order curves the page also shows the binary digits.
4. In the locality card change the box size and compare how many separate runs of positions each curve needs.
5. Unfold one of the pictures, or one of your own (it never leaves your device), and compare how smooth each strip is.
6. In the last card pick a point and see where in the list the cells around it sit.
7. Download the picture as a PNG.

## What each setting does

- **Curve**: Hilbert and Moore (a closed loop of four Hilbert curves) double the grid each order; Peano triples it; Z-order interleaves the bits of x and y; Row by row is the ordinary scan order, shown for comparison; Sierpinski and Gosper are built from triangles and hexagons rather than a grid.
- **Order**: how many times the cells have been split. The number of cells grows by 4 (or 9) each order, while the path length doubles (Hilbert) or triples (Peano).
- **Colour by position**: dark purple at the start through green to yellow at the end. **Mark jumps** shows in red any step longer than one cell.
- **Dimension**: from the number of steps and the step size at this order and the one below. It is 2 for all of them: a curve that fills an area has dimension 2 although a line has dimension 1.

## Worked example

On the order-4 Hilbert curve (16 by 16 cells), position 100 is cell (4, 14), and cell (5, 10) is position 119. The path has 256 points and its length is 255 steps of 1/16, which is 15.94 times the width of the square: each order doubles it, so the length of the limit curve is infinite although it stays inside a square of side 1. For the same 16 by 16 grid the Z-order path has 31 jumps and its longest step is 15 times the shortest.

Locality, measured on a 64 by 64 grid: for positions 16 apart, Hilbert cells are on average 4.3 cells apart and Z-order cells 6.2. A box 8 cells wide and 8 tall breaks into about 7.9 runs on the Hilbert curve (Moon and others found the average is about the side length), 14 on Z-order and exactly 8 row by row. But a 2 wide, 32 tall box needs 32 runs row by row and about 17 on Hilbert, while the same box lying on its side needs only 2 row by row: Hilbert treats both alike.

## What goes wrong

- **Z-order is not continuous**: after each block it leaps across the square. In the limit nearby points can have very different positions, so it is not a true curve. It is popular anyway because computing it is a few bit operations.
- **No curve that fills the square is one-to-one**: Netto proved in 1879 that a continuous one-to-one map from a line onto a square cannot exist. The last card shows the Hilbert curve reaching the centre at three separate places, about 1/6, 1/2 and 5/6 of the way along.
- **Continuous but never smooth**: the distance between points k steps apart grows like the square root of k, not like k, so the quotient that would be a slope grows without limit as the steps shrink. The limit curve has no tangent anywhere.
- **Row by row** keeps neighbours in a row close and neighbours in a column a whole row apart.

This page draws finite orders only, up to the sizes that stay quick on a phone. It does not draw the three-dimensional curves or the Lebesgue curve, and the Gosper dimension is an estimate that approaches 2 slowly.

## FAQs

**Which curve is best?** For keeping neighbours close, Hilbert is the usual choice. For speed of calculation, Z-order. Moore is Hilbert when you need a closed loop.

**Where are these used?** Spatial databases and map tiles (S2 and Z-order keys), cache-friendly image and matrix layouts, texture storage on graphics chips, and ordering points for the [[travelling-salesman]] problem.

**Why is the dimension 2 if it is a line?** The curve at order k has 4^k cells of size 2^-k, and the limit covers the whole square, whose dimension is 2. The line is thin only at each finite order.

**Does it send my picture anywhere?** No. The picture is read in your browser and used only for the strips.
