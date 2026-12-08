---
name: Wallpaper patterns
num: 3769
shelf: science
code: T1609
section: geometry-and-topology
title: "Wallpaper patterns: draw in one cell and see the 17 wallpaper groups and 7 frieze groups (free)"
summary: "Draw a shape in one cell and watch any of the 17 wallpaper groups (p1 to p6m) or 7 frieze groups repeat it, with mirrors, glides and turn centres marked. Learn the Conway names and test yourself on identifying the group."
seoTitle: "Wallpaper patterns: the 17 wallpaper groups and 7 friezes"
status: live
ads: false
order: 3769
icon: pencil
works: offline
updated: 2026-12-08
related: [group-explorer, point-group-finder, aperiodic-tilings, poincare-disk, equation-atlas, lattice-packings]
sources:
  - "The 17 plane groups: E. S. Fedorov (1891) and G. Polya (1924); coordinates of the general positions as in International Tables for Crystallography, Volume A (plane groups), 6th ed., 2016. Conway's orbifold names: J. H. Conway, H. Burgiel and C. Goodman-Strauss, The Symmetries of Things (2008), chapters 1 to 6. Frieze groups: the 7 one-dimensional space groups of the same book."
  - "Crystallographic restriction: a rotation of a lattice has integer trace in a lattice basis, so 2 cos(360 degrees / n) must be a whole number, which leaves n = 1, 2, 3, 4 and 6."
  - "Checked in tests/eqviz2/wallpaper-symmetry.mjs: every list of maps is a group (closed, with inverses, keeps distances); sizes 1, 2, 2, 2, 4, 4, 4, 4, 8, 4, 8, 8, 3, 6, 6, 6, 12 for p1 to p6m; every Conway name adds up to exactly 2 (so none is missing or wrong); a pattern made from generic points has exactly as many symmetries as the group, no more; turn centres per cell (p6 has one 6-fold, two 3-fold and three 2-fold); in p3m1 all 3-fold centres lie on mirrors but in p31m some do not; 2 cos(72 degrees) = 0.618."
flow:
  - { icon: pencil, label: "Draw" }
  - { icon: sliders, label: "Pick group" }
  - { icon: eye, label: "See marks" }
  - { icon: target, label: "Quiz" }
---

## What it does

A wallpaper pattern repeats in two directions, like tiles on a bathroom floor or a printed fabric. Besides sliding, a pattern can have other symmetries: turns about a point, mirror lines, and glide reflections (flip over a line and slide along it, like footprints). Mathematicians proved that there are exactly 17 different ways to combine these: the 17 wallpaper groups. A pattern that repeats in only one direction, like a border, has one of 7 frieze groups.

Here you draw a few strokes in one cell and choose a group. The tool copies your drawing by every symmetry of that group, so you can see what each group does and which marks it has. Red lines are mirrors, orange dashed lines are glide lines, and shapes mark the turn centres (a lens for half-turns, a triangle for third-turns, a square for quarter-turns, a hexagon for sixth-turns). Each group has its short name (p4g) and its Conway name (4*2) that spells out its symmetries. Switch to the quiz to practise telling the groups apart from a random pattern. The same groups, as abstract algebra, are in the [[group-explorer]], and for the 3D versions see the [[point-group-finder]]. Patterns that never repeat are in the [[aperiodic-tilings]].

## How to use it

1. Choose a group from the list: 17 wallpaper groups, then 7 frieze groups.
2. Draw in the cell with a finger or the mouse. Pick a pen colour. The pattern below updates as you draw. Undo and Clear help; "Back to the F" restores the starting shape (an F is used because it has no symmetry of its own).
3. Tap a turn centre or a line in the pattern to read what it is.
4. Switch off "Show the symmetry elements" to look at the pattern alone; switch on "Fill the shapes I draw" to colour them in.
5. Download a PNG, an SVG of the pattern, or an SVG of one tile you can repeat in a design program.

## What each group means

- **Name**: the short name is a code: p means a simple cell, c a centred one, the number is the highest turn, m a mirror and g a glide. The Conway name lists the turn centres before the star, the mirror-based ones after it, and an x for a glide-only pattern.
- **Maps per cell**: how many copies of each mark appear inside one cell.
- **Orbifold check**: Conway's cost adds the symmetry features of the name and must come to exactly 2 for a plane pattern. It is how we know the list of 17 is complete.

## Worked example

Choose p4g (4*2). It has 8 maps per cell. Its highest turn is a quarter-turn, and it has mirrors along the diagonals but none along the sides of the cell, so the four-fold centres are not on any mirror. Compare p4m (*442), which has mirrors along the sides as well and its four-fold centres sit on mirrors. For a quick rule: look for the biggest turn first (6, 4, 3, 2 or none), then ask whether there are mirrors, then whether some turn centres are off the mirrors. Orbifold names check the same way: p6m (*632) costs 1 + (5/6 + 2/3 + 1/2)/2 = 2.

## What it cannot do

It draws patterns with a single hand-drawn motif and does not detect a pattern's group from a picture you upload. If your motif has its own symmetry, the whole pattern can belong to a bigger group than the one you chose (see the example "a symmetric motif hides the group"). The cell shape is fixed for each lattice type (a rectangle for the rectangular groups, 120° for the hexagonal ones). Hyperbolic and spherical patterns are in other tools.

## FAQs

**Why can there not be a 5-fold wallpaper pattern?** If a lattice had a 5-fold turn, adding a lattice vector turned by +72° to the same vector turned by −72° would give a lattice vector 0.618 times as long, shorter than the shortest one. Only turns of 2, 3, 4 and 6 are possible. The "Broken" example shows this with dots.

**What is a glide reflection?** Flip the pattern over a line and slide it along the line by half a repeat. Footprints are a glide pattern. A pattern can be unchanged by a glide without having any mirror line at all (groups pg and pgg).

**What is the difference between p3m1 and p31m?** Both have 3-fold turns and mirrors. In p3m1 every 3-fold centre is on a mirror; in p31m some are not.

**Does it use my data?** No. The drawing stays in the page and works offline once loaded.
