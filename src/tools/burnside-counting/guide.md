---
name: Symmetry counting
num: 3982
shelf: science
code: T1682
section: pure-mathematics
title: "Symmetry counting: necklaces, bracelets and cube colourings with Burnside's lemma"
seoTitle: "Burnside's lemma calculator: count necklaces and cubes"
summary: "Count necklaces, bracelets, coloured cubes and tic-tac-toe boards up to symmetry with Burnside's lemma and Pólya's cycle index. See every symmetry, its fixed colourings and every distinct pattern drawn."
status: live
ads: false
order: 3982
icon: sliders
works: offline
updated: 2026-12-08
related: [number-patterns, integer-partitions, wallpaper-symmetry, graph-spectra, recurrence-explorer, polyominoes]
sources:
  - "Burnside's lemma (the Cauchy-Frobenius lemma): the number of orbits equals the average number of points fixed by a group element. Pólya, G. (1937), Kombinatorische Anzahlbestimmungen für Gruppen, Graphen und chemische Verbindungen, Acta Mathematica 68, 145-254."
  - "Checked against OEIS A000031 (binary necklaces), A000029 (binary bracelets), A047780 (cube faces up to rotation: 1, 2, 10, 57, 240) and the known counts 23 (cube corners, 2 colours), 218 (cube edges), 102 and 140 (3 by 3 black and white boards), 2,862 tic-tac-toe fills and 765 essentially different tic-tac-toe positions from 5,478 reachable boards, in tests/eqviz2/burnside-counting.mjs."
  - "Drawings, the group tables and the listing of patterns are fibub's own."
flow:
  - { icon: sliders, label: "Pick object" }
  - { icon: table, label: "Symmetries" }
  - { icon: calculator, label: "Count" }
  - { icon: eye, label: "See patterns" }
---
## What it does

How many different necklaces can you make from 6 beads in 2 colours? There are 64 ways to colour the beads in a fixed ring, but turning the necklace round gives the same necklace, so the answer is much smaller: 14. **Burnside's lemma** counts such things exactly: the number of different patterns is the average, over all the symmetries, of the number of colourings that each symmetry leaves unchanged. A move whose positions fall into c cycles fixes k<sup>c</sup> colourings with k colours, so the whole count is a sum of powers. Writing the same sum with letters instead of numbers is **Pólya's cycle index**, which also tells you how many patterns use each number of colours.

The tool handles beads on a ring (necklaces, and bracelets if flips are allowed), the faces, corners and edges of a cube (with or without mirror images), square boards of any small size, and tic-tac-toe boards. For each object it lists every kind of move with how many of them there are, how many cycles each has and how many colourings it fixes, then draws one pattern from each family, so you can see that the count is right. Pair it with [[number-patterns]] for other counting sequences, [[integer-partitions]] for the patterns by colour counts, and [[wallpaper-symmetry]] for symmetry in the plane.

## How to use it

1. Choose a ready-made example, or pick the thing to colour, its size and the number of colours.
2. Tick "Allow flips" to count mirror images as the same. Without it, only turns count.
3. Read the count and the facts. Compare "Turns only" with "Turns and flips".
4. In the table, tap a move to see it drawn as arrows. Rings around a position mean it stays put.
5. Look at the table of patterns by colour counts and the gallery of every distinct pattern. The number beside each is how many colourings it stands for.

## What each setting does

- **Thing to colour**: a ring of beads, the 6 faces, 8 corners or 12 edges of a cube, a square board, or a tic-tac-toe board (3 symbols, 3 by 3).
- **Size**: the number of beads (1 to 30) or the side of the board. Cubes and tic-tac-toe have fixed sizes.
- **Colours**: 1 to 10. Tic-tac-toe always has blank, X and O.
- **Box of cells (m × m × m)**: a cube cut into m × m × m little cells (size 2 to 4, so 8 to 64 cells), each coloured on its own. The group is the 24 **rotations** of the cube (the turns you can do with your hands). Tick the flips box to add the 24 mirror-type symmetries as well, giving all 48. The 2 × 2 × 2 box is the same problem as the 8 corners of a cube.
- **Allow flips**: adds the mirror moves: a ring then has 2n symmetries (a bracelet), the cube 48, the board 8.
- **Only boards from a real game**: for tic-tac-toe, lists only the 5,478 boards that can occur in play and counts 765 patterns among them.

## Boxes of cells

For an m × m × m box the 24 rotations fall into five kinds, and the cycle index follows from counting cycles of each. For m = 3 (27 cells) it is Z = (1/24)(x1^27 + 9 x1^3 x2^12 + 8 x1^3 x3^8 + 6 x1^3 x4^6): the 3 half turns about a face axis and the 6 half turns about an edge axis look the same on 27 cells, and the 6 quarter turns leave the centre column fixed. With two colours that gives (2^27 + 9 · 2^15 + 8 · 2^11 + 6 · 2^9)/24 = 5,605,504 patterns out of 134,217,728 colourings; with mirror images counted as the same it is 2,852,288. For m = 2 the answers for 2, 3 and 4 colours are 23, 333 and 2,916 (22 and 267 for 2 and 3 colours with mirror images). These were checked against a separate brute-force count of every colouring written for the purpose, not against this tool's own engine. Larger boxes grow fast: the 3 × 3 × 3 box in 3 colours has 317,738,673,351 patterns (from the formula; too many to brute-force). A box of size 4 with 2 colours has 768,614,338,020,786,176.

## Worked example

Six beads, two colours, turns only: the six turns split the beads into 6, 1, 2, 3, 2 and 1 cycles: turning by 0 has 6 cycles (64 fixed colourings), by 1 or 5 has 1 cycle (2 each), by 2 or 4 has 2 cycles (4 each) and by 3 has 3 cycles (8). Add them: 64 + 2 + 4 + 8 + 4 + 2 = 84, and 84 / 6 = 14. Allow flips and 6 more moves are added (three fix 16 colourings, three fix 8), giving (84 + 72) / 12 = 13. The difference of 1 is one pair of necklaces that are mirror images of each other. For the cube, 3 colours and 24 turns give (729 + 6 x 27 + 3 x 81 + 8 x 9 + 6 x 27) / 24 = 57.

## FAQs

**What goes wrong if I forget the flips?** If your beads can be flipped over, a necklace and its mirror image are the same bracelet, but a turns-only count treats them as two things. The "Mirror twins" fact shows how many pairs are counted twice. Try the broken example with 8 beads and 3 colours.

**Why not just divide by the number of symmetries?** That would be right only if no colouring had a symmetry of its own. The all-one-colour necklace is fixed by every turn, so it is not one of 6 copies but a single one. Burnside corrects for this exactly; the naive guess in the facts is usually not even a whole number.

**What does the tool not do?** It counts colourings with every colour allowed, any number of times. It does not count graphs or molecules up to isomorphism, and above about 150,000 colourings it gives the exact count but cannot list the patterns.

**Is the tic-tac-toe count 765 or 2,862?** Both: 2,862 patterns if you fill the squares any way you like, 765 if the board must come from a real game.
