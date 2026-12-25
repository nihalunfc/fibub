---
name: Maze generator
num: 3716
shelf: everyday
code: T1586
section: random-games
title: "Maze generator: make, solve and print mazes"
summary: "Make a rectangular maze of any size from a seed, show or hide the solution, download it as a PNG or print it for kids, classrooms and puzzle pages."
status: live
ads: false
order: 3716
icon: target
works: offline
updated: 2026-12-08
related: [word-search-maker, sudoku-solver, crossword-maker]
sources:
  - "Maze algorithms: randomised depth-first search (the recursive backtracker) and randomised Prim's algorithm, as described in Jamis Buck's Mazes for Programmers and the Wikipedia article Maze generation algorithm (checked 2026-12-07)."
  - "Solving: breadth-first search finds the shortest route. Seeded random numbers use the mulberry32 generator. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Choose size" }
  - { icon: play, label: "Make" }
  - { icon: download, label: "Print, save" }
---

## What it does

The maze generator draws a rectangular maze that always has exactly one route from the green dot at the top left to the red square at the bottom right. Pick an easy, medium, hard or expert level, or set your own width and height, and the maze appears straight away. Show the solution to check it or to make an answer sheet, then download the maze as a PNG or print it.

Every maze comes from a seed, a short word that decides how the maze turns out. The seed is shown above the maze. Type the same seed with the same size and method and you get the same maze back, so you can share a seed with a friend or a class. Looking for more puzzles? Try [[word-search-maker]], [[sudoku-solver]] or [[crossword-maker]].

## How to use it

1. Choose a level, or type a width and height in cells.
2. Pick a method. Backtracker makes long winding paths. Prim makes many short dead ends, which can feel harder.
3. Press New maze for a different one, or type your own seed.
4. Tick Show solution to see the shortest route in red.
5. Press Download PNG to save the picture, or Print to print only the maze.

## What each setting does

- **Level**: sets the size and method together. Easy is 10 by 10, medium 20 by 20, hard 35 by 35 and expert 50 by 50. Changing the size by hand switches to Custom.
- **Seed**: the same seed, size and method always give the same maze.
- **Method**: how the maze is grown. Both make perfect mazes with no loops and no closed-off areas.
- **Show solution**: draws the shortest path from start to finish. Untick it for the puzzle sheet.

## Worked example

A 10 by 10 maze has 100 cells, so it has exactly 99 open passages between them, which is what a perfect maze always has: every cell can be reached and there are no loops. With the seed "hello", the medium level and the backtracker method, the same maze appears every time. The info line under the maze tells you how many steps the shortest route takes.

## FAQs

**Can I get the same maze again?** Yes. Keep the seed, the width, the height and the method, and type them in later.

**How do I print just the maze?** Press Print. The page is set up so only the maze is printed. Untick Show solution first if you want a blank puzzle.

**Is every maze solvable?** Yes. Every cell connects to every other cell by one path, so there is always a way from start to finish.

**What is the biggest size?** Up to 80 by 80 cells. Very large mazes are best printed on a bigger page.
