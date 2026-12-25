---
name: Replicator dynamics
num: 3920
shelf: science
code: T1633
section: applied-mathematics
title: "Replicator dynamics: evolutionary game simulator on the triangle (hawk-dove, rock-paper-scissors, free)"
summary: "Type a payoff matrix for two or three strategies and see the replicator equation flow on the simplex: rest points, their stability, the ESS check, Moran drift in a finite population, and where numerical error breaks neutral cycles."
seoTitle: "Replicator dynamics simulator: ESS and simplex"
status: live
ads: false
order: 3920
icon: curve
works: offline
updated: 2026-12-08
related: [nash-equilibrium-solver, ode-solver, vector-field-plotter, chaos-explorer, numerical-integrators, equation-atlas, iterated-dilemma]
sources:
  - "Replicator equation and evolutionarily stable strategies: Taylor and Jonker (1978); Maynard Smith, Evolution and the Theory of Games (1982); Hofbauer and Sigmund, Evolutionary Games and Population Dynamics (1998)."
  - "Moran process fixation probability: Nowak, Sasaki, Taylor and Fudenberg (2004), Nature 428, 646-650; Nowak, Evolutionary Dynamics (2006)."
  - "Checked in tests/eqviz2/replicator-dynamics.mjs: hawk-dove mixed point V/C, stag-hunt threshold 3/4, rock-paper-scissors eigenvalues (l - w)/6 plus or minus i sqrt(3)(w + l)/6, conservation of x1 x2 x3 in the zero-sum game, and the Moran fixation formula against 20000 simulated runs."
flow:
  - { icon: table, label: "Payoffs" }
  - { icon: curve, label: "Flow" }
  - { icon: target, label: "Rest points" }
  - { icon: check, label: "ESS" }
---

## What it does

In evolutionary game theory a population plays a game: each member uses one strategy, and a strategy that earns more than average becomes more common. The **replicator equation** writes this as a differential equation for the share of each strategy: x′ᵢ = xᵢ × (payoff of i − average payoff). This tool takes a payoff matrix for two or three strategies and draws that flow. With three strategies every mix is a point in a triangle (corners are all of one strategy) and grey arrows show where the population is heading. With two strategies the mix is a point on a line and the picture shows the rate of change against the share.

It finds every rest point (a mix where nothing changes), works out its stability from the eigenvalues of the flow, and checks whether it is an evolutionarily stable strategy, one that no small group of mutants can invade. Tap the picture to release a path from any mix and read how the shares evolve. A second part simulates the Moran process, the finite-population version where chance and drift matter. To find the equilibria of one-off games use [[nash-equilibrium-solver]]; for the underlying equations in general see [[ode-solver]] and [[vector-field-plotter]].

## How to use it

1. Choose a classic game (hawk-dove, prisoner's dilemma, stag hunt, three flavours of rock-paper-scissors), or choose 2 or 3 strategies and type your own matrix: the number in row i, column j is what strategy i earns against strategy j.
2. Tap the triangle (or the line) to start paths. Add a random start, or clear the paths.
3. Read the rest-point list: filled green means stable, open red unstable or a saddle, a diamond is a neutral centre, and "ESS" marks the evolutionarily stable ones.
4. Switch between Runge-Kutta 4 and Euler and change the step to see numerical error.
5. In the Moran card set the population N and the selection strength w, and press Run.

## What each setting does

- **Method.** Runge-Kutta 4 is accurate. Euler is the simplest rule and drifts, which matters for cycles.
- **Step h and run time T.** The step of the numerical method and how long each path runs.
- **Selection strength w** (Moran): 0 means payoffs are ignored and everything is luck; 1 means fitness is the payoff itself.
- **Population N** (Moran): small populations drift more.

## Worked example

Hawk-dove with prize V = 2 and fight cost C = 4 has payoff matrix [[−1, 2], [0, 1]]. The mixed rest point has V/C = 50 % hawks, it is stable and it is an ESS. In the rock-paper-scissors game with win +w and loss −l the centre has eigenvalues (l − w)/6 ± i√3(w + l)/6: for w = l = 1 these are ±0.577i, so the shares cycle for ever, and x₁x₂x₃ is conserved. With w = 2, l = 1 the real part is −1/6 and the cycles spiral in; with w = 1, l = 2 they spiral out. Using Euler with step 0.1 for 300 time units on the neutral game drops x₁x₂x₃ from 0.030 to about 10⁻⁹: the loop is destroyed by the method, not by the game. In a Moran process of 20 players in a prisoner's dilemma with w = 0.3, a lone defector takes over with probability 29.8 %, against 5 % for pure luck, and a lone cooperator with only 0.02 %.

## FAQs

**What is an ESS?** A strategy that, once common, does better than any rare mutant. Every ESS is a stable rest point of the replicator flow, but a stable rest point is not always an ESS in general matrices.

**Why does the neutral game need Runge-Kutta?** Its cycles are closed loops, so any tiny systematic error turns them into spirals. Even Runge-Kutta slowly drifts if the step is large (the second broken example).

**What if all payoffs are equal?** Then no share ever changes and every point is a rest point. The tool says the game is flat instead of listing points.

**Is anything sent anywhere?** No. It all runs in your browser.
