---
name: Pool calculator
num: 3239
shelf: everyday
code: T1220
section: garden-pool
title: "Pool calculator: how many gallons is my pool and how much chlorine do I add?"
summary: "Find your pool volume in litres and US gallons for rectangle, round, oval and kidney pools with a sloping floor, then work out chlorine, pH and alkalinity doses to reach your target levels."
status: live
ads: false
order: 3239
icon: sliders
works: offline
updated: 2026-12-05
related: [electricity-cost, mulch-calculator, heating-btu-calculator, pond-calculator, volume-calculator, pool-heater-size]
sources:
  - "US CDC, Home Pool and Hot Tub Water Treatment and Testing (cdc.gov/healthy-swimming/about/home-pool-and-hot-tub-water-treatment-and-testing.html, checked 2026-12-05): pH 7.0 to 7.8; free chlorine at least 1 ppm in pools (2 ppm if cyanuric acid is used) and at least 3 ppm in hot tubs. The page gives no alkalinity range. Check the official source."
  - "Volume: rectangle L x W x average depth; round pi x r2; oval pi x (L/2) x (W/2); kidney 0.45 x (width A + width B) x length, a supplier rule of thumb that is only approximate. 1 US gallon = 3.785 litres."
  - "Chlorine dose: ppm (mg/L) x litres / 1,000 = grams of available chlorine, divided by the product strength; liquid chlorine is taken as the percent in grams per 100 mL (12.5% = 125 g per litre), which may differ from your label. Sodium bicarbonate raises alkalinity 1 ppm per 1.68 mg/L (formula masses 84 / 50). The 80 to 120 ppm alkalinity target is a common manufacturer figure that fibub could not confirm on an official page. The pH dose of 12 oz per 10,000 gal per 0.2 is only an editable example: pH change depends on the product and on alkalinity, so use your label. Follow the product label."
flow:
  - { icon: ruler, label: "Pool size" }
  - { icon: flask, label: "Chemicals" }
  - { icon: check, label: "Doses" }
---

## What it does

This calculator finds how much water is in your pool and then how much of each chemical to add. Choose rectangle, round, oval or kidney, type the sizes and the shallow and deep end depths, and it shows the volume in litres and US gallons. Then give the free chlorine you have and want, and it shows how much liquid chlorine, calcium hypochlorite, dichlor or trichlor to add. It also gives the baking soda for alkalinity and a step count for pH.

Chemical doses are only as good as the volume and your test kit, so measure carefully and always follow the product label. To see what the pump and heater cost, try [[electricity-cost]]; a heater can be sized with [[heating-btu-calculator]]; and for the garden around the pool see [[mulch-calculator]].

## How to use it

1. Choose US or metric units, the shape, the sizes and the two depths (water depth, not wall height).
2. Check the volume. For a kidney pool the figure is rough.
3. Pick your chlorine product and type the level now and the level wanted, in parts per million (ppm) from a test kit.
4. Type the pH and alkalinity from your test, and your pH product's label dose.
5. "Copy result" saves the answers.

## What each setting does

- **Shape and depths**: volume is the surface area times the average depth.
- **Chlorine product**: stronger products need less; liquid is measured in millilitres, granules in grams.
- **Free chlorine**: the CDC says at least 1 ppm in a pool (2 ppm if cyanuric acid is used) and at least 3 ppm in a hot tub.
- **pH**: the CDC recommends 7.0 to 7.8. The calculator counts 0.2 steps and tells you to add half, retest, then add the rest.
- **Alkalinity**: a buffer for pH; baking soda raises it.

## Worked example

A 32 by 16 ft pool, 3.5 ft at the shallow end and 5.5 ft at the deep end, holds 512 x 4.5 = 2,304 cubic feet: 65,242 litres or 17,235 US gallons. Raising free chlorine from 1 to 3 ppm needs 2 x 65,242 / 1,000 = 130.5 g of chlorine: 1,044 mL (35.3 fl oz) of 12.5% liquid chlorine, or 201 g (7.1 oz) of 65% calcium hypochlorite. Raising alkalinity from 70 to 90 ppm needs 20 x 1.68 x 65.2 = 2,192 g of baking soda.

## FAQs

**Can I add all the chemicals at once?** No. Add one at a time with the pump running, wait, retest, and never mix chemicals together. Pool chemicals can cause fires, toxic gas and burns.

**Why is my kidney pool volume uncertain?** Free-form shapes vary; the formula is a rule of thumb. Measure the real fill from the water meter if you can.

**Is the pH dose right for my product?** It is an example. Strengths vary by brand, so type the label dose.
