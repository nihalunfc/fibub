---
name: Stable matching
num: 4104
shelf: science
code: T1804
section: operations-research
title: "Stable matching: Gale-Shapley step by step"
seoTitle: "Stable matching: Gale-Shapley calculator, step by step"
summary: "Run the Gale-Shapley stable marriage algorithm step by step on your own preference lists, check for blocking pairs, compare both sides proposing, and see roommates with no stable answer."
status: live
ads: false
order: 4104
icon: sliders
works: offline
updated: 2026-12-08
related: [graph-algorithms, nash-equilibrium-solver, voting-systems, secret-santa, random-team-generator]
sources:
  - "Gale, D. and Shapley, L. S. (1962), College admissions and the stability of marriage, American Mathematical Monthly 69: deferred acceptance."
  - "Knuth, D. E. (1976), Marriages stables: the lattice of stable matchings and the average number of proposals."
  - "Dubins, L. E. and Freedman, D. A. (1981) and Roth, A. E. (1982): the proposing side cannot gain by lying."
  - "Irving, R. W. (1985), An efficient algorithm for the stable roommates problem, J. Algorithms 6; Irving (1994) on stability with ties. Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Lists" }
  - { icon: play, label: "Step" }
  - { icon: check, label: "Check" }
  - { icon: curve, label: "Compare" }
---

## What it does

A matching is stable when nobody would rather leave their partner for someone who would also rather have them. Gale and Shapley showed in 1962 that a stable matching always exists between two sides (men and women, students and schools, residents and hospitals), and that a simple method finds it: everyone on one side proposes to their favourite, each receiver keeps the best offer so far and turns the rest down, and the turned-down proposers move on to their next choice. It stops when nobody is waiting. The same idea places new doctors in hospitals in several countries and students in some school systems.

Type your own preference lists, or press Random lists, and step through every proposal on the picture: thick lines are offers being held, the dashed line is the latest proposal, faint dashed lines are offers already turned down. When it finishes the tool checks every pair for a blocking pair, runs it again with the other side proposing, lists all stable matchings for small cases, and tests whether anyone could do better by lying. For random pairing without preferences see [[random-team-generator]] and [[secret-santa]]; for other ways to rank and choose see [[voting-systems]].

## How to use it

1. Pick a ready-made example or type lists. One line per person: name, a colon, favourites first, such as `A: 2 3 1`. Put tied choices in brackets, `(2 3)`.
2. Press Next step to watch one proposal at a time, Play to animate, or Finish to jump to the result.
3. Read the result: the matching, whether it is stable, how many proposals, and what each person gets when each side proposes.
4. Below, see every stable matching, and choose a person to find out whether a false list could help them.
5. On the Roommates tab, type one list for a single pool of people.

## What each setting does

- **Receivers propose**: swaps the sides. The side that proposes gets the best partners it can in any stable matching, and the other side the worst.
- **Seats per receiver**: for hospitals and residents. A hospital with 2 seats keeps its two best offers so far.
- **Lists that stop short**: a person who leaves someone off would rather be alone than with them. They may end up unmatched.
- **Ties**: brackets mean "no preference between these". Gale-Shapley breaks ties in the order written, and the tool reports weak, strong and super blocking pairs.
- **Random lists**: choose how many people on each side (up to 12).

## Worked example

Three proposers A, B, C and receivers 1, 2, 3 with A: 1 2 3, B: 2 3 1, C: 3 1 2 and 1: B C A, 2: C A B, 3: A B C. Everyone proposes to their first choice and nobody competes, so the proposers each get their first choice (A-1, B-2, C-3). That matching is stable, but when the receivers propose instead they each get their first choice, giving A-3, B-1, C-2. There are exactly three stable matchings: the two extremes and one in the middle. With four people who all rank each other identically, the algorithm needs 1 + 2 + 3 + 4 = 10 proposals.

## Broken cases

- **Stable roommates**: with one pool of people instead of two sides, a stable pairing may not exist. With A: B C D, B: C A D, C: A B D and D: anything, every one of the three pairings has a blocking pair. In random instances with 8 people roughly 1 in 10 has none.
- **Ties** weaken the meaning: weak stability always exists, but strong or super stability can fail, and different tie-breaks give different matchings.
- **Lying**: the proposing side can never gain by lying about its lists. The other side sometimes can: the "A receiver can gain by lying" example shows one doing so.
- **Not enough seats**: someone is left out, though the result is still stable.

## FAQs

**Why is the proposing side better off?** Deferred acceptance gives every proposer the best partner they have in any stable matching, which also gives every receiver their worst stable partner.

**How many proposals does it take?** At most n squared, and about n ln n on average for random lists of n people.

**Does my data leave the page?** No. Everything runs in your browser.
