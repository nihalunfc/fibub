---
name: Card shuffling
num: 4356
shelf: science
code: T2056
section: statistics
title: "Card shuffling: how many shuffles mix a deck of cards (free)"
summary: "See why about seven riffle shuffles mix 52 cards, with the exact distance from random after each shuffle, perfect shuffles that return the deck, slow shuffles, guessing a poorly shuffled deck, and the naive-swap bug."
seoTitle: "How many shuffles mix a deck? Riffle shuffle calculator"
status: live
ads: false
order: 4356
icon: sliders
works: offline
updated: 2026-12-08
related: [markov-chains, probability-paradoxes, central-limit, combinatorics-calculator, hundred-prisoners]
sources:
  - "D. Bayer and P. Diaconis, Trailing the dovetail shuffle to its lair, Annals of Applied Probability 2 (1992), 294-313: the exact distance after k riffles, the rising-sequence formula and the figure for 52 cards (5 shuffles 0.924, 6 shuffles 0.614, 7 shuffles 0.334, 10 shuffles 0.043)."
  - "E. N. Gilbert, Theory of shuffling, Bell Laboratories technical memorandum (1955), and J. Reeds (1981, unpublished): the riffle model used here, called Gilbert-Shannon-Reeds."
  - "P. Diaconis, R. L. Graham and W. M. Kantor, The mathematics of perfect shuffles, Advances in Applied Mathematics 4 (1983), 175-196: out-shuffles and in-shuffles and the orders of 2."
  - "D. Aldous and P. Diaconis, Shuffling cards and stopping times, American Mathematical Monthly 93 (1986), 333-348: top-to-random and the strong stationary time n H(n-1) + 1. P. Diaconis and M. Shahshahani, Generating a random permutation with random transpositions, Zeitschrift fuer Wahrscheinlichkeitstheorie 57 (1981), 159-179. R. Pemantle, Analysis of the overhand shuffle, Journal of Theoretical Probability 2 (1989), 37-49."
  - "R. Durstenfeld, Algorithm 235: random permutation, Communications of the ACM 7 (1964), 420, and D. Knuth, The Art of Computer Programming, volume 2, Algorithm P: the Fisher-Yates shuffle. The bias of the naive swap is worked out exactly in the tool's tests. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick shuffle" }
  - { icon: play, label: "Shuffle" }
  - { icon: curve, label: "Distance" }
  - { icon: check, label: "Compare" }
---

## What it does

How many times must you shuffle a deck before its order is truly random? For the usual riffle shuffle, where you cut the deck and zip the halves together, the answer for 52 cards is about seven. Bayer and Diaconis proved it in 1992 by working out, exactly, how far the deck's order is from perfectly random after each shuffle. The distance stays near 1 for four shuffles, then drops fast: 0.92 after 5, 0.61 after 6, 0.33 after 7, 0.04 after 10.

This tool draws that exact curve for any deck size, lets you riffle a deck yourself and see its rising sequences, and compares it with other ways of mixing: perfect (faro) shuffles that bring the deck back to the start, top to random, overhand, and random swaps. It also plays the guessing game that exploits a poorly shuffled deck, and shows why the "obvious" computer shuffle, swapping each card with any card, is biased. For the mathematics of chains that settle down see [[markov-chains]], for surprising chances see [[probability-paradoxes]], and for counting orders see [[combinatorics-calculator]].

## How to use it

1. Pick an example or one of the five tabs: **Riffle** (the exact curve and a deck to shuffle), **Perfect** (faro shuffles), **Slow** (other shuffles compared), **Guess** (the guessing game) and **Bug** (naive swap against Fisher-Yates).
2. Set the number of cards. Results update when you leave the box.
3. Use the PNG and CSV buttons to keep a chart or its numbers.

## What each setting does

- **Cards**: the size of the deck; a deck of n cards has n! possible orders (52! is about 8 x 10^67).
- **Riffle once / twice**: shuffles your deck. Each colour is one rising sequence, a run of cards that stay in increasing order. One riffle leaves at most 2.
- **Out-shuffle / in-shuffle**: a perfect shuffle with the top card staying on top (out) or going second (in).
- **Shuffle, Shuffles, Decks averaged**: the slow-shuffle comparison; many decks are shuffled and the average "how unmixed" score is plotted. It blends neighbouring cards still together and how far cards have moved. It is a quick look, not the exact distance.
- **Overhand cut chance**: the chance that each card starts a new packet in an overhand shuffle.
- **Riffle shuffles before the game**: how many riffles the deck has had before you guess its cards.

## Worked example

With 52 cards the exact distances from random are 1.000 after 4 riffles, 0.924 after 5, 0.614 after 6, 0.334 after 7, 0.167 after 8 and 0.043 after 10 (the tool shows them). A deck riffled once or twice is far from random. After eight perfect out-shuffles 52 cards are back in their starting order, because 2^8 = 256 = 5 x 51 + 1, whereas 52 in-shuffles are needed. Swapping each of 3 cards with any of the 3 gives 3^3 = 27 equally likely paths onto 6 orders, so the orders cannot be equally likely: the counts are 4, 4, 4, 5, 5 and 5.

## When it breaks

- **One or two riffles.** The deck keeps 2 or 4 rising sequences and is nearly as far from random as it could be; a guesser who knows the old order scores far above the 4.5 a random deck gives.
- **Perfect shuffles.** They look like thorough mixing but are completely predictable: 8 out-shuffles undo themselves.
- **Naive swap.** The n^n choices cannot divide equally among n! orders (3^3 = 27 over 6), so some orders are more likely. Use Fisher-Yates.
- **The slow-shuffle score.** It only sees coarse order and has a noise floor near 0.05, so it settles earlier than the true distance. Exact distances are shown only for riffles.
- **The model.** The riffle model is an idealisation; a real riffle by hand is a little less even.

## FAQs

**Is seven always enough?** For 52 cards it is where the distance drops below about a third and then halves with every shuffle. For other games, such as when each hand matters a lot, a few more are used. Casinos use shuffling machines instead.

**Why does the distance fall so suddenly?** After about (3/2) log2 n shuffles the number of rising sequences gets large enough to cover all orders. Before then there are orders the shuffle cannot make at all.

**What does the guessing game show?** A deck riffled once stays two interleaved runs, so each next card is a continuation of a run. Any guess at a perfectly mixed deck is right 4.5 times out of 52 on average.

**Does anything leave my device?** No. Everything is calculated in your browser.
