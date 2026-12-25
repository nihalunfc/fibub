---
name: Fair division
num: 4105
shelf: science
code: T1805
section: operations-research
title: "Fair division: cake cutting, goods and fair rent"
seoTitle: "Fair division: cake cutting, fair rent and goods split"
summary: "Split a cake, a list of goods or the rent fairly: divide and choose, Selfridge-Conway, round-robin, maximum Nash welfare, adjusted winner and envy-free rents, with an envy table that checks the result."
status: live
ads: false
order: 4105
icon: scale
works: offline
updated: 2026-12-08
related: [nash-equilibrium-solver, voting-systems, random-team-generator, secret-santa, combinatorics-calculator, apportionment]
sources:
  - "Brams, S. J. and Taylor, A. D. (1996), Fair Division: From Cake-Cutting to Dispute Resolution: divide and choose, Selfridge-Conway, adjusted winner."
  - "Steinhaus, H. (1948), The problem of fair division, Econometrica 16: lone divider. Dubins and Spanier (1961): last diminisher / moving knife."
  - "Caragiannis, I., Kurokawa, D., Moulin, H., Procaccia, A. D., Shah, N. and Wang, J. (2019), The unreasonable fairness of maximum Nash welfare, ACM TEAC 7(3): EF1 and Pareto optimality."
  - "Lipton, R. J., Markakis, E., Mossel, E. and Saberi, A. (2004), On approximately fair allocations of indivisible goods: EF1. Budish (2011) on round-robin."
  - "Su, F. E. (1999), Rental harmony: Sperner's lemma in fair division; Gal, Mash, Procaccia and Zick (2017), Which is the fairest (rent division) of them all? Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Tastes" }
  - { icon: scissors, label: "Divide" }
  - { icon: check, label: "Envy check" }
---

## What it does

Fair division asks how to share something when people want different things. Divide and choose is the oldest answer: one person cuts, the other chooses. The maths since then asks harder questions: what if there are three people, or the thing is a pile of indivisible goods, or the thing is a house and its rent? This tool runs the classic methods and then checks the result with an envy table: how much each person thinks each share is worth. A share is fair in the usual senses if it is proportional (everyone gets at least 1/n by their own measure), envy-free (nobody prefers anyone else's share) or equitable (everybody gets the same value).

Cake mode lets you paint how much each person likes each part of a cake, then runs divide and choose, Steinhaus's lone divider, the last diminisher or the Selfridge-Conway method, and draws the cuts. Goods mode handles indivisible items with round-robin, maximum Nash welfare or the adjusted winner method for two people. Rent mode finds a room for each housemate and prices so that nobody would swap. If you are choosing between options rather than sharing, see [[voting-systems]]; for the game theory of strategic choices see the [[nash-equilibrium-solver]]; and for random draws see [[secret-santa]].

## How to use it

1. Pick a ready-made example or a tab: Cake, Goods or Rent.
2. Cake: choose a method and the number of people, tap a name and paint what they like (taller means more). Everything recomputes as you paint. Under the picture the table shows each person's view of every share; red numbers are envy.
3. Goods and Rent: type one line per person, such as `Ana: 40 5 20`. An optional first line names the items: `Goods: Car, Piano, Sofa`.
4. Read the result lines: proportional, envy-free, envy-free up to one good (EF1), Pareto optimal. Use PNG, CSV or Copy result to keep it.

## What each setting does

- **Divide and choose**: for two people. The divider cuts into two pieces equal in their eyes; the other picks.
- **Lone divider**: for three. One person cuts three equal pieces, the others say which pieces they would accept; if no match exists, the other two share the rest by divide and choose.
- **Last diminisher**: for any number. A knife marks a piece worth 1/n to the first person; anyone may trim it; the last to trim takes it. Repeat with the rest.
- **Selfridge-Conway**: envy-free for three, with a cut, a trim, a choosing order and the trimmings shared.
- **Round-robin**: people take turns choosing their favourite remaining good.
- **Maximum Nash welfare**: tries every split and picks the one with the biggest product of everyone's values (everyone with a positive value first).
- **Adjusted winner**: two people spread 100 points; everything goes to the higher bidder, then goods move across, splitting at most one, until points are equal.
- **Fair rent**: each person's bids for each room; the rooms go where total bids are highest and the prices keep everyone envy-free, giving the worst-off person the most.

## Worked example

Two housemates share a 1000 rent. Ana bids 600 for the front room and 400 for the back; Ben bids 500 for each. Ana takes the front room at 550 and Ben the back at 450: Ana's surplus is 600 - 550 = 50 and Ben's is 500 - 450 = 50, and neither would swap. In Goods mode, Ana and Ben's adjusted-winner example (60, 30, 10 against 20, 30, 50 points) ends 70 to 70, with Ana keeping the house and one third of the boat.

## Broken cases

- **Proportional is not envy-free**: the last diminisher guarantees 1/n, but the "proportional but envious" example leaves someone jealous.
- **One item, two people**: no split is envy-free. Round-robin is still EF1: remove the item and the envy goes.
- **Equal values are not the same as no envy**: two people can get equal values and still each prefer the other's piece. Divide and choose is envy-free but the chooser usually gets more than the divider.
- **Negative rent**: in the "room that pays you" example the closet gets a rent of about -157. The tenant is paid, because that is what keeps everybody else from envying.
- **What it cannot do**: pieces are painted in 20 steps, people are assumed honest (these methods can be gamed), and the tool does not cover unequal entitlements.

## FAQs

**Is the cake really a cake?** It is any one-dimensional thing: a time slot, a stretch of land, a shared calendar.

**What does EF1 mean?** If one person envies another, taking away any one good from the envied bundle makes the envy disappear. It is the best that can always be achieved for indivisible goods.

**Is my data sent anywhere?** No. Everything runs in your browser.
