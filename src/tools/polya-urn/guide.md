---
name: Pólya urn
num: 4257
shelf: science
code: T1957
section: statistics
title: "Pólya urn: random limits, Beta law and Chinese restaurant process (free)"
summary: "Draw a ball, put it back with more of the same colour: watch many runs settle at random limits that follow a Beta law, test exchangeability, try urns that add the other colour, and seat customers in a Chinese restaurant."
seoTitle: "Pólya urn simulator: Beta limit, rich get richer"
status: live
ads: false
order: 4257
icon: sliders
works: offline
updated: 2026-12-08
related: [distribution-explorer, bayesian-ab-test, markov-chains, combinatorics-calculator, random-graphs, branching-processes]
sources:
  - "G. Pólya and F. Eggenberger, Über die Statistik verketteter Vorgänge, Zeitschrift für angewandte Mathematik und Mechanik 3 (1923), 279-289, and G. Pólya, Sur quelques points de la théorie des probabilités, Annales de l'Institut Henri Poincaré 1 (1930), 117-161: the urn and its beta-binomial law."
  - "B. de Finetti, La prévision: ses lois logiques, ses sources subjectives, Annales de l'Institut Henri Poincaré 7 (1937): exchangeable sequences are mixtures of independent ones. D. Blackwell and J. B. MacQueen, Ferguson distributions via Pólya urn schemes, Annals of Statistics 1 (1973), 353-355."
  - "W. J. Ewens, The sampling theory of selectively neutral alleles, Theoretical Population Biology 3 (1972), 87-112, and F. M. Hoppe, Pólya-like urns and the Ewens sampling formula, Journal of Mathematical Biology 20 (1984), 91-94: the restaurant process and its seating probabilities. The Chinese restaurant name is due to D. Aldous (1985)."
  - "R. Pemantle, A survey of random processes with reinforcement, Probability Surveys 4 (2007), 1-79: generalised urns, including those that add balls of the other colour."
  - "The Beta limit, the beta-binomial pmf, the Ewens probabilities and the expected number of tables sum alpha / (alpha + i) are checked in the tool's tests, against exact values and against simulation."
flow:
  - { icon: sliders, label: "Set urn" }
  - { icon: play, label: "Run many" }
  - { icon: curve, label: "Beta law" }
  - { icon: eye, label: "Compare" }
---

## What it does

Put one red and one blue ball in an urn. Draw a ball at random, look at it, and put it back together with one more ball of the same colour. Repeat. If red gets ahead, it becomes more likely to be drawn, so it gets further ahead: rich get richer. What does the fraction of red balls do in the long run? It does not go to 1/2, and it does not wander for ever: in each run it settles to a limit, but the limit is itself random and differs from run to run. With one ball of each colour at the start, the limit is equally likely to be anywhere between 0 and 1.

This tool runs hundreds of urns at once, draws the fraction of red balls over time for each, and compares the spread of final fractions with the Beta law that theory predicts. You can also change the rules, try urns that add the other colour, draw balls by hand, and switch to the Chinese restaurant process, the Pólya urn with endlessly many colours. For the probability distributions behind the picture see [[distribution-explorer]], for updating beliefs with data in the same Beta form see [[bayesian-ab-test]], and for chains of dependent steps see [[markov-chains]].

## How to use it

1. Pick an example, or set the start (red and blue balls), how many balls of the drawn colour are added, how many of the other colour are added, the number of draws and the number of runs.
2. Read the top chart: each blue line is one run. The bottom chart is a histogram of where the runs ended, with the theoretical curve in vermillion.
3. Press Run again for a fresh sample, and use Draw a ball to play one urn by hand.
4. Check the table of orders: the chance of red, red, blue is the same as red, blue, red and blue, red, red.
5. Switch to Restaurant for the process with a new colour (table) allowed at each step.

## What each setting does

- **Red and blue at the start**: the starting counts, which need not be whole numbers (the theory works with 1.5 balls).
- **Added of the colour drawn**: the reinforcement c. With c = 1 and a red and b blue at the start, the limit has the Beta(a / c, b / c) law.
- **Added of the other colour**: adds balls of the opposite colour after each draw. Any positive amount turns the urn into a self-correcting one.
- **Draws and runs**: how long each urn runs, and how many urns are simulated.
- **Strength α** (Restaurant tab): customer m + 1 starts a new table with chance α / (m + α), otherwise sits beside a randomly chosen earlier customer.

## Worked example

Start with one red and one blue ball and add one ball of the colour drawn. After 10 draws the number of red draws is equally likely to be 0, 1, 2 ... 10, with chance 1/11 = 9.09% each (Laplace's old result). In the long run the fraction of red is uniform on 0 to 1. Start with 2 red and 3 blue instead: the limit follows Beta(2, 3), mean 0.4 and standard deviation 0.2. The chance of red then blue is 2/5 × 3/6 = 1/5, and blue then red is 3/5 × 2/6 = 1/5: the same. In the restaurant with α = 1, the expected number of tables after 100 customers is 1 + 1/2 + 1/3 + ... + 1/100 = 5.19, close to ln(100) + 0.58.

## When it breaks

- **Adding the other colour.** If balls of the other colour are added, the fraction tends to 1/2 in every run: there is no random limit, the histogram is a narrow spike, and the order of draws matters (red then blue no longer has the same chance as blue then red).
- **Adding nothing.** Then the fraction never moves from its start.
- **α = 0.** In the restaurant nobody ever starts a new table, so there is one table whatever n is.
- **Slow settling.** The limit is only a limit: after 100 draws the fraction can still move a lot if the start was small. Runs of a few hundred draws show the Beta shape only roughly.

## FAQs

**Why is the limit random?** The first few draws make a big difference because the urn is small; once the fraction leans one way, later draws barely undo it. The early luck is kept.

**What is exchangeability?** The chance of any sequence of draws depends only on how many of each colour appear, not on their order. De Finetti showed that such a sequence behaves like independent draws with an unknown bias, here the random limit.

**What does this have to do with networks and genes?** The same rich-get-richer rule drives preferential attachment in networks, the sizes of species and of cities, and the Ewens law for gene variants.

**Does anything leave my device?** No, it all runs in your browser.
