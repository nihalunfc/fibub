---
name: Polyominoes
num: 4359
shelf: science
code: T2059
section: discrete-maths-and-graph-theory
title: "Polyominoes: count, draw and tile shapes made of n squares"
summary: "Count and draw every polyomino up to 10 squares (fixed, one-sided and free), see symmetry, holes and which shapes tile the plane, and solve pentomino tilings by exact cover, or place pieces yourself."
seoTitle: "Polyominoes: counts, pentomino tilings and puzzles"
status: live
ads: false
order: 4359
icon: sliders
works: offline
updated: 2026-12-08
related: [catalan-objects, burnside-counting, aperiodic-tilings, graph-colouring, number-patterns, integer-partitions]
sources:
  - "Counts of polyominoes: OEIS A001168 (fixed), A000988 (one-sided), A000105 (free) and A001419 (free, without holes). This page counts them itself with Redelmeier's algorithm (D. H. Redelmeier, Counting polyominoes: yet another attack, Discrete Mathematics 36, 1981, 191-203) and shows whether its numbers match."
  - "Growth constant: I. Jensen, Enumerations of lattice animals and trees, Journal of Statistical Physics 102 (2001) and I. Jensen, Counting polyominoes: a parallel implementation for cluster computing (2003): lambda is about 4.0626. Klarner (1967) proved that the limit of a(n)^(1/n) exists."
  - "Exact cover: D. E. Knuth, Dancing Links, in Millennial Perspectives in Computer Science (2000), 187-214 (Algorithm X). Pentomino rectangle counts (6 by 10: 2,339; 5 by 12: 1,010; 4 by 15: 368; 3 by 20: 2) are the standard published values; this page recomputes them."
  - "T-tetromino rectangles: D. W. Walkup, Covering a rectangle with T-tetrominoes, American Mathematical Monthly 72 (1965), 986-988. Tiling by translation: D. Beauquier and M. Nivat, On translating one polyomino to tile the plane, Discrete and Computational Geometry 6 (1991), 575-592."
flow:
  - { icon: sliders, label: "Pick n" }
  - { icon: curve, label: "Browse" }
  - { icon: pencil, label: "Tile a box" }
  - { icon: check, label: "Count" }
---

## What it does

A polyomino is a shape made of n unit squares joined edge to edge: two squares make the domino, three make the two trominoes, four make the five tetrominoes of the game Tetris, and five make the twelve pentominoes. This page enumerates all of them up to ten squares, draws them in a gallery, and tells you what is special about each: how many different ways it can lie flat, what symmetry it has, whether it wraps around a hole, and whether copies of it slid across the plane without turning can cover the whole plane.

