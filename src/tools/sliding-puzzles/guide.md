---
name: Sliding puzzles
num: 4394
shelf: science
code: T2094
section: discrete-maths-and-graph-theory
title: "Sliding puzzles: play and solve 8 and 15 puzzles (free)"
summary: "Play the 8-puzzle and 15-puzzle, see why half of all arrangements are impossible, and solve them with breadth-first search, A* and IDA* using three heuristics."
seoTitle: "Sliding puzzle solver: 8 puzzle and 15 puzzle, free"
status: live
ads: false
order: 4394
icon: sliders
works: offline
updated: 2026-12-08
related: [algorithm-visualiser, sudoku-solver, maze-generator, graph-colouring]
sources:
  - "W. W. Johnson and W. E. Story, Notes on the 15 puzzle, American Journal of Mathematics 2 (1879), 397-404: exactly half of the arrangements can be reached, proved with the parity of permutations."
  - "R. E. Korf, Depth-first iterative-deepening: an optimal admissible tree search, Artificial Intelligence 27 (1985), 97-109: IDA* and its use on the 15-puzzle."
  - "O. Hansson, A. Mayer and M. Yung, Criticizing solutions to relaxed models yields powerful admissible heuristics, Information Sciences 63 (1992), 207-227: the linear conflict heuristic."
  - "A. Brüngger, A. Marzetta, K. Fukuda and J. Nievergelt, The parallel search bench ZRAM and its applications, Annals of Operations Research 90 (1999): an exhaustive search showing that every solvable 15-puzzle board needs at most 80 moves. The counts of 8-puzzle boards at each distance (181,440 boards, farthest 31 moves) are reproduced by this tool's own breadth-first search and match OEIS A087725. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set board" }
  - { icon: play, label: "Slide" }
  - { icon: check, label: "Solvable?" }
  - { icon: curve, label: "Solve" }
---

## What it does

A sliding puzzle is a grid of numbered tiles with one gap. You slide a tile into the gap, and the aim is to put the numbers in order. The 3 by 3 version is the 8-puzzle and the 4 by 4 version is the 15-puzzle. This tool lets you play them on any board from 2 by 2 up to 5 by 5, and answers three questions. Can this arrangement ever be solved? How does a computer find the shortest solution? And how much does a clever estimate of the remaining work help?

The answer to the first is surprising: exactly half of all arrangements are impossible, however long you try. Sam Loyd's famous 14-15 puzzle, with everything in place but two tiles swapped, was one of them. The page shows the parity count that proves it. For the second and third, it runs breadth-first search, A* and IDA* with three heuristics (misplaced tiles, Manhattan distance and linear conflict), counts the positions each one looks at, and replays the solution move by move. For other searching puzzles see [[sudoku-solver]], for search on graphs see [[algorithm-visualiser]], and for paths through grids see [[maze-generator]].

## How to use it

1. Pick an example, press **Shuffle** for a random solvable board, or type your own arrangement row by row (0 or _ for the gap).
2. Tap tiles next to the gap to slide them. The panel below tells you at once whether the board can be solved and why.
3. Pick a method and press **Solve**, then step or play through the shortest solution. Press **Compare all methods** to see all six side by side.
4. Press **Count them** to chart how many 8-puzzle boards lie at each distance from solved.

## What each setting does

- **Swap two tiles** always turns a solvable board into an impossible one, and back.
- **Inversions** count pairs of tiles that are in the wrong order. On an odd-width board the inversion count must be even. On an even-width board, inversions plus the gap's row (counted from the bottom) must be odd.
- **Misplaced tiles** counts tiles not at home. **Manhattan distance** adds up how many rows and columns each tile is from home. **Linear conflict** adds 2 whenever two tiles are in their home row (or column) but in the wrong order, because one must step out of the way. All three never overestimate, so A* and IDA* still find a shortest solution.
- **Search limit** stops a method that is taking too long and says so.

## Worked example

Take the hardest 8-puzzle board, `8 6 7 / 2 5 4 / 3 _ 1`. Every method finds a 31-move solution, the longest any 8-puzzle board needs; only two boards are that far away. Breadth-first search looks at 181,438 boards, A* with misplaced tiles 121,527, A* with Manhattan distance 6,752 and A* with linear conflict 3,830. On a 44-move 15-puzzle, A* with misplaced tiles gives up at 250,000 boards while IDA* with linear conflict finishes in about 43,000 positions. Sam Loyd's board has 1 inversion and the gap on the bottom row, so inversions plus row is 2, even, and the board cannot be solved.

## When it breaks

- **The 14-15 swap and any odd permutation.** Each slide is an even change to the arrangement, so a single swap can never be undone. The tool shows the parity proof and refuses to search.
- **Weak estimates.** Misplaced tiles tells good boards from bad ones poorly, so on hard 15-puzzles A* explodes in time and memory and hits the limit.
- **Big boards.** The 15-puzzle has about 10.5 trillion reachable boards, so breadth-first search is skipped there. Brüngger and colleagues showed in 1999 that every solvable 15-puzzle board needs 80 moves or fewer, but finding such a board's best solution can take far longer than this page's limits allow.

## FAQs

**Why exactly half?** There are (mn)! arrangements, and the slides reach only those with the right parity: (mn)!/2. For the 8-puzzle that is 181,440 of 362,880.

**Is the solution really the shortest?** Yes for every method here, because the estimates never overestimate. They all return the same length.

**Does anything leave my device?** No. The search runs in your browser.
