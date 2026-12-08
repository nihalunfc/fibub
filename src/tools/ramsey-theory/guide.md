---
name: Ramsey theory
num: 4108
shelf: science
code: T1808
section: discrete-maths-and-graph-theory
title: "Ramsey theory: colour a complete graph, play Sim, Ramsey numbers (free)"
summary: "Colour the lines between points red and blue and find single-colour triangles and K4, play the game of Sim, see why R(3,3) = 6 and R(4,4) = 18, and explore Schur numbers, van der Waerden and pigeonhole."
seoTitle: "Ramsey theory visualiser: R(3,3), Sim, Paley graph"
status: live
ads: false
order: 4108
icon: sliders
works: offline
updated: 2026-12-08
related: [graph-colouring, graph-spectra, burnside-counting, number-patterns, graph-algorithms, combinatorics-calculator]
sources:
  - "S. P. Radziszowski, Small Ramsey Numbers, Electronic Journal of Combinatorics, dynamic survey DS1. Exact values R(3,3) to R(3,9), R(4,4) and R(4,5) are classical; the bounds for R(3,10), R(4,6), R(5,5), R(5,6) and R(6,6) were entered on 2026-12-08 from memory of the latest revision and are chosen on the safe side. Check the survey for the newest bounds."
  - "Goodman (1959) for the monochromatic triangle count; Mead, Rosa and Huang (1974) for Sim (second player wins); Schur (1916), Baumert (1965) for Schur numbers; van der Waerden (1927); Erdős and Szekeres (1935). Values are computed by the page and checked in the tool's tests. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick points" }
  - { icon: pencil, label: "Colour lines" }
  - { icon: search, label: "Find groups" }
  - { icon: check, label: "See theory" }
---

## What it does

Ramsey theory says that complete disorder is impossible: in any large enough structure, some neat pattern must appear. The classic case is friends and strangers. Among any 6 people, there are either 3 who all know each other or 3 who are all strangers. In graph language: colour every line between 6 points red or blue and a one-colour triangle is unavoidable. With only 5 points you can escape, using a red pentagon and a blue pentagram. This tool lets you colour the lines of a complete graph with up to 17 points by tapping, or fill it at random or with a pattern, and it finds every single-colour triangle, K4 or K5 straight away.

It also lets you play **Sim** on six points (the computer has solved it), view the **Paley graph on 17 points**, which has no single-colour K4 and proves R(4,4) is at least 18, browse a **table of known Ramsey numbers** with the reason brute force fails, and colour the numbers 1 to n to avoid **Schur** sums or **van der Waerden** progressions. See [[graph-colouring]] for colouring vertices instead of lines, [[graph-spectra]] for the Paley graph's eigenvalues and [[number-patterns]] for other number tricks.

## How to use it

1. Choose an example, or set the number of points n and tap two points to colour the line between them; tap the same pair again to switch red, blue, none.
2. Choose which single-colour group to look for (triangle, K4, K5). Found groups are drawn thick and listed.
3. Use Random, Clear, a circulant pattern (red when the distance around the circle is in your list), or the Paley graph button for n = 5, 13, 17.
4. In the other modes, play Sim with Hint, read the table, or search for a Schur or van der Waerden colouring.

## What each setting does

- **Single-colour K**: the size of the group looked for; larger groups need many more points to be forced.
- **Red distances**: for a circle of n points, joining points at those circular distances in red and all others in blue. Distance 1 on 5 points gives the pentagon.
- **Sim first player**: whether you or the computer moves first. The second player wins with perfect play.
- **Schur / van der Waerden**: the number of colours and the range 1..n. The result says found, proven impossible, or out of search time (not a proof).

## Worked example

K5 pentagon: red lines join neighbours, blue lines the others. Each point has 2 red and 2 blue lines, there are 0 red and 0 blue triangles, so R(3,3) > 5. Add a sixth point and, whichever way you colour its 5 new lines, at least 3 share a colour; this forces a triangle, which is why R(3,3) = 6. The Paley graph on 17 points joins differences that are squares mod 17 (1, 2, 4, 8, 9, 13, 15, 16): each point has 8 red and 8 blue lines, and the tool finds 68 red triangles but no red or blue K4. For Schur numbers, S(3) = 13: 1..13 can be split into 3 sum-free sets, but 1..14 cannot.

## Where it breaks

Exact search for R(5,5) is hopeless: K43 has 903 lines and 2^903 colourings, about 10^271. A random colouring of K17 is full of single-colour K4 even though a clever one has none. The Schur search for 1..45 in 4 colours runs out of time; the tool says so rather than claiming a proof.

## FAQs

**Why is the table not complete?** Most Ramsey numbers are unknown; only bounds exist. The page lists the safe bounds and tells you to check the survey.

**Is Sim a fair game?** No: the second player can always win, but the winning strategy is complicated, so people lose it by hand.

**Is anything uploaded?** No. All searching runs in your browser.