There are three honest ways to count them. **Fixed** polyominoes count every orientation separately (no turning, no flipping); **one-sided** polyominoes may be turned but not flipped over, so an L and its mirror image are different; **free** polyominoes may be turned and flipped. For 4 squares the counts are 19, 7 and 5. There is no formula for any of the three: the numbers are found by exhaustive counting, and the work grows by about a factor 4 for every extra square. The second half of the page is a puzzle workbench: choose a box and a set of pieces, place pieces yourself, or let an exact-cover search (Knuth's Algorithm X with dancing links) find one tiling, step through more, or count them all. To go on, see [[catalan-objects]] for other counted shapes, [[burnside-counting]] for counting things up to symmetry, and [[aperiodic-tilings]] for tilings that never repeat.

## How to use it

1. Move the size slider and pick Free, One-sided or Fixed. The table shows all three counts for every size so far, a check against the published numbers, and the ratio of each fixed count to the one before.
2. Tap a shape in the gallery. Below it you see every orientation, its symmetry, whether it has a hole, and (if copies slide together to tile the plane) a picture of that tiling.
3. In the puzzle card choose a box (width and height), a piece set, and whether each piece may be used once or as often as you like. "Choose pieces" lets you add or take away individual pieces.
4. Place pieces by hand: pick one from the row, turn or flip it, tap the board. Tap a placed piece to take it back. Switch to "Edit board" to cut squares out.
5. Press "Show a solution" (the search works around any pieces you placed), "Next solution" for another, or "Count all solutions". Stop ends a long count.

## What each setting does

- **Free, One-sided, Fixed**: which kind of equality counts as "the same shape". The gallery shows one picture per class.
- **Orange and red shapes**: orange shapes have a mirror line or a turn symmetry; red shapes have a hole.
- **Slides to tile the plane**: whether copies moved only by sliding (no turning, no flipping) can cover the plane with no gaps. The page tests every lattice of translations, which is complete for this question (Beauquier and Nivat). Many shapes that fail still tile when you may turn them: the F, T and U pentominoes do. No general test is known for that wider question.
- **Use any piece as many times as I like**: switches from "each chosen piece exactly once" to "any mix of the chosen pieces".
- **Turned or flipped board counts as the same**: the number of solutions that remain when rotating or mirroring the whole board is not a new solution. For the 6 by 10 box the 9,356 solutions fall into 2,339 such classes.
- **Colouring check**: colour the board like a chessboard. A piece covers two more squares of one colour than the other only if its own shape is lopsided in that way; if the pieces cannot make the board's imbalance, no tiling exists. It can only prove "impossible", never "possible".

## Worked example

Take the 12 pentominoes and the 6 by 10 box. The pieces hold 12 × 5 = 60 squares and the box holds 60, so the areas agree. The search finds 9,356 tilings; turning the box half way round or flipping it gives the same tiling in a new position, so there are 2,339 genuinely different ones. In a 3 by 20 box only 2 remain, in 4 by 15 there are 368, and in 5 by 12 there are 1,010. Cut the middle 2 by 2 out of an 8 by 8 board and the 12 pentominoes cover the other 60 squares in 520 ways, or 65 up to turning and flipping.

For the counts, n = 7 has 760 fixed, 196 one-sided and 108 free polyominoes, and exactly one of the 108 has a hole. Successive fixed counts grow by 3.0, 3.5, 3.5, 3.6 and 3.7 times, climbing towards the limit λ ≈ 4.06.

## When things go wrong

- **A piece missing**: take the X pentomino out of the 6 by 10 puzzle and the pieces hold 55 squares for 60. No search is needed: the areas do not match.
- **The mutilated chessboard**: cut two opposite corners off an 8 by 8 board and try to cover it with dominoes. Each domino covers one black and one white square, but the corners are the same colour, so the board has 30 of one and 32 of the other and no tiling exists.
- **Colouring is not enough**: 4 by 6 passes the colouring check for T-tetrominoes but cannot be tiled by them (Walkup showed a rectangle needs both sides divisible by 4); the exact-cover search proves it.
- **A hole**: a shape with a hole can never tile the plane, because the hole could only be filled by a copy and every copy is bigger than the hole.
- **Exhaustive counting is exponential**: the search for n = 10 visits several times more cases than n = 9. Beyond about n = 20 even the best programs stop; this page stops at 10 and says so.

## FAQs

**Why are there three counts?** Because "the same shape" has three reasonable meanings. A Tetris player cannot flip a piece (one-sided), a puzzle maker can pick a piece up and turn it over (free), and a computer enumerating squares on a grid has no turning at all (fixed).

**Is the limit λ ≈ 4.06 proved?** Klarner proved that the growth rate exists, and proved bounds (it is between 3.98 and about 4.65). The decimal value 4.0626 comes from heavy numerical series work by Jensen and is not proved.

**Why does the 6 by 10 count say 2,339 when I see 9,356?** 9,356 counts the box in all its positions. Rotating the box by half a turn, or flipping it either way, gives four views of the same tiling, so 9,356 / 4 = 2,339 different tilings. No pentomino tiling of this box has any symmetry of its own.

**What does the search do?** It is an exact-cover problem: every square must be covered exactly once and every piece used exactly once. The solver always works on the square that has the fewest choices, tries each piece there, removes everything it conflicts with, and backs up when stuck. Knuth's dancing links make the removing and restoring cheap.

**Can it solve my own shapes?** Pieces up to 6 squares can be chosen (all 56 free shapes of 1 to 6 squares). For other sets, use the puzzle with any mix of those pieces.
