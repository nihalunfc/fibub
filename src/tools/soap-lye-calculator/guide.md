---
name: Soap lye calculator
num: 4095
shelf: everyday
code: T1795
section: sewing-crafts
title: "Soap lye calculator: how much lye and water for cold-process soap?"
summary: "Work out lye (NaOH or KOH) and water for a cold-process soap recipe from your oils, SAP values, superfat and lye concentration, with a lye safety box."
status: live
ads: false
order: 4095
icon: flask
works: offline
updated: 2026-12-08
related: [unit-converter, candle-making-calculator, epoxy-resin-calculator]
sources:
  - "Method: lye = sum of (oil weight x SAP value) x (1 - superfat %), divided by the lye's purity; water = lye x (100 - concentration) / concentration. KOH SAP = NaOH SAP x 56.1056 / 39.9971 (molar masses, about 1.403). Standard soap-making arithmetic."
  - "Default SAP values (g of NaOH per g of oil, for example olive 0.134, coconut 0.183, castor 0.128, shea 0.128) are typical figures from the SoapCalc-style tables soap makers use. NOT re-opened on 2026-12-08, and real oils vary by batch and supplier: check your supplier's sheet or the official source. Every value is editable on the page."
  - "Lye purity defaults (NaOH 100%, KOH 90%) and the 5% superfat and 33% lye concentration are common starting points, not rules."
flow:
  - { icon: flask, label: "Oils" }
  - { icon: sliders, label: "Superfat" }
  - { icon: scale, label: "Lye" }
  - { icon: check, label: "Water" }
---

## What it does

Cold-process soap is made by mixing oils with lye, and the amount of lye has to match the oils. Too little leaves a greasy soap; too much leaves lye in the bar, which can burn skin. This calculator takes the weight of each oil, its saponification (SAP) value, your chosen superfat and lye concentration, and works out how much sodium hydroxide (NaOH, for bar soap) or potassium hydroxide (KOH, for soft or liquid soap) to weigh, and how much water to dissolve it in.

The SAP table is yours to edit, because oil values differ by supplier. A red safety box sits above the calculator on purpose. Other crafting tools: [[candle-making-calculator]] for wax, [[epoxy-resin-calculator]] for resin, and the [[unit-converter]] for ounces and grams.

## How to use it

1. Read the lye safety box.
2. Choose grams or ounces, and NaOH or KOH.
3. Set each oil's weight, or add oils from the list. Edit a SAP value if your supplier gives a different one.
4. Set the superfat (5% is common), the lye concentration (33% is common) and the lye purity.
5. Read the lye and water weights and weigh them on a scale. Press **Copy recipe** for your notes. Check the amount with a second calculator before you make soap.

## What each setting does

- **SAP value**: grams of lye that turn 1 gram of the oil to soap. KOH needs about 1.4 times more than NaOH.
- **Superfat**: the share of the oils left unsoaped. It lowers the lye by that percentage.
- **Lye concentration**: lye as a share of the lye water. Lower concentration means more water, a thinner batter and a longer cure.
- **Purity**: if the lye is not 100% pure, you must weigh more. KOH flakes are often about 90%.

## Worked example

Olive oil 500 g, coconut oil 200 g, castor oil 50 g and shea butter 150 g make 900 g of oils. Full lye is 500 x 0.134 + 200 x 0.183 + 50 x 0.128 + 150 x 0.128 = 129.2 g NaOH. At 5% superfat that is 129.2 x 0.95 = 122.74 g, so weigh 122.7 g of NaOH. At 33% concentration the water is 122.74 x 67 / 33 = 249.2 g, which is 27.7% of the oil weight.

## FAQs

**Do I add lye to water or water to lye?** Always add the lye slowly to the water. The mix heats up and can spit if done the other way round.

**Can I use any SAP table?** Yes, if it matches your oils. Type the values from your supplier; this tool does not decide for you.

**What superfat is safe?** Most recipes use 3 to 8%. Below 1% the soap can be harsh, and above 20% it can be soft and greasy.

**Is this a safety check?** No. It only does arithmetic: confirm with a second calculator and a small test batch, and check the official source for lye handling.
