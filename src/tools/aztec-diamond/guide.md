---
name: Aztec diamond
num: 4255
shelf: science
code: T1955
section: discrete-maths-and-graph-theory
title: "Aztec diamond: random domino tilings and the arctic circle (free)"
summary: "Make random domino tilings of the Aztec diamond up to order 200 by domino shuffling, see the frozen corners and the arctic circle, step through the shuffle, and count tilings of boards and mutilated chessboards."
seoTitle: "Aztec diamond domino tiling and arctic circle"
status: live
ads: false
order: 4255
icon: sliders
works: offline
updated: 2026-12-08
related: [combinatorics-calculator, catalan-objects, percolation-simulator, langtons-ant, random-walk-diffusion, integer-partitions]
sources:
  - "N. Elkies, G. Kuperberg, M. Larsen and J. Propp, Alternating-sign matrices and domino tilings, Journal of Algebraic Combinatorics 1 (1992), 111-132 and 219-234: the count 2^(n(n+1)/2) and the shuffling algorithm used here."
  - "W. Jockusch, J. Propp and P. Shor, Random domino tilings and the arctic circle theorem (1998, arXiv:math/9801068): the frozen corners and the circle of radius n over the square root of 2."
  - "P. W. Kasteleyn, The statistics of dimers on a lattice, Physica 27 (1961), 1209-1225, and H. N. V. Temperley and M. E. Fisher, Dimer problem in statistical mechanics, Philosophical Magazine 6 (1961), 1061-1063: the product formula for rectangles; the entropy per square is Catalan's constant over pi, 0.29156."
  - "Counts shown by the tool (2^6 = 64 tilings for order 3, 12,988,816 for an 8 by 8 board, 89 for 2 by 10) are checked by an independent exact count in the tool's tests, and the shuffling is tested to give every tiling of orders 2 and 3 equally often."
flow:
  - { icon: sliders, label: "Pick order" }
  - { icon: play, label: "Shuffle" }
  - { icon: eye, label: "See circle" }
  - { icon: calculator, label: "Count" }
---

## What it does

The Aztec diamond of order n is the staircase-shaped region made of 2n(n+1) unit squares: rows of 2, 4, 6 ... 2n squares, then back down. It can be covered by n(n+1) dominoes in exactly 2^(n(n+1)/2) ways, so order 3 has 64 tilings and order 10 has 2^55, about 3.6 × 10^16. This tool draws one of them chosen completely at random, up to order 200 (about 40,000 dominoes), using domino shuffling: each step turns a random tiling of order n into a random tiling of order n + 1.

The surprise is the picture. In each of the four corners the dominoes freeze into neat brickwork of a single type, while the middle stays random. The border between order and disorder is a circle, the largest circle that fits inside the diamond: the arctic circle theorem. The Boards tab counts domino tilings of ordinary rectangles, with squares you can remove, including the mutilated chessboard that cannot be tiled at all. For related counting problems see [[combinatorics-calculator]], [[catalan-objects]] and [[percolation-simulator]].

## How to use it

1. Pick an example, or set the order n between 1 and 200 with the box or slider. A new picture appears at once.
2. Press New random tiling for another sample. Colouring by four domino types shows the frozen corners; Height function shows the tiling as a landscape.
3. Press Next shuffle to build order n + 1 from the current tiling, or Play shuffles to watch the diamond grow from small to large.
4. Tap a domino to read its type and the squares it covers.
5. On the Boards tab, choose rows and columns and tap squares to remove them. The tool counts tilings exactly and says why a board has none.

## What each setting does

- **Order n**: the size of the diamond. Order n has 2n(n+1) squares.
- **Colouring**: Four domino types uses blue and orange for horizontal dominoes (north-going and south-going) and green and vermillion for vertical ones (east-going and west-going). Height function paints each square by the height of the surface that encodes the tiling (Thurston), from dark to light.
- **Random seed**: the same seed and order always give the same tiling.
- **Arctic circle**: draws the dashed circle of radius n over the square root of 2 about the centre.
- **Next shuffle**: one step of the algorithm. Pairs of dominoes that face each other are removed, every other domino slides one square in its direction, and each empty 2 by 2 block is filled with a pair of dominoes, horizontal or vertical on a fair coin flip.

## Worked example

Set n = 3. The diamond has 2 × 3 × 4 = 24 squares and 12 dominoes, and 2^6 = 64 tilings. Press New random tiling many times: each of the 64 turns up equally often (the tool's tests check this). Now set n = 200. About 21% of the dominoes lie outside the dashed circle, which is 1 − π/4 = 21.46% of the diamond's area, and they are all in frozen brickwork. On the Boards tab, an 8 × 8 board has 12,988,816 tilings, and the product formula of Kasteleyn and Temperley and Fisher gives the same number. A 2 × 10 board has 89 (a Fibonacci number). Remove two opposite corners of the 8 × 8 board and the count is 0: 30 black squares against 32 white, and every domino covers one of each.

## When it breaks

- **Unequal colours.** A region with more black than white squares has no tiling, however you try (the mutilated chessboard). So does any board with an odd number of squares. Equal numbers are necessary but not always enough, and the tool says so when the counts match but there is still no tiling.
- **Small orders look random everywhere.** The arctic circle is a statement about large n; at order 10 you cannot see the frozen zone yet.
- **Big rectangles.** The exact count is limited to boards up to 12 by 12 here; the product formula gives the same number in floating point for larger ones, but this page does not go there.
- **Only random tilings of the diamond.** Random tilings of other shapes are not made here, and the picture is one sample, not an average.

## FAQs

**Why is it called the arctic circle?** The frozen corners are like polar ice caps and the disordered middle is like open water. The boundary between them is, in the limit of large n, an exact circle.

**Are the tilings really uniform?** Yes. Each of the 2^(n(n+1)/2) tilings has the same chance. The shuffle uses n fresh fair coin flips per step in the empty blocks, and the tool's tests count every tiling of orders 2 and 3.

**Why not the square?** A square board has no frozen corners; the sharp boundary is special to the Aztec diamond's shape. The entropy per square of a large board is 0.2916, against ln 2 / 4 = 0.1733 for the diamond, because the frozen regions carry no choice.

**Does anything leave my device?** No, it all runs in your browser.
