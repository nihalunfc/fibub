---
name: Langton's ant
num: 4202
shelf: science
code: T1902
section: complex-systems-and-network-science
title: "Langton's ant: simulator with turmite rules, many ants and reverse"
summary: "Run Langton's ant and turmites with typed rules such as RL, LLRR or RRLLLRLLLRRR, with several ants, thousands of steps per frame, the highway after about 10,000 steps, and a run-it-backwards demo."
status: live
ads: false
order: 4202
icon: sliders
works: offline
updated: 2026-12-08
seoTitle: "Langton's ant simulator: turmites, highway, reversible"
related: [cellular-automata, sandpile-model, l-systems, agent-based-models, chaos-explorer, circle-maps]
sources:
  - "C. G. Langton, Studying artificial life with cellular automata, Physica D 22 (1986), 120-149: the ant and its rule."
  - "L. A. Bunimovich and S. E. Troubetzkoy, Recurrence properties of Lorentz lattice gas cellular automata, Journal of Statistical Physics 67 (1992): the ant's path is unbounded. Also described as the Cohen-Kong theorem in Gale, Propp, Sutherland and Troubetzkoy, Further travels with my ant, Mathematical Intelligencer 17 (1995)."
  - "A. Gajardo, A. Moreira and E. Goles, Complexity of Langton's ant, Discrete Applied Mathematics 117 (2002), 41-50: predicting the ant is as hard as general computation (P-complete)."
  - "Step counts here (highway starts near step 9,976, repeating every 104 steps and moving 2 cells along each axis) are measured by the tool's own simulation and agree with the commonly quoted figures."
flow:
  - { icon: pencil, label: "Type a rule" }
  - { icon: play, label: "Run it" }
  - { icon: eye, label: "Watch" }
  - { icon: check, label: "Run back" }
---

## What it does

Langton's ant is a one-rule world. An ant stands on a grid of cells. On a white cell it turns right, flips the cell to black and steps forward; on a black cell it turns left, flips the cell to white and steps forward. For about ten thousand steps the result looks like random mess. Then, with no warning, the ant starts building a perfectly regular diagonal "highway", repeating a 104-step pattern and moving two cells sideways and two cells along each time, and walks off to infinity. This tool runs that ant and its relatives. You type a rule such as RL (the classic), LLRR or RRLLLRLLLRRR, one letter per cell colour, and the ant turns right, left, straight on (N) or about-turn (U) according to the colour it stands on, then moves the cell to the next colour. Add up to four ants that share the board, run thousands of steps per frame, jump to any step, and run the whole thing backwards. See also [[cellular-automata]] for grids of cells that all update at once, [[sandpile-model]] for another simple rule with surprising order, and [[l-systems]] for patterns grown from rewriting rules.

## How to use it

1. Choose an example or type a rule (at least two letters from R, L, N, U). Press Play, or use Jump to run to a step at once.
2. Use Fit all to see the whole pattern or Follow ant to watch it close up.
3. Press Run back to start. Every step of the ant is reversible, so the board empties exactly. Try it after the highway has appeared.
4. Add more ants, or start from random clutter, and see what changes.

## What each setting does

- **Rule**: one letter per colour, in order. Colour 0 is the empty cell. R and L turn, N goes straight, U turns round. The key under the box lists the colours.
- **Ants**: more ants walk the same board one after another each step and read each other's trails.
- **Random clutter**: starts with random coloured cells in a 31 × 31 square, to see whether the ant still finds a highway.
- **Speed**: how many steps are done per screen frame, up to 100,000.
- **Jump**: runs forward or backward to the step you type (up to 2,000,000).

## Worked example

With the classic RL, after 12,000 steps the tool reports a highway with period 104 and shift (−2, 2), starting at about step 9,976. Every step flips exactly one cell, so the number of black cells always has the same parity as the step number: after 5,000 steps it is even. Run back to start and the count falls to 0.

## When it breaks

- **No proof of a highway for every start.** Every simulation from a finite mess has ended in a highway, but nobody has proved it. What is proved is that the ant's path is unbounded: it can never stay in a finite region (Bunimovich and Troubetzkoy; also the Cohen-Kong theorem).
- **Not every rule grows.** RR sends the ant round a four-cell loop for ever.
- **The board is finite.** The board doubles as the ant goes out, up to 4,096 cells wide; a highway of about 100,000 steps reaches that limit and the tool stops, saying so.
- **Hexagonal ants** (six turn directions on a hex grid) behave the same way in spirit but are not drawn here.

## FAQs

**Why can it run backwards?** From the ant's position and direction, the cell it just left has a known colour and the turn can be undone, so no information is lost.

**Is the ant truly unpredictable?** Predicting its far future is as hard as running a general computer, according to Gajardo, Moreira and Goles.

**Does anything leave my device?** No, all of it runs in your browser.
