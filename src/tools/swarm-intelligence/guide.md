---
name: Swarm intelligence
num: 4358
shelf: science
code: T2058
section: operations-research
title: "Swarm intelligence: particle swarm and ant colony optimisation (free)"
summary: "Watch a particle swarm hunt for the minimum of Rastrigin, Rosenbrock and your own function, then see ants find the shorter bridge and the shortest path on a graph by laying and following pheromone."
seoTitle: "Particle swarm and ant colony optimisation simulator"
status: live
ads: false
order: 4358
icon: sliders
works: offline
updated: 2026-12-08
related: [genetic-algorithms, optimiser-paths, travelling-salesman, numerical-methods, monte-carlo-integration]
sources:
  - "J. Kennedy and R. Eberhart, Particle swarm optimization, Proceedings of the IEEE International Conference on Neural Networks (1995), 1942-1948: the velocity update with personal and swarm bests. Y. Shi and R. Eberhart, A modified particle swarm optimizer (1998): the inertia weight w."
  - "M. Clerc and J. Kennedy, The particle swarm: explosion, stability and convergence in a multidimensional complex space, IEEE Transactions on Evolutionary Computation 6 (2002), 58-73. R. Poli, Mean and variance of the sampling distribution of particle swarm optimizers during stagnation, IEEE Transactions on Evolutionary Computation 13 (2009), 712-721: the stability condition c1 + c2 < 24 (1 - w^2) / (7 - 5 w)."
  - "S. Goss, S. Aron, J.-L. Deneubourg and J. M. Pasteels, Self-organized shortcuts in the Argentine ant, Naturwissenschaften 76 (1989), 579-581, and J.-L. Deneubourg, S. Aron, S. Goss and J. M. Pasteels, The self-organizing exploratory pattern of the Argentine ant, Journal of Insect Behavior 3 (1990), 159-168: the double-bridge experiment."
  - "M. Dorigo, V. Maniezzo and A. Colorni, Ant system: optimization by a colony of cooperating agents, IEEE Transactions on Systems, Man, and Cybernetics B 26 (1996), 29-41: the choice rule with pheromone and length, evaporation and deposits of 1 / path length. E. W. Dijkstra, A note on two problems in connexion with graphs, Numerische Mathematik 1 (1959), 269-271."
  - "The test functions are the standard ones (sphere, Rosenbrock 1960, Rastrigin 1974, Ackley 1987, Himmelblau 1972); their minima, the stability limit, the double-bridge outcomes and the shortest paths are checked in the tool's tests. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set swarm" }
  - { icon: play, label: "Run" }
  - { icon: curve, label: "Best value" }
  - { icon: check, label: "Compare" }
---

## What it does

Swarm methods find good answers by letting many simple agents share what they learn. In particle swarm optimisation a crowd of particles flies over a landscape. Each remembers the best place it has been and is pulled towards it and towards the best place any particle has found. Nobody sees the whole landscape, yet the swarm often finds the lowest point. Ant colony optimisation copies ants laying pheromone: paths that turn out short get more pheromone, and more ants follow them.

This tool has three parts: a particle swarm on five classic test functions (sphere, Rosenbrock, Rastrigin, Ackley, Himmelblau) or a formula you type, the double-bridge experiment in which ants choose between a short and a long branch, and ants finding the shortest path on a small random graph, checked against Dijkstra's algorithm. The swarm is compared with plain random search using the same number of evaluations. For other ways to search see [[genetic-algorithms]], for methods that follow the slope see [[optimiser-paths]], and for a famous route problem see [[travelling-salesman]].

## How to use it

1. Pick an example or one of the three tabs: **Particles**, **Double bridge**, **Ants on a graph**.
2. On Particles choose the function, the number of particles, inertia w and the two pulls. Press Play to watch the swarm, or drag the slider to jump to an iteration. "Run 100 swarms" tells you how often a swarm reaches the minimum.
3. On Double bridge set the ants, the length of the long branch, evaporation and a head start of pheromone on the long branch. The thickness of each line shows its pheromone.
4. On Ants on a graph set the nodes, graph number, ants, rounds and alpha, beta and rho.

## What each setting does

- **Inertia w**: the share of its old velocity a particle keeps. Over 1 and the swarm flies apart; low and it settles early.
- **c1 and c2**: the pull to the particle's own best place and to the swarm's best place.
- **Speed limit**: caps a particle's step as a share of the box; it can tame a runaway swarm.
- **Alpha**: how strongly ants follow pheromone. **Beta**: how strongly they prefer short edges directly.
- **Evaporation rho**: the share of pheromone lost each step or round; it lets the colony forget old trails.
- **Head start**: pheromone already on the long branch, to show lock-in.

## Worked example

On the sphere f = x² + y² with 30 particles, w = 0.72 and c1 = c2 = 1.49, the swarm reaches a best value below 10⁻⁸ in 100 iterations, while random search with the same 3,030 evaluations only reaches about 10⁻². On Rastrigin with 5 particles fewer than half of 100 swarms find the true minimum 0; with 60 particles more than 80 do. In the double bridge with a long branch twice as long and pheromone alone, the short branch wins in over 90 % of colonies; with equal branches either wins about half the time. On a 24-node graph with alpha = 1, beta = 1 and rho = 0.1 most colonies converge to within 5 % of the shortest path, which Dijkstra's algorithm gives exactly.

## When it breaks

- **Too much inertia.** With w = 1.3 particles speed up, the swarm's spread grows without bound and the particles leave the box. The settings are stable when w < 1 and c1 + c2 < 24 (1 - w²) / (7 - 5 w), shown on the page.
- **Early convergence.** A small swarm on Rastrigin all falls into one local minimum, then every particle agrees on the wrong answer.
- **No evaporation.** If a trail is already on the long branch and nothing fades, every ant that follows it strengthens it: the colony is locked on the first path found.
- **Too greedy.** A very large beta makes ants chase the shortest next edge, which can lead away from the target.
- **Typed formulas.** The tool treats values that are not numbers (such as a division by zero) as very bad; a formula with no minimum, like x + y, sends the swarm off the box.
- **Not a proof.** These methods give good answers with no guarantee; a swarm that finds the minimum once may miss it next time.

## FAQs

**Does it always find the best answer?** No. That is why the tool can run 100 swarms or 50 colonies and report how often they succeed.

**Why do the ants find the shorter branch without knowing it is shorter?** Ants on the short branch get back sooner, so the short branch gets pheromone sooner and attracts more ants.

**Does anything leave my device?** No. Everything runs in your browser.
