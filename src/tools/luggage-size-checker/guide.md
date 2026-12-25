---
name: Luggage size checker
num: 3289
shelf: everyday
code: T1270
section: reminders-travel
title: "Luggage size checker: will my bag fit the airline's cabin and checked limits?"
summary: "Type your bag's size and weight in cm or inches and see at once whether it fits the cabin, personal item and checked bag limits of major airlines flying to Canada, the US, the UK, India and the Gulf, and by how much it is over."
status: live
ads: false
order: 3289
icon: ruler
works: offline
updated: 2026-12-05
related: [jet-lag-planner, unit-converter, trip-sheet, travel-insurance]
sources:
  - "Air Canada, carry-on baggage page: standard bag 23 x 40 x 55 cm, personal item 33 x 43 x 16 cm, no weight limit (checked 2026-12-05)."
  - "WestJet, carry-on baggage page: 56 x 23 x 36 cm and personal item 41 x 15 x 33 cm (checked 2026-12-05)."
  - "American Airlines, carry-on baggage page: 56 x 36 x 23 cm and personal item 45 x 35 x 20 cm (checked 2026-12-05)."
  - "Delta Air Lines, carry-on baggage page: 56 x 35 x 23 cm, 114 cm length plus width plus height (checked 2026-12-05)."
  - "British Airways, baggage essentials page: hand bag 56 x 45 x 25 cm, under-seat bag 40 x 30 x 15 cm, checked bag 90 x 75 x 43 cm and 23 kg (checked 2026-12-05)."
  - "Jet2, baggage page: hand luggage 56 x 45 x 25 cm and 10 kg, under-seat 40 x 30 x 20 cm, hold bag 22 kg (checked 2026-12-05)."
  - "Air India, cabin baggage and checked baggage allowance pages: cabin 55 x 40 x 20 cm, 115 cm total, 7 kg; personal item 40 x 30 x 20 cm, 3 kg; checked 23 kg a piece, 158 cm total (checked 2026-12-05)."
  - "Emirates, cabin baggage page: Economy 55 x 38 x 22 cm and 7 kg (checked 2026-12-05)."
  - "Gulf Air, baggage page: checked bag up to 32 kg and 158 cm total (checked 2026-12-05)."
  - "Not confirmed on 2026-12-05 (the airline's page could not be opened or gave no fixed numbers): Porter, Flair, Air Transat, United, Southwest, Alaska, JetBlue, easyJet, Ryanair, Virgin Atlantic, IndiGo, Akasa, Air India Express, SpiceJet, Qatar Airways, Etihad, flydubai, Saudia. These show 'Not confirmed' and no numbers."
flow:
  - { icon: ruler, label: "Measure" }
  - { icon: sliders, label: "Enter" }
  - { icon: check, label: "Compare" }
---

## What it does

You measure your bag, type the height, width, depth and weight, and the page tells you, airline by airline, whether it fits as a cabin bag, as a personal item under the seat, and as a checked bag. If it does not fit it says by how much: "too big by 2 cm" or "too heavy by 1 kg", so you know whether to repack or pay for a checked bag.

The numbers come from each airline's own baggage page, with the date we checked it (2026-12-05). Where a page could not be opened or showed no fixed numbers, the airline says "Not confirmed" and we show nothing, because a wrong number at the gate costs real money. Allowances change and often depend on your fare, route and loyalty status, so always check with the airline before you fly, and treat this as a quick first look. Nothing you type leaves your device. After the bag fits, you may want to plan the journey with the [[jet-lag-planner]], convert sizes with the [[unit-converter]], or note the trip in the [[trip-sheet]].

## How to use it

1. Choose cm and kg, or inches and pounds. Switching converts the numbers for you.
2. Measure the whole bag, including wheels, handles and outside pockets. Type height, width and depth in any order.
3. Add the weight if you want it checked (optional).
4. Read the cards. Green means it fits, red says what is too big or heavy, grey means we have nothing confirmed.
5. Use "Show" to keep one region and "Hide airlines that are not confirmed" for a shorter list. "Copy results" copies the lot as text.

## What each setting does

- **Units**: cm and kg, or inches and lb. All checks are done in cm and kg.
- **Show**: limits the list to airlines serving Canada, the USA, the UK, India or the Gulf.
- **Hide airlines that are not confirmed**: removes the grey cards.
- **Cabin bag** is the bag for the overhead bin, **Personal item** goes under the seat in front, **Checked bag** goes in the hold.

## Worked example

A 55 x 38 x 22 cm wheeled bag that weighs 8 kg. Air Canada's cabin limit is 55 x 40 x 23 cm: it fits. WestJet's is 56 x 36 x 23 cm: the 38 cm side is 2 cm too wide. Emirates (Economy) is 55 x 38 x 22 cm and 7 kg: the size is exact but it is 1 kg too heavy. Jet2 allows 56 x 45 x 25 cm and 10 kg: it fits with 1 cm to spare.

## FAQs

**Does the order of the three sizes matter?** No. The longest side is compared with the longest limit, and so on.

**Why does an airline say "Not confirmed"?** Its page could not be opened from here, or showed only a calculator with no fixed numbers. We would rather show nothing than a guess.

**Why is there no weight limit for some cabin bags?** Several airlines (for example Air Canada and British Airways) state none on their page, only that you must be able to lift the bag into the bin yourself.

**Are these numbers official?** They are copied from official pages on the date shown, but airlines change them, and budget fares, codeshare flights and other routes can differ. Check the official source before you travel.
