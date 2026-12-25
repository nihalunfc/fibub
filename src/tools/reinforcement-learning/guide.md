---
name: Reinforcement learning
num: 4252
shelf: science
code: T1952
section: data-science-and-machine-learning
title: "Reinforcement learning: value iteration, Q-learning, SARSA and bandits you can watch (free)"
summary: "Paint a gridworld with walls, goals, pits and slippery moves, then watch value iteration, policy iteration, Q-learning and SARSA learn it with colours, arrows and learning curves. A bandit lab compares epsilon-greedy, UCB1 and Thompson sampling by regret."
seoTitle: "Reinforcement learning visualiser: Q-learning, SARSA"
status: live
ads: false
order: 4252
icon: target
works: offline
updated: 2026-12-08
related: [markov-chains, elo-calculator, optimiser-paths, genetic-algorithms, small-model-trainer, neural-network-toys, monte-carlo-integration]
sources:
  - "Value iteration, policy iteration and the Bellman equation: R. Bellman, Dynamic Programming (1957); R. S. Sutton and A. G. Barto, Reinforcement Learning: An Introduction, 2nd edition (2018), chapters 3 and 4."
  - "Q-learning and SARSA, and the cliff-walking comparison: Sutton and Barto (2018), section 6.4 and example 6.6."
  - "The 4 by 3 slippery world and its published utilities: S. Russell and P. Norvig, Artificial Intelligence: A Modern Approach (the 4 by 3 world, chapter 17 of the 3rd edition). This tool matches them to three decimals (their numbers include the cost of the cell you stand on; this tool shows only the reward still to come)."
  - "UCB1: P. Auer, N. Cesa-Bianchi and P. Fischer, Finite-time analysis of the multiarmed bandit problem, Machine Learning 47 (2002). Thompson sampling: W. R. Thompson, Biometrika 25 (1933). The regret floor: T. L. Lai and H. Robbins, Advances in Applied Mathematics 6 (1985). Drawings are fibub's own."
flow:
  - { icon: target, label: "Paint grid" }
  - { icon: sliders, label: "Set rewards" }
  - { icon: play, label: "Watch learn" }
  - { icon: curve, label: "Compare" }
---

## What it does

Reinforcement learning is learning by trying: an agent takes actions, gets rewards, and slowly works out which actions pay off. This tool shows it in the simplest world where everything can be seen, a grid. Each cell is a place the agent can stand, walls block it, the goal and the pit end the game, and a **slip chance** makes a move go sideways some of the time. The colour of a cell is its **value**, the total reward the agent expects to collect from there if it plays well, and the arrow is the move it would choose.

Four methods are on the buttons at the top. **Value iteration** and **policy iteration** know the whole map and work out the answer by dynamic programming (the Bellman equation). **Q-learning** and **SARSA** know nothing: they wander, get rewarded or punished, and learn by trial and error with an exploration chance ε. A fifth tab, **Bandits**, strips the problem down to a row of slot machines to show the trade-off between exploring and exploiting, with regret curves. To go further, see [[markov-chains]] for the maths of random moves, [[optimiser-paths]] for other ways to search for a best answer and [[genetic-algorithms]] for learning by evolution.

## How to use it

1. Pick an example, or tap cells to paint walls, a goal, a pit, a cliff or the start. You can also type the grid as text under "Grid text, size and numbers".
2. Use the sliders for the step reward (a small negative number makes the agent hurry), the goal and pit rewards, the slip chance and the discount γ.
3. In value iteration press **One sweep** to apply the Bellman update once, or **Run to convergence**. In policy iteration alternate **Evaluate** and **Improve**, or **Run until stable**.
4. For Q-learning and SARSA press **Run**. Both agents learn side by side in the same world; the two buttons at the top choose whose values and path you see. The dashed line is the path that agent would follow if it stopped exploring.
5. In Bandits, type the hidden win chances and press **Run the four strategies**.

## What each setting does

- **Step reward**: paid on every move. Negative values push the agent to finish quickly; positive values make it want to wander forever.
- **Slip chance**: the share of moves that turn 90 degrees left or right instead. High slip makes the agent keep away from pits.
- **Discount γ**: how much a reward one step later is worth compared with now. At 0 the agent is short-sighted; at 1 it values the far future fully.
- **Exploration ε**: the chance of a random move while learning. **Learning rate α**: how far each experience moves the estimate.
- **Inspect** (tap a cell) shows its four action values.

## Worked example

Choose the **slippery 4 by 3 world** and press Run to convergence. It settles after about 37 sweeps. Tap the start cell (bottom left): value 0.745. The textbook quotes 0.705 for the same cell because it counts the 0.04 cost of standing there; 0.745 minus 0.04 is 0.705. The arrows go up and around the long way, away from the pit, because 20% slips make the short way risky.

Now choose **cliff walking**. The best possible return is minus 13 (one step up, eleven along the top, one down). Run both learners for a few thousand episodes: Q-learning ends up preferring the 13-step path along the cliff edge, while SARSA, which learns the value of the way it really moves (random slips included), settles on a longer, safer path. In our checks (ε = 0.1, α = 0.1, 5,000 episodes) SARSA's path was 17 steps long, and while learning it earned clearly more per episode, because Q-learning keeps stepping off the cliff.

In the bandit tab, three arms with win chances 0.3, 0.5 and 0.7 over 5,000 pulls (average of 30 runs) give regret of about 109 for ε-greedy with ε = 0.1 (a straight line), about 84 for UCB1 and about 19 for Thompson sampling, both bending over like ln t.

## What it cannot do

It is a teaching gridworld: states are cells, there are no pictures or continuous values, and no neural networks (deep reinforcement learning replaces the table of values with a network). Learning curves come from one random run; press Reset for another.

## Broken cases to try

- **γ = 1 and no end state**: every step pays +1 and nothing ends the game, so the value is a sum that never stops growing. Value iteration never settles; the tool says so instead of showing a number.
- **ε = 0**: with no exploration the agent finds the near small prize first and never tries the far big one. Raise ε and run again.
- **A bandit that never explores**: pure greedy locks onto whichever arm looked good after one lucky pull.

## FAQs

**Why does Q-learning take the risky path?** It learns the value of the best possible next move, as if it would never slip again. SARSA learns the value of the move it really makes, including its own random mistakes, so it keeps away from the edge.

**What is regret?** The reward you lose compared with always pulling the best arm. Good strategies have regret that grows only like ln t: it keeps rising, but ever more slowly. The dashed grey line is the Lai and Robbins floor, the growth rate no strategy can beat in the long run.

**Why do the values look different from the textbook?** This tool pays the reward on entering a cell, so a cell's value is only the reward still to come. Add the cell's own step reward to compare with books that include it.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline once the page has loaded.
