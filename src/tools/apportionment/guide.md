---
name: Apportionment
num: 4401
shelf: science
code: T2101
section: discrete-maths-and-graph-theory
title: "Apportionment: share seats fairly by Hamilton, Jefferson, Webster and more"
summary: "Share a fixed number of seats among states or parties by population or votes with five methods (Hamilton, Jefferson, Webster, Adams, Huntington-Hill), see the quota line and the divisor view, and test for the Alabama, population and new-states paradoxes."
seoTitle: "Apportionment calculator: Hamilton, Jefferson, Webster"
status: live
ads: false
order: 4401
icon: sliders
works: offline
updated: 2026-12-08
related: [voting-systems, power-indices, fair-division, stable-matching]
sources:
  - "M. L. Balinski and H. P. Young, Fair Representation: Meeting the Ideal of One Man, One Vote (Yale University Press, 1982; second edition Brookings Institution Press, 2001): the five methods, the quota rule, house monotonicity and the impossibility theorem that no method has all of them."
  - "The Alabama paradox is named after the 1880 US census, when Alabama would have received 8 seats in a 299-seat House but 7 in a 300-seat House under Hamilton's method. The numbers in the examples here are made up, not census figures."
  - "Huntington-Hill has been used to share the 435 seats of the US House of Representatives since 1941; Hamilton's method was used from 1850 to 1900. Party-list names: Jefferson's method is the D'Hondt method and Webster's method is the Sainte-Laguë method."
  - "All populations, votes and party names in the examples are invented for teaching. Real rules and results differ by country: check the official source before relying on any seat count."
flow:
  - { icon: pencil, label: "Enter counts" }
  - { icon: sliders, label: "Pick method" }
  - { icon: chart, label: "See quotas" }
  - { icon: check, label: "Paradoxes" }
---

## What it does

Apportionment is the problem of sharing a fixed number of whole seats among groups in proportion to their size. A country has 435 seats and 50 states; a council has 7 seats and 4 parties' votes. Exact shares come out with decimals (a state is owed 4.37 seats) and seats cannot be cut up, so someone has to round, and the rounds must add back to the right total. Different ways of doing that give different winners, and each way has a quirk. This tool lets you type your own counts, or use a ready-made example, and see five methods side by side.

**Hamilton** (largest remainder) gives every state its quota rounded down, then hands the leftover seats to the biggest fractional parts. **Jefferson** (D'Hondt), **Webster** (Sainte-Laguë), **Adams** and **Huntington-Hill** are divisor methods: divide every count by one common number and round, finding the number that makes the seats total right. They differ only in where they round. To see how people and parties argue over shares more widely, look at [[voting-systems]], [[power-indices]] and [[fair-division]].

## How to use it

1. Pick a ready-made example, or type names and counts in the rows (add or remove rows; up to 60). Choose States or Party list, which only changes the wording.
2. Set the number of seats to share (1 to 1,000).
3. Read the table: the quota, then each method's seats. A red ▼ or ▲ means the method broke the quota rule for that row. Tap a method's name to select it.
4. Look at the quota line, the divisor view and the paradox table, which all follow your numbers.
5. Optionally fill the "Later count" column with a second set of counts to test the population paradox.

## What each setting does

- **Seats to share**: the house size. Changing it by one is how the Alabama paradox shows up.
- **Method buttons** (the table headings): which method the quota line, divisor view and details follow.
- **Quota**: count × seats ÷ total count. The quota rule says a group should get its quota rounded down or up, nothing else.
- **Divisor slider**: for a divisor method, sets the common number. The seats under it add up to the house size only inside a window of divisors, which is printed under the slider.
- **Later count**: an optional second count for each row, used only by the population-paradox test.
- **New state box**: the population of an extra state used for the new-states test. The house grows by the seats that state is owed.

## Worked example

Ash 6,040, Birch 5,810 and Cedar 1,980 share 10 seats. The total is 13,830, so the quotas are 4.37, 4.20 and 1.43. Hamilton gives 4, 4 and 1 from the rounded-down parts, and the one leftover seat goes to the biggest remainder, Cedar's 0.43, so the result is 4, 4, 2. Now share 11 seats instead: the quotas are 4.80, 4.62 and 1.57, the floors are 4, 4, 1, and the two leftover seats go to the remainders 0.80 and 0.62, which are Ash and Birch. The result is 5, 5, 1: Cedar has lost a seat although the house got bigger. That is the Alabama paradox. Jefferson on 10 seats gives 5, 4, 1, with any divisor between 1,162 and 1,208.

## FAQs

**Which method is the fairest?** None wins on every measure. Balinski and Young showed that no method can both keep every group within its quota and avoid paradoxes like Alabama's. Hamilton keeps to the quota but is not house-monotone; the divisor methods never take a seat away when the house grows, but each can break the quota rule. Jefferson favours large groups, Adams small ones, and Webster and Huntington-Hill sit in between.

**Why does Huntington-Hill always give a seat to the tiniest state?** It treats the first seat as infinitely valuable, so every state with any population gets at least one. Adams does the same. In the US this fits the rule that each state has at least one representative.

**Is this how real elections count?** Party-list systems in many countries use D'Hondt or Sainte-Laguë, often with extra rules such as vote thresholds, regional lists and compensatory seats that are not modelled here. Check the official source for any real election.

**What is a tie?** Two groups with exactly equal claim to the last seat. The tool gives it to the one listed first and says so; real systems use a lot or a rule.

**What does the tool not do?** It does not know any real population or party and has no thresholds, no state boundaries and no real census data. It handles up to 60 rows and 1,000 seats.
