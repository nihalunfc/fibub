---
name: Towing capacity calculator
num: 4276
shelf: vehicles
code: T1976
section: vehicle-running
title: "Towing capacity calculator: can my vehicle tow this trailer?"
summary: "Compare a trailer against your vehicle numbers from the owner manual: tow rating, tongue weight, payload left and combined weight rating. Says whether it is within the ratings you entered."
seoDescription: "Compare a trailer with your tow rating, tongue weight, payload and GCWR from the owner manual. Says if it is within the ratings you entered."
status: live
ads: false
order: 4276
icon: scale
works: offline
updated: 2026-12-08
related: [car-affordability, fuel-cost]
sources:
  - "The numbers (tow rating, GCWR, curb weight, payload) come from your owner manual and the door-jamb sticker; the tool has no vehicle database. Check the official source for your vehicle and region."
  - "Tongue weight of 10 to 15% of the trailer is a common guideline for bumper-pull trailers (not re-opened 2026-12-08; check the official source). The tool only compares your numbers: it does not say a combination is safe."
flow:
  - { icon: book, label: "Manual" }
  - { icon: scale, label: "Trailer" }
  - { icon: calculator, label: "Compare" }
  - { icon: check, label: "Result" }
---

## What it does

This tool compares a loaded trailer with the ratings printed in your vehicle's owner manual and on its door sticker. It checks three things: the trailer weight against the tow rating, the payload left after people, cargo and the trailer's tongue weight, and the combined weight of vehicle plus trailer against the gross combined weight rating (GCWR).

It reports "within the ratings you entered" or which rating is over, and the heaviest trailer these numbers allow. It cannot say a combination is safe: brakes, hitch, tyres and speed matter too. See [[fuel-cost]] for the trip cost and [[car-affordability]] if you are choosing a vehicle.

## How to use it

1. Choose pounds or kilograms.
2. Type the tow rating, GCWR, curb weight and payload rating from your manual and door sticker, for your exact trim.
3. Type the loaded trailer weight, ideally weighed at a scale.
4. Type the tongue weight percent (10 to 15 is typical), the weight of people, and cargo or hitch gear in the vehicle.
5. Read the verdict, the three lines and the heaviest trailer allowed.

## What each setting does

- **Tongue weight**: the part of the trailer's weight pressing on the hitch. It counts against payload, not as extra combined weight.
- **Payload**: what the vehicle may carry. People, cargo, the hitch and tongue weight all use it.
- **GCWR**: the maximum for vehicle and trailer together.

## Worked example

Tow rating 7,500 lb, GCWR 12,500 lb, curb weight 5,000 lb, payload 1,500 lb. Trailer 5,000 lb with 12% tongue weight is 600 lb; with 350 lb of people and 100 lb of cargo, payload used is 1,050 lb and 450 lb is left. Combined weight is 5,000 + 450 + 5,000 = 10,450 lb, 2,050 lb under the GCWR. The heaviest trailer is about 7,050 lb, limited by the GCWR. A 7,400 lb trailer is over: the combined weight reaches 12,850 lb.

## FAQs

**Where do I find the numbers?** The owner manual's towing section and the sticker on the driver's door jamb. Dealers can confirm for your trim.

**Why can payload run out first?** Tongue weight plus passengers can use the payload before the tow rating is reached, especially on pickups with a full crew cab.

**Does this say it is safe?** No. It only says whether the numbers are within the ratings you entered. Check the official source and your manual.

**Which weights count for the trailer?** The loaded weight, not the empty weight on the brochure.
