---
name: Baby name shortlist
num: 3281
shelf: everyday
code: T1262
section: baby-care
title: "Baby name shortlist: rate names together and see how they sound with the surname"
summary: "Add the names you like (no name database), let each parent rate them from 1 to 5, and see a combined ranking, initials, syllables, how the full name flows with your surname, nickname notes and a printable list. Kept only if you opt in."
status: live
ads: false
order: 3281
icon: star
works: offline
updated: 2026-12-05
related: [due-date-calculator, baby-growth-percentile, baby-feeding-log, budget-calculator]
sources:
  - "No outside data and no name database: you type the names. The ranking is simple arithmetic on the ratings (the average of the scores given, so a name only one parent has rated is not penalised; ties go to the smaller disagreement, then the order added). The syllable count is a rough rule of vowel groups and can be wrong for names like Noah, so you can type your own. Nothing is stored unless you tick the box (localStorage in this browser only). Checked 2026-12-05."
flow:
  - { icon: pencil, label: "Add names" }
  - { icon: star, label: "Rate" }
  - { icon: check, label: "Ranking" }
  - { icon: download, label: "Print" }
---

## What it does

This is a shared notepad for choosing a baby's name. Add every name either of you likes, give each a score from 1 to 5 as parent A and as parent B, and the page ranks them by the combined score. Under each name it shows the full name with your surname and middle name, the initials, a rough syllable count and a few gentle checks: the name might run into the surname when spoken (Ellen Nelson), or both start with the same letter. You can add nickname notes, for example what Alexander might become.

There is no list of names to pick from. This is only for sorting yours. Nothing is sent anywhere, and your list is saved only if you tick the box. For planning around the birth, see [[due-date-calculator]]; for after, try [[baby-feeding-log]].

## How to use it

1. Type the surname and an optional middle name. Rename the two parents if you like.
2. Press "Add name" for each name and fill in the ratings and notes.
3. Read the ranking at the bottom, and press "Print list" for a copy to take away.
4. Tick "Keep on this device" only if you want it back next visit. "Clear all" deletes everything.

## What each setting does

- **Ratings (1 to 5)**: 5 is a favourite, 1 a reluctant maybe, "-" means not rated yet. A name rated by only one parent is ranked by that one score; the ranking list also shows the total points.
- **Syllables**: an estimate; type a number to override.
- **Initials**: first, middle and last initials, so you can check they spell nothing awkward.
- **Keep on this device**: off by default.

## Worked example

Surname Smith. Aria is rated 5 by parent A and 4 by B (total 9), Noah 4 and 5 (total 9), Maya 3 and 5 (total 8). Their averages (4.5, 4.5 and 4) put Aria and Noah level with a one-point gap each, so the order you added them breaks the tie: Aria, Noah, Maya. Aria's initials are A. S. and the estimated syllables 3.

## FAQs

**Does it suggest names?** No; that keeps it small and private.

**Is the list shared with my partner?** Not by the page. Use one device together, or print the list.
