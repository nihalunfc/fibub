---
name: Guest list
num: 3763
shelf: documents
code: T1566
section: events-lists
title: "Guest list: wedding and party guest list with RSVPs, plus-ones and meal counts"
summary: "Keep a party or wedding guest list by household with RSVP status, plus-ones, meal choice and dietary needs. See how many are coming, the headcount by meal, import or export CSV and print the list. Nothing is stored unless you tick the box."
status: live
ads: false
order: 3763
icon: sliders
works: offline
updated: 2026-12-08
related: [seating-chart-maker, party-food-calculator]
sources:
  - "No outside figures: counts are simple sums of the rows you enter. CSV follows RFC 4180 quoting. Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Add guests" }
  - { icon: check, label: "RSVPs" }
  - { icon: table, label: "Counts" }
  - { icon: download, label: "CSV / print" }
---

## What it does

A guest list for a wedding, birthday, shower or any gathering. Each row is one guest with their household, reply (coming, maybe, not coming, or not replied yet), how many plus-ones they bring, their meal choice and any dietary needs. As you type, the top of the page shows how many people are coming, how many are still maybe or unanswered, and the headcount for each meal and each dietary need, so the caterer gets one clear number.

Everything stays on your device. By default nothing is saved at all: the list lives in this tab and goes when you close it. If you want it there next time, tick "Remember this list on this device"; there is a Clear button to wipe it. Once the list is firm, plan tables with [[seating-chart-maker]] and work out how much to cook or order with [[party-food-calculator]].

## How to use it

1. Press "Add a guest" and fill in the name and household. Use the same household spelling for family members so they are counted as one household.
2. Change "Reply" as answers come in, and put the number of plus-ones in the Plus-ones box.
3. Type the meal they chose (for example Chicken or Vegetarian curry) and any dietary needs, separated by commas.
4. Press "Download CSV" to open the list in a spreadsheet, or "Print the list" for paper.

## What each setting does

- **Reply**: only "Coming" guests count in the headcount, meals and dietary totals. "Maybe" shows separately, with an "up to" total if every maybe says yes.
- **Plus-ones**: extra people who come with that guest. They are counted in the headcount and eat the same meal as the guest. Give a plus-one their own row if they choose a different meal.
- **Meal and dietary needs**: matched ignoring capital letters, so "Fish" and "fish" are one meal.
- **Sort by household**: puts families together.
- **Import a CSV**: adds guests from a file with columns Household, Name, RSVP, Plus-ones, Meal, Dietary needs and Notes.

## Worked example

Asha Patel is coming with one plus-one (Vegetarian curry, vegetarian). Ravi Patel is coming (Chicken). Mei Chen is a maybe with one plus-one. Ada Okafor is not coming. Tom Smith has not replied. Coming = 2 + 1 = 3 people. Maybe = 2, not replied = 1, not coming = 1, so 7 people were invited in 4 households, and up to 5 could come. Meals: Vegetarian curry 2, Chicken 1. Dietary needs: vegetarian 2 (Mei's nut allergy is not counted until she says yes). Tom then replies yes and brings 2: coming becomes 6.

## FAQs

**Is my guest list private?** Yes. Names are never uploaded. With the remember box unticked, nothing is stored even in your browser.

**Can I use a spreadsheet?** Yes. Export a CSV, edit it in any spreadsheet, and import it again. Imports add to the current list, so clear it first if you want a fresh start.

**Why is a guest not counted in the meals?** Only guests with the reply "Coming" count there.

**How many guests can it hold?** Up to 1,000 rows from an import.
