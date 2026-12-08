---
name: SAT solver
num: 4131
shelf: science
code: T1831
section: computer-science
title: "SAT solver: solve DIMACS CNF files, sudoku, n-queens and graph colouring with CDCL, with an UNSAT core"
seoTitle: "Online SAT solver: DIMACS CNF, CDCL, UNSAT core"
summary: "Paste or open a DIMACS CNF file and get SATISFIABLE with a checked model, or UNSATISFIABLE with a small core of clauses that contradict each other. Compare CDCL with plain DPLL, and solve sudoku, n-queens, graph colouring and pigeonhole encodings."
status: live
ads: false
order: 4131
icon: check
works: offline
updated: 2026-12-08
related: [sudoku-solver, logic-simplifier, logic-gates]
sources:
  - "DPLL: Davis, Putnam, Logemann and Loveland, A machine program for theorem-proving, Communications of the ACM 5, 394 (1962)."
  - "CDCL, two watched literals, VSIDS and restarts: Marques-Silva and Sakallah, GRASP: a search algorithm for propositional satisfiability, IEEE Trans. Computers 48, 506 (1999); Moskewicz et al., Chaff: engineering an efficient SAT solver, DAC 2001; Eén and Sörensson, An extensible SAT-solver, SAT 2003 (the design of MiniSat). Luby restarts: Luby, Sinclair and Zuckerman, Information Processing Letters 47, 173 (1993)."
  - "Cores by assumptions: Eén and Sörensson (2003), section on incremental SAT; deletion-based minimisation as in the MUS literature."
  - "DIMACS CNF format: the DIMACS Challenge, 1993. Pigeonhole hardness: Haken, The intractability of resolution, Theoretical Computer Science 39, 297 (1985)."
  - "Checked against brute-force enumeration on 60 random formulas (satisfiability and model counts), the known numbers of n-queens solutions (2, 10, 4, 40, 92), the 120 proper 3-colourings of the Petersen graph, the chromatic polynomial of a 5-cycle, 288 empty 4 x 4 sudokus and a classic sudoku with a unique solution."
flow:
  - { icon: file, label: "Problem" }
  - { icon: sliders, label: "Solver" }
  - { icon: check, label: "Answer" }
  - { icon: download, label: "Download" }
---

## What it does

A SAT solver answers one question: can the true/false variables of a logic formula be set so the whole formula is true? Many hard puzzles and engineering checks (chip verification, scheduling, planning, package dependencies) turn into this question, and modern solvers settle formulas with millions of clauses. This tool is a small one that runs in your browser, doing the everyday jobs people open MiniSat for: read a file in the standard **DIMACS CNF** format, say **SATISFIABLE** with a model (and check that model against every clause) or **UNSATISFIABLE**, show how much work it took, and, for an unsatisfiable formula, find a small **core** of clauses that already contradict each other.

It has two search methods side by side. **DPLL** is the classic: guess, propagate, undo the last guess when stuck. **CDCL** (conflict-driven clause learning) is what modern solvers use: when it hits a dead end it works out why and learns a new clause, so it never makes the same mistake twice. Puzzle encoders for sudoku, n-queens and graph colouring show how a problem becomes clauses.

To see the same puzzles solved by reasoning rather than search, try the [[sudoku-solver]]; to turn a logical expression into clauses first, use the [[logic-simplifier]] and the [[logic-gates]] tool.

## How to use it

1. Choose **What to solve**. For a CNF file, paste it, press **Open a .cnf file**, or try the examples.
2. For a sudoku, type the 81 cells (a dot or 0 for empty). For n-queens, a board size. For colouring, the edges and the number of colours. For pigeonhole, the pigeons and holes. For random 3-SAT, the variables, clauses per variable and a seed.
3. Choose the method and the conflict limit, and whether to show the first steps and to find a core.
4. Read the answer. If satisfiable you get the model line (`v 1 -2 3 0`), a picture for puzzles, and the line "all clauses true". If not, you get the core.
5. Press **Count the solutions** (puzzles) or **Find the fewest colours** (colouring) for more questions.
6. Download the encoded **.cnf** file to use in another solver, or the model.

## What each setting does

- **Method**: CDCL learns clauses, jumps back several levels, restarts now and then and picks variables by recent activity. DPLL only backtracks. Try both on the pigeonhole problem to see the difference.
- **Stop after (conflicts)**: a conflict is a dead end. If the limit is reached the answer is "not decided yet", never a guess.
- **Show the first steps**: lists the first 400 decisions, conflicts, learned clauses and restarts.
- **Find a core**: after an UNSATISFIABLE answer, finds a subset of the clauses that is still unsatisfiable and tries to make it minimal, which tells you what is really to blame.

## The method

Each clause gets a hidden switch variable; the solver is asked to solve with all switches on, and when it fails the analysis of the final conflict names the switches involved. The core is then shrunk: drop a clause, solve again, keep it dropped if the rest is still unsatisfiable. A minimal core has the property that removing any single clause makes the rest satisfiable.

The encodings are the plain ones: one variable per (cell, digit), "at least one" and pairwise "at most one" clauses, and one-literal clauses for the givens.

## Worked example

The classic sudoku with 30 clues becomes **729 variables and 12 018 clauses**; unit propagation alone solves it with no conflicts, and the answer begins 534678912. For 8 queens (**64 variables, 744 clauses**), counting gives exactly **92 solutions**. Pigeonhole with 7 pigeons and 6 holes (42 variables, 133 clauses) is unsatisfiable: CDCL needs **609 conflicts**, plain DPLL **1898**. Random 3-SAT with 100 variables flips from almost always satisfiable at 3 clauses per variable (20 of 20 seeds) to about half at **4.26** (10 of 20) to none at 5 (0 of 20): the famous phase transition.

## Limits

Industrial solvers (MiniSat, CaDiCaL, Kissat) have much better data structures and pre-processing, proof output (DRAT), assumption interfaces and parallel search, and handle formulas thousands of times larger. This tool takes formulas up to 200 000 variables, but only small or structured ones will be fast. It does not do MaxSAT, #SAT beyond counting by blocking, SMT, or proof checking, and a core may not be minimal for big formulas.

## FAQs

**What does "UNSATISFIABLE" prove?** That no assignment exists. Unlike "satisfiable", there is no short certificate here; a proof log (DRAT) would be needed to check it, and this tool does not write one. The core shows which clauses are to blame.

**Why is the pigeonhole problem hard?** It is easy to see by counting, but resolution (the reasoning behind these solvers) needs exponentially many steps. Add a pigeon and the conflicts roughly triple.

**Is my formula uploaded?** No. It is read and solved on this page, and nothing leaves your device.

**Why does my CNF file give an error?** The header "p cnf V C" must give the variable count; every literal must be a whole number from 1 to V (or its negative), and each clause ends with 0.
