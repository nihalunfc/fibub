---
name: Markov chains
num: 3324
shelf: science
code: T1301
section: discrete-maths-and-graph-theory
title: "Markov chains: transition matrix, stationary distribution, absorption and continuous-time generator"
summary: "Type a transition matrix or a generator and get its state graph, P^n in exact fractions, stationary distributions, communicating classes, periods, absorption probabilities, mean first-passage times and a simulated path."
seoTitle: "Markov chain calculator: stationary and absorption"
status: live
ads: true
order: 3324
icon: sliders
works: offline
updated: 2026-12-08
related: [matrix-calculator, graph-algorithms, distribution-explorer, random-walk-diffusion, combinatorics-calculator, polya-urn, card-shuffling, hidden-markov]
sources:
  - "Norris, J. R. (1997), Markov Chains, Cambridge University Press: classes, periods, stationary distributions, hitting times and continuous-time chains. Kemeny, J. G. and Snell, J. L. (1960), Finite Markov Chains, Van Nostrand: the fundamental matrix N = (I − T)^-1, absorption probabilities and the variance of absorption time."
  - "Jensen, A. (1953), Markoff chains as an aid in the study of Markoff processes, Skandinavisk Aktuarietidskrift 36: uniformisation, used here to compute exp(Qt). Brin, S. and Page, L. (1998), The anatomy of a large-scale hypertextual web search engine, Computer Networks 30: the PageRank damping idea in the preset."
  - "Checked against numpy and scipy (scipy.linalg.expm, numpy.linalg.solve, matrix_power and eig) on the five presets and a chain with transient states, a periodic class and an absorbing state: 24 checks in the tests."
flow:
  - { icon: table, label: "Matrix" }
  - { icon: curve, label: "Graph" }
  - { icon: sigma, label: "Long run" }
  - { icon: play, label: "Simulate" }
---

## What it does

A Markov chain describes something that hops between a few states, where the next state depends only on the current one: weather, a gambler's money, a page being visited, a queue length. This tool does the everyday jobs people open MATLAB's dtmc or R's markovchain package for. Paste a **transition matrix** (or, for continuous time, a **generator** Q), name the states, and it draws the **state graph**, finds the **communicating classes** (which are recurrent and which are transient), the **period** of each class, the **stationary distribution(s)**, the **mean first-passage and return times**, and, if the chain can be absorbed, the **fundamental matrix, absorption probabilities and expected steps**.

Everything is worked out in **exact fractions** (so 21/46, not 0.4565217...), including P^n for up to 200 steps. A seeded **simulation** runs a path and compares the empirical frequencies with the stationary distribution. The **continuous-time** mode computes P(t) = exp(Qt) and the stationary distribution of a generator.

Build the matrix by hand first with the [[matrix-calculator]], study the graph with [[graph-algorithms]], or compare with a walk in space in [[random-walk-diffusion]].

## How to use it

