---
name: Sudoku solver
num: 3555
shelf: everyday
code: T1455
section: random-games
title: "Sudoku solver: solve, check and make 9x9 puzzles"
summary: "Type or paste a sudoku to solve it, check your mistakes, get one logical hint, count the solutions or make a new puzzle with one answer. Runs in your browser."
seoTitle: "Sudoku solver and hint tool, free online"
status: live
ads: false
order: 3555
icon: table
works: offline
updated: 2026-12-07
related: [kaprekar-magic-square, logic-gates, times-tables-practice, backtracking, sliding-puzzles]
sources:
  - "Sudoku rules: each row, column and 3x3 box holds the numbers 1 to 9 once. Test puzzles from the well-known examples on Wikipedia's Sudoku page and Arto Inkala's published puzzle, checked 2026-12-07."
flow:
  - { icon: pencil, label: "Enter" }
  - { icon: search, label: "Hint" }
  - { icon: check, label: "Solve" }
---

## What it does

This is a 9x9 sudoku helper that works on a phone or a keyboard. Type the clues, paste an 81-character string, or let it make a new puzzle. It can then solve the grid, check your answers for mistakes, give you a single hint that explains the next logical step, and tell you whether the puzzle has one solution, several or none.

The solver uses constraint propagation with backtracking, so even very hard grids finish in a blink. New puzzles are made by removing clues from a full grid one at a time and keeping each removal only if the puzzle still has exactly one solution. If you like number patterns, try [[kaprekar-magic-square]], and for more brain-teasers see [[logic-gates]] and [[times-tables-practice]].

## How to use it

1. Leave the switch on Enter the puzzle and type the clues. Arrow keys move between cells.
2. Press Solve to fill in the rest, or Hint for one step with a reason.
3. Or press Make puzzle to get a new one, which switches to Play so the clues are locked.
4. In Play, type your answers and press Check to see red cells for anything wrong.

## What each setting does

- **Enter or Play**: Enter makes every typed number a clue. Play locks the clues and treats your numbers as answers.
- **Hint**: a naked single (only one number fits a cell) or a hidden single (a number fits only one cell in a row, column or box). If neither exists it says a guess is needed.
- **Count solutions**: says if the puzzle has one answer, more than one, or none.
- **Easy, Medium, Hard**: roughly 40, 32 or 25 clues left. Fewer clues usually means harder.
- **81 characters**: use digits 1 to 9, and 0 or a dot for an empty cell. Reading goes row by row.

## Worked example

Load 530070000600195000098000060800060003400803001700020006060000280000419005000080079. Count solutions says exactly one. Solve gives 534678912672195348198342567859761423426853791713924856961537284287419635345286179. The hint on the starting grid is always a single that matches that answer.

## FAQs

**Why does it say there is more than one solution?** A proper sudoku has exactly one. If you typed too few clues, many grids fit. Solve shows one of them.

**Why are some cells red?** Red means a number clashes with another in its row, column or box, or in Play mode that it differs from the one true solution.

**What does "guess needed" mean?** No simple single is left. Harder techniques exist, but this tool only explains the two basic ones.

**Is my puzzle sent anywhere?** No. Everything runs on your device and nothing is stored.
