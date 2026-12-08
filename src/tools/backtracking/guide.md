---
name: Backtracking
num: 4395
shelf: science
code: T2095
section: discrete-maths-and-graph-theory
title: "Backtracking: n queens, knight's tour, subset sum (free)"
summary: "Watch depth-first search with pruning solve n-queens, knight's tours, subset sum and graph colouring, with the tree of tries, counters and the cases where it fails."
seoTitle: "Backtracking visualiser: n queens and knight's tour"
status: live
ads: false
order: 4395
icon: sliders
works: offline
updated: 2026-12-08
related: [sudoku-solver, sat-solver, graph-colouring, algorithm-visualiser]
sources:
  - "OEIS A000170 (number of ways of placing n non-attacking queens on an n by n board) and A002562 (the same, counting solutions that are rotations or reflections of each other once). Both tables are reproduced by this tool's own search and checked in its tests."
  - "H. C. von Warnsdorff, Des Rösselsprunges einfachste und allgemeinste Lösung (1823): the rule of moving the knight to the square with the fewest onward moves."
  - "A. J. Schwenk, Which rectangular chessboards have a knight's tour?, Mathematics Magazine 64 (1991), 325-332: the closed-tour theorem used here. A. T. Cull and J. De Curtins, Knight's tour revisited, Fibonacci Quarterly 16 (1978), 276-285: the open-tour cases. Both statements are checked by exhaustive search on small boards in the tests."
  - "D. E. Knuth, The Art of Computer Programming, volume 4B (2022), section 7.2.2 Backtrack programming: tree sizes and the counting of tries. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick puzzle" }
  - { icon: play, label: "Search" }
  - { icon: curve, label: "Tree" }
  - { icon: check, label: "Count" }
---

## What it does

Backtracking is how a computer solves a puzzle by trial and error without trying everything. It builds an answer one choice at a time, such as one queen per row. If a choice cannot possibly work, it rejects it at once, which throws away every answer that would have started that way, and it backs up to the last choice that had alternatives. This tool runs that search on four classic puzzles and draws the tree of tries, so you can see how many branches pruning removes.

The queens puzzle asks for n queens on an n by n board that do not attack each other. For 8 queens there are 92 solutions, and the search finds them all by placing only 2,056 queens, against 16.7 million boards if you tried every placement. The knight's tour asks a knight to visit every square once, and shows how a clever order (Warnsdorff's rule) beats a plain one. Subset sum and graph colouring show the same idea on numbers and maps. For puzzles solved this way see [[sudoku-solver]], for search over logical formulas see [[sat-solver]], and for the colouring side see [[graph-colouring]].

## How to use it

1. Pick an example or one of the four tabs: Queens, Knight's tour, Subset sum, Colouring.
2. Change the numbers. The search runs again at once and the counts, the board replay and the tree update.
3. Use **Next**, **Back**, the slider or **Play** to watch the search try, fail and back up. In the knight's tour, tap a square to choose the start.
4. On the Queens tab, press **Count n = 1 to 14** for the full table of solution counts.

## What each setting does

- **Prune at once / Check at the end** (queens): reject an attacked square immediately, or place all n queens anywhere and look for attacks afterwards.
- **First solution / All solutions**: stop at the first answer, or explore the whole tree and count every answer.
- **Move order** (knight): plain backtracking tries moves in a fixed order; Warnsdorff visits the square with the fewest onward moves first (and backs up if that fails); the pure version never backs up and can get stuck.
- **Closed tour**: the last square must be a knight's move from the first, forming a cycle.
- **Largest first / Prune** (subset sum): sorting big numbers first and pruning when a sum is too big, or when the remaining numbers cannot reach the target, both shrink the tree.
- **Step limit**: stops a search that is lost in a hopeless part of the tree.

## Worked example

With 4 queens the whole search places 16 queens, finds 2 solutions and rejects 44 tries on the spot. With 8 queens there are 92 solutions in a tree of 2,056 placements; only 12 are different once you may rotate or flip the board. The counts for n = 1 to 14 are 1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2,680, 14,200, 73,712 and 365,596. For the numbers 3, 34, 4, 12, 5, 2 and target 9 there are two subsets, 4 + 5 and 3 + 4 + 2. On an 8 by 8 board Warnsdorff's rule tours the board from a corner in exactly 64 steps with no backing up, while plain backtracking in a fixed order is still lost after 3 million steps.

## When it breaks

- **No solutions.** 2 queens and 3 queens have none, and the search proves it by exhausting the tree. There is no knight's tour at all on a 4 by 4 board, and no closed tour on a board with both sides odd.
- **A bad order.** Plain backtracking on 8 by 8 can spend millions of steps in a dead-end corner. Warnsdorff's rule fixes this, but without backtracking it can still get stuck, so it needs the safety net.
- **No pruning.** Checking only at the end makes the tree enormous: 7 queens becomes hundreds of thousands of tries.
- **Exponential growth.** Even pruned trees explode as the problem grows; the step limit is there to stop that.

## FAQs

**Why are there fewer solutions for 6 queens than for 5?** The counts are irregular: 10 for n = 5 and 4 for n = 6. There is no simple formula for them.

**Is Warnsdorff's rule a proof that a tour exists?** No, it is a rule of thumb. Schwenk's theorem tells you which boards have closed tours, and this tool checks small cases by exhaustive search.

**Does anything leave my device?** No. The search runs in your browser.
