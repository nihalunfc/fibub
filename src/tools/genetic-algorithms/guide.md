---
name: Genetic algorithms
num: 4209
shelf: science
code: T1909
section: applied-mathematics
title: "Genetic algorithm simulator: evolve solutions and watch them converge"
seoTitle: "Genetic algorithm simulator: free online tool"
summary: "Evolve candidates on a function you type, bit strings, a knapsack or a phrase. Pick selection, crossover and mutation, watch diversity, and race the result against annealing and random search."
status: live
ads: false
order: 4209
icon: sliders
works: offline
updated: 2026-12-08
related: [optimiser-paths, optimisation-solver, agent-based-models, pi-estimators, central-limit, swarm-intelligence]
sources:
  - "Holland, J. H. (1975), Adaptation in Natural and Artificial Systems (University of Michigan Press): the schema theorem."
  - "Kirkpatrick, S., Gelatt, C. D. and Vecchi, M. P. (1983), Optimization by simulated annealing, Science 220, 671-680."
  - "Dawkins, R. (1986), The Blind Watchmaker (Longman): the weasel phrase and cumulative selection. Deceptive trap functions: Goldberg, D. E. (1989), Genetic Algorithms in Search, Optimization and Machine Learning (Addison-Wesley)."
  - "Checked in tests/eqviz2/genetic-algorithms.mjs: OneMax and trap scores, the knapsack dynamic programme on a textbook instance (best 9), roulette and rank weights, tournament win chance 1-((N-1)/N)^k, the schema bound, 27^-28 for the weasel, the optima of Himmelblau and Rastrigin, seeded runs, and the two broken cases. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick problem" }
  - { icon: chart, label: "Evolve" }
  - { icon: curve, label: "Watch it" }
  - { icon: check, label: "Race rivals" }
---

## What it does

A **genetic algorithm** searches for a good answer by imitating evolution. It keeps a population of candidate answers, scores each one (its fitness), lets the better ones have children by mixing two parents (crossover), nudges the children at random (mutation), and repeats. Nothing in it needs a slope or a formula for the answer, only a way to score a guess, which is why people use it on awkward problems.

Here you pick a problem: a function of x and y that you type (the population is drawn on its contour map), OneMax (get every bit to 1), a 0/1 knapsack, a deceptive trap, or Dawkins' weasel phrase. Then you choose how parents are selected (roulette, tournament or rank), how they mix (one-point, uniform or blend), how often genes mutate, and how many elites are kept unchanged. Curves show the best and average fitness and the **diversity**, and a race button gives a genetic algorithm, simulated annealing and random search the same number of evaluations on 20 seeds. Two broken examples show it failing: strong selection that settles on the wrong peak, and a trap that pulls selection away from the answer. For the same hunt done by gradient methods see [[optimiser-paths]], for exact solvers see [[optimisation-solver]], and for populations of interacting agents see [[agent-based-models]].

## How to use it

1. Pick an example. The line under it says what to watch.
2. Press **Run**. Use **One generation** to step slowly, and **Start again** to rerun from the same seed.
3. Watch the population (dots on the map, or rows of bits) and the diversity curve. Diversity near 0 means everyone is alike.
4. Change a setting and run again. The seed fixes the random numbers, so the same settings always give the same run.
5. Press **Race them** to compare with annealing and random search on equal budgets.

## What each setting does

- **Population**: how many candidates live at once. Bigger is slower per generation but explores more.
- **Selection**: tournament picks the best of a few random candidates, roulette picks in proportion to fitness, rank picks in proportion to rank (so a huge fitness gap does not dominate).
- **Tournament size**: larger means harder selection. The line under it gives the chance the single best wins.
- **Crossover**: one-point swaps the tail of two strings, uniform swaps each gene with a coin flip, blend picks a random point along and just beyond the line between two parents (real numbers only; bit strings fall back to uniform).
- **Mutation per gene**: the chance each gene changes. Real numbers move by a bell-shaped step of 10% of the box; bits flip. About 1 divided by the length is a good start for strings.
- **Elites**: the best few copied untouched so the best-so-far can never fall.
- **Schema note** (bit problems): type a pattern like `11****` and see how many candidates match it, and Holland's lower bound on its count next generation.

## Worked example

On the smooth hill, f = −(x−1)² − (y+2)², the best possible is 0 at (1, −2). With 40 candidates the cloud drifts there in a few generations. On OneMax with 64 bits the best possible is 64, and tournament selection with a mutation rate near 1/64 reaches it within the 80 generations. In the knapsack example the exact optimum comes from dynamic programming, so the page can tell you how close the evolved answer is. For the weasel phrase of 28 characters over 27 symbols, blind guessing has a chance of 1 in 10^40.08 per try, yet selection that keeps correct letters finds it in about a hundred generations.

Then try the broken ones. With 12 candidates and tournaments of 8, the tall narrow peak is usually missed: the first candidates near the wide peak take over, diversity falls to 0 and the run stops short. On the trap, 10 blocks of 5 bits, all ones in a block scores 5 but every other pattern scores more the more zeros it has, so the population heads for all zeros (40 of 50) and almost never finds 50.

## What it cannot do

It uses real numbers for two variables only, and fixed-size strings. It is a teaching tool, not a tuned optimiser, and the race compares methods on one problem: it says nothing about all problems (no method wins on every problem). The knapsack penalty and the annealing schedule are simple fixed choices.

## FAQs

**Why does my run get stuck?** The population lost diversity before it found the best peak. Raise mutation, enlarge the population, lower selection pressure (smaller tournaments) or keep fewer elites.

**Is a genetic algorithm better than annealing?** Sometimes. On OneMax-like problems with a clear signal both do well; with no signal (the needle example) both are as good as guessing. Race them to see.

**What is a schema?** A pattern with wildcards. Holland's theorem says short, low-order patterns with above-average fitness are expected to gain copies. It is a lower bound and ignores gains from crossover, so real counts often exceed it.

**Does it send my formula anywhere?** No. Everything runs in the page and works offline.