1. Pick an example (weather, gambler's ruin, random walk on a cycle, PageRank-style, birth-death queue) or type your own. State names go in the first box, separated by commas; the matrix goes below, one row per line, entries as fractions (`1/3`) or decimals (`0.25`).
2. If the rows do not add to 1 you get a message naming the row; **Scale each row to add to 1** fixes it when you typed counts.
3. Read **Structure** (classes, periods, the graph), **Long run** (stationary distribution, first-passage times), **Absorption** (if there are transient states), and **After n steps**. Choose fractions or decimals for all tables.
4. In **Simulate a path** pick the start, the number of steps and a seed. The same seed always gives the same path. **Download** buttons give CSV files and an image, PDF or Word report.

## What each option does

- **Discrete time: transition matrix P**: entry (i, j) is the chance of going from i to j in one step; each row adds to 1.
- **Continuous time: generator Q**: off-diagonal entries are rates of jumping from i to j, the diagonal is minus the total rate out, so each row adds to 0.
- **Starting distribution**: where the chain starts, used for the distribution after n steps (or time t) and the plot.
- **Steps n / time t**: n up to 1,000,000 (exact fractions up to 200, decimals beyond), t as any non-negative number.
- **Mean first-passage times**: row i, column j is the average number of steps (time) to first reach j from i; the diagonal is the mean return time, which equals 1/π_j for a recurrent state. ∞ appears when the chain may never get there.

## The method

Classes come from reachability: two states communicate if each can reach the other. A class is closed (recurrent) if nothing leaves it, otherwise transient. The period of a class is the gcd of (level(u) + 1 − level(v)) over its edges u → v, with levels from a breadth-first search. Stationary distributions solve πP = π (or πQ = 0) with Σπ = 1 on each closed class, exactly. With transient states T and exits R, N = (I − T)^-1 gives expected visits, t = N·1 the expected steps, B = N R the absorption probabilities and (2N − I)t − t∘t the variance of the number of steps. First-passage times solve m = 1 + P' m on the states that reach the target with certainty. P^n uses exact fraction arithmetic and repeated squaring. exp(Qt) uses uniformisation: with Λ ≥ max|q_ii| and U = I + Q/Λ, exp(Qt) = Σ e^(−Λt) (Λt)^k / k! · U^k, which only adds non-negative numbers and is stable for large t.

## Worked example

The weather preset: from Sunny the next day is Sunny 7/10, Cloudy 2/10, Rainy 1/10; from Cloudy 3/10, 4/10, 3/10; from Rainy 2/10, 3/10, 5/10. The stationary distribution is π = (21/46, 13/46, 6/23) ≈ (0.4565, 0.2826, 0.2609), and the mean return time to Rainy is 1/π = 23/6 ≈ 3.83 days. After 5 days starting from Sunny the distribution is (0.46848, 0.2794, 0.25212), already close to π. Gambler's ruin with a fair coin and goal 5: starting with 2 you reach 5 with probability 2/5 and the game lasts 6 steps on average. These numbers were checked with numpy.

## Kemeny's constant and chains from graphs

For a chain where every state can reach every other, the Long run section shows Kemeny's constant K = the sum over j ≠ i of π_j m_ij, where m_ij is the mean first-passage time from i to j. Pick a target with the long-run probabilities and K is the average time to reach it; it is the same from every start. It also equals trace(Z) − 1 with Z = (I − P + 1π)⁻¹, and the sum of 1/(1 − λ) over the eigenvalues λ ≠ 1 of P (for a generator: the sum of 1/(−λ)). A small K means fast mixing. Example: the weather preset gives K = 70/23 ≈ 3.043 steps. Under "Build the chain from a graph" you type one edge per line ("A B" or "A B 2" with a weight), and the tool fills the matrix of the random walk (weight over total weight at each node), with options for one-way edges and a lazy walk that stays put half the time. A 5-cycle with one chord gives K = 245/66 ≈ 3.712, the value in Kooij and Dubbeldam (2025).

## Limits

MATLAB and R can also fit chains from data, handle chains with thousands of states, and work with hidden Markov models; this tool takes a matrix you type, up to 30 states, and the drawing is shown up to 12 states. Matrix power and linear solves use exact fractions, so very long decimal inputs make the numbers large but never inexact. exp(Qt) is floating point (accurate to about 1e-13).

## FAQs

**Why does P^n not settle for the cycle preset?** The chain has period 2: it can only return to a state after an even number of steps. The stationary distribution (uniform) still exists and is the long-run fraction of time.

**What if there are several stationary distributions?** The chain has several closed classes. The tool shows one per class; any mix of them is also stationary. The "long-run fraction" table says where each start ends up.

**Do I need rows to add to exactly 1?** Yes, exactly, because the arithmetic is exact. Use fractions, or press the scaling button.

**Is anything sent anywhere?** No. It all runs in your browser and works offline once the page has loaded.
