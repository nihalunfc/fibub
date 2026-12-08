---
name: Hidden Markov models
num: 4397
shelf: science
code: T2097
section: statistics
title: "Hidden Markov models: forward, Viterbi and Baum-Welch explained with pictures (free)"
summary: "Hidden states emit symbols you can see. Type the transition and emission matrices, simulate sequences, then watch the forward algorithm, posterior bands, the Viterbi trellis and Baum-Welch learning, plus underflow, local maxima and label switching."
seoTitle: "Hidden Markov model visualiser: Viterbi, Baum-Welch"
status: live
ads: false
order: 4397
icon: curve
works: offline
updated: 2026-12-08
related: [markov-chains, bayesian-updating, sequence-alignment, entropy-calculator, gaussian-process]
sources:
  - "L. Rabiner, A tutorial on hidden Markov models and selected applications in speech recognition, Proceedings of the IEEE 77(2), 1989: forward-backward, scaling, Viterbi and Baum-Welch as implemented here."
  - "L. Baum, T. Petrie, G. Soules and N. Weiss, Annals of Mathematical Statistics 41 (1970): re-estimation never lowers the likelihood. A. Viterbi, IEEE Transactions on Information Theory 13 (1967)."
  - "The umbrella world is the example of S. Russell and P. Norvig, Artificial Intelligence: A Modern Approach; the healthy-or-fever model (best path Healthy, Healthy, Fever, probability 0.01512) is the standard Viterbi textbook example. Both are checked in the tests."
  - "The DNA, die and word models use illustrative numbers, not measured ones. Everything is worked out in your browser."
flow:
  - { icon: table, label: "Matrices" }
  - { icon: play, label: "Simulate" }
  - { icon: curve, label: "Infer" }
  - { icon: check, label: "Learn" }
---

## What it does

In a hidden Markov model (HMM) something you cannot see, the **hidden state**, moves from step to step by fixed probabilities (the transition matrix), and at every step it shows you a **symbol** with probabilities that depend on the state (the emission matrix). Rainy or sunny weather is hidden and umbrellas are seen; a stretch of DNA is "island" or "background" and the letters are seen; a word's type is hidden and the word is seen.

Type the three tables, or pick a preset (weather from umbrellas, healthy or fever, CpG islands in DNA, a fair and a loaded die as a classroom example, parts of speech). Simulate a sequence, or type your own symbols. The tool then shows the **likelihood** of the data (forward algorithm), the probability of each state at each step using all the data (forward-backward, drawn as stacked bands), the single **best path** (Viterbi, drawn on a trellis) and what **Baum-Welch** learns when it sees only the data. For the plain Markov chain without hiding, see [[markov-chains]]; for updating beliefs from evidence one step at a time, see [[bayesian-updating]]; for aligning sequences, see [[sequence-alignment]].

## How to use it

1. Pick an example or a preset and edit any number. Rows that do not add up to 1 are flagged and scaled for the calculation.
2. Press "Simulate from the model", or type symbols separated by spaces (for one-letter symbols such as DNA you can type them together: ACGGT).
3. Read the bands: the more of one colour, the more sure the model is of that state. With simulated data the true states are drawn under the bands so you can see where the model is right and wrong.
4. Move the window start to scroll along a long sequence. The trellis shows 12 steps of it.
5. In the last card press Learn: it starts from a random model and improves it round by round. The log-likelihood curve rises every round; the dashed line is the true model's value.

## What each setting does

- **Length and random seed**: how many steps to simulate, and which random sequence.
- **Start, transitions, emissions**: the model. Raising the stay-in-place probability makes states last longer; making two states emit alike makes them harder to tell apart.
- **Random start (Baum-Welch)**: which random first guess the learner uses. Different starts can end in different places.
- **Round shown**: step back through the learning rounds.

## Worked example

Healthy or fever with the observations normal, cold, dizzy: the best path is Healthy, Healthy, Fever, with probability 0.01512, while the total probability of the data over all paths is 0.0363. In the umbrella world with two umbrella days, the chance of rain on day 2 is 0.883. For long sequences, 1500 weather steps have probability about e to the power minus 1002, around 10 to the power minus 435; a plain forward pass multiplies its way down to exactly 0 at step 1109, while the scaled pass (dividing by the total at each step) or logs give -1002.4 with no trouble. With a sticky weather model (stay 0.9) and 1500 simulated steps, Baum-Welch from random start 3 reaches a log-likelihood of -715.1 against -719.2 for the true model (the data fit the learned one slightly better). Start 4 gets stuck at -1033.4, a plateau where both states emit alike, and start 1 reaches the same -715.1 as start 3 but with the two states swapped (label switching).

## What it cannot do

It handles discrete symbols (no continuous or Gaussian emissions), one sequence at a time, and 2 to 3 states in the presets (you can type any numbers but not add states). The CpG, die and word models are illustrations, not research-grade models; real gene finders and taggers have many more states and learn them from large data sets. Baum-Welch finds a local maximum, never a guaranteed best.

## FAQs

**What is the difference between forward-backward and Viterbi?** Forward-backward gives each step its own probabilities for each state, using all the data. Viterbi gives the one best whole path. The most probable state at each step can differ from the best path, even to the point that the stitched-together states are not a possible path.

**Why do probabilities underflow?** Each step multiplies by numbers below 1. After a few hundred steps the product is smaller than a computer can store and becomes 0. Scaling each step, or adding logarithms (as Viterbi does here), keeps the numbers usable.

**Why do two runs of Baum-Welch disagree?** The likelihood has several peaks and EM climbs the nearest one. Also, hidden states have no names: two runs can find the same model with the states in swapped order (label switching). Compare their emissions, not their numbers.

**Is anything uploaded?** No. Everything runs in your browser.
