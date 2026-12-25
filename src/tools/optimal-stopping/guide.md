---
name: Optimal stopping
num: 4103
shelf: science
code: T1803
section: applied-mathematics
title: "Optimal stopping: secretary problem and the 1/e rule"
seoTitle: "Optimal stopping: secretary problem calculator"
summary: "Work out when to stop looking and take the best you have seen: the secretary problem and 1/e rule, known scores, best average rank, house offers with search costs and the odds algorithm."
status: live
ads: false
order: 4103
icon: curve
works: offline
updated: 2026-12-08
related: [binomial-distribution-lab, distribution-explorer, combinatorics-calculator, random-variable, probability-tree]
sources:
  - "Ferguson, T. S. (1989), Who solved the secretary problem? Statistical Science 4(3), 282-289: the 1/e rule and its history."
  - "Gilbert, J. and Mosteller, F. (1966), Recognizing the maximum of a sequence, J. American Statistical Association 61: the known-scores thresholds and the limit 0.5801."
  - "Chow, Moriguti, Robbins and Samuels (1964), Optimal selection based on relative rank, Israel J. Math 2: the limit 3.8695 for the best average rank."
  - "Bruss, F. T. (2000), Sum the odds to one and stop, Annals of Probability 28(3), 1384-1391: the odds algorithm."
  - "McCall, J. J. (1970), Economics of information and job search, Quarterly J. of Economics 84: search with a cost per look. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: play, label: "Play" }
  - { icon: check, label: "Check" }
---

## What it does

Optimal stopping is the maths of deciding when to stop looking. Candidates, flats or offers arrive one at a time, you must say yes or no on the spot, and you can never go back. If you say yes too early you miss better ones; too late and the best has already gone by. The classic version is the secretary problem: n candidates arrive in random order, you can only compare each with the ones already seen, and you win only if you hire the single best. The answer is a rule: watch the first r candidates without hiring anyone, then hire the first one who beats all of those. The best r is close to n divided by e, which is 37% of the candidates, and then you win with probability about 1/e = 36.8%, however large n is.

This tool draws the chance of winning for every r, so you can see the peak and how flat it is. Five other tabs cover the relatives. **Known values** lets you use the scores themselves when they are evenly spread between 0 and 1. **Best rank** aims for a good-enough hire (lowest average rank). **Offers** covers selling a house with a fixed number of offers, or paying for each look. **Odds** is Bruss's odds algorithm for any list of chances. **Play it** lets you try the classic game with hidden scores. If you want to check the underlying counting afterwards, try the [[combinatorics-calculator]], and for the chances behind a single stage the [[binomial-distribution-lab]] and the [[probability-tree]].

## How to use it

1. Choose a ready-made example, or pick a tab: Classic, Known values, Best rank, Offers, Odds, Play it.
2. In Classic, type the number of candidates n and drag the slider for r, the number you skip. The dot on the chart moves along the curve and the chance of the best is shown above it. Press "Use the best r" for the exact optimum or "Use n/e" for the rule of thumb.
3. Press "Simulate 20 000 games" to check the formula with random orders. The simulated share lands within about a percentage point of the exact value.
4. Use PNG or CSV to download the chart or its numbers, and "Copy result" for one line of text.

## What each setting does

- **Candidates n**: how many will arrive (1 to 3000 in Classic). The chance of the best is exact for every n, from the formula (r/n) times the sum of 1/(k-1) for k from r+1 to n.
- **Skip the first r**: the training sample. You never hire from it, but you remember its best.
- **Known values**: the scores are random and evenly spread from 0 to 1, and you can see the actual score. The line shows how high a record score must be before you stop. It falls over time and reaches 0 for the last candidate.
- **Best rank**: you see only how each candidate ranks so far and want the smallest average final rank. The line shows the worst rank so far that you would still accept at each step.
- **Offers**: offers are evenly spread between the lowest and highest price. With a fixed number of offers the threshold falls as offers run out. With a cost per offer and no deadline, one fixed reservation price is best: the highest price minus the square root of (2 x cost x price range).
- **Odds**: type the chance that each candidate is a success. The odds p/(1-p) are added from the end until the sum reaches 1; you start watching there and stop at the first success.

## Worked example

With 100 candidates the best r is 37 and the chance of hiring the best is 37.10%, hardly above 1/e = 36.79%. With only 10 candidates the best r is 3 and the chance is 39.87%. With 100 candidates and a skip of 95 the chance falls to 4.9%, far below the 37% you get at the best r. For 10 offers on a flat 200 000 to 300 000 range with 10 offers left, the expected price with the best strategy is 286 110, against 250 000 if you took the first. When each look costs 5 000, the reservation price is 268 377 and you expect 3.16 looks. For the odds example with ten chances from 0.05 to 0.4 the tool tells you to start at candidate 8 and gives a 46% chance of catching the last success.

## Broken cases

- **n = 2**: every rule wins exactly half the time, so "skip n/e" says nothing useful. The 1/e result is about large n.
- **Skipping too many**: the best candidate was probably in the skipped part, and you end up with the last one.
- **If you could go back**: choose the best of everyone at the end and you win every time. The problem only exists because the decision is final. The Play it tab has a switch for this.
- **Real life is not the model**: real candidates can say no, you may know more than ranks, and you may want a good hire, not only the single best. The Best rank and Known values tabs show how the answer changes.

## FAQs

**Why 1/e?** For large n the chance is -x ln x with x = r/n, which peaks at x = 1/e with value 1/e.

**Is 37% of the time really the best I can do?** For hiring the single best from random order with only ranks visible, yes: no rule does better.

**What if I do not need the very best?** Use Best rank. Even when you only want a good one, you should look at about a quarter of the candidates before getting picky; the best average rank tends to 3.87.

**Is anything stored or sent?** No. Everything runs in your browser.
