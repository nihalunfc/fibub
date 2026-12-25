---
name: 3D print cost
num: 4097
shelf: everyday
code: T1797
section: electrical
title: "3D print cost calculator: what does a print really cost?"
summary: "Work out what a 3D print costs from filament grams, spool price, electricity, wear and failed prints, then add a markup to price it, per print and per batch."
seoTitle: "3D print cost calculator: filament and power"
seoDescription: "Work out what a 3D print costs: filament, electricity, wear, failed prints and markup, per print and per batch. Free in your browser."
status: live
ads: false
order: 4097
icon: sliders
works: offline
updated: 2026-12-08
related: [electricity-cost, power-calculator, unit-converter]
sources:
  - "Plain arithmetic: filament = grams ÷ spool grams × spool price; electricity = watts ÷ 1000 × hours × price per kWh; wear = hours × wear per hour; failures spread the cost over good prints (cost ÷ (1 - failure rate)). All defaults are fibub examples you edit; no outside rates."
flow:
  - { icon: pencil, label: "Print" }
  - { icon: coin, label: "Prices" }
  - { icon: calculator, label: "Cost" }
  - { icon: check, label: "Price" }
---
## What it does

This 3D print cost calculator adds up what a print really costs you: the filament (with a little extra for supports and purge), the electricity the printer uses, wear on the machine and the prints that fail. It then adds a markup so you can price the print for sale, and multiplies by the number of prints in a batch.

Prices can be in any currency. Nothing you type leaves your browser. To check what your printer's power use costs, see [[electricity-cost]] and [[power-calculator]]; to convert filament sizes or weights, use [[unit-converter]].

## How to use it

1. Type the grams and hours from your slicer, and the prints in the batch.
2. Type your spool price and its weight, the printer's average watts and your electricity price.
3. Set wear per hour, the failed-print rate and the markup.
4. Read the cost per print, the selling price and the batch totals.

## What each setting does

- **Extra for supports and purge**: filament that never ends up in the finished part.
- **Wear per hour**: printer price divided by its life in hours, plus nozzles and belts.
- **Failed prints**: the cost of bad prints is spread over the good ones.
- **Markup**: a percentage added on top of the cost.

## Worked example

A print uses 85 g (89.25 g with 5% extra) on a 20 spool of 1,000 g: filament 1.785. It runs 5 hours at 120 W: 0.6 kWh at 0.15 is 0.09. Wear at 0.10 an hour is 0.50. Subtotal 2.375; with 5% failures the cost is 2.375 ÷ 0.95 = 2.50. With a 50% markup you sell at 3.75. A batch of 4 costs 10.00 and sells for 15.00.

## FAQs

**What average power should I use?** Printers draw most when heating; an average of 100 to 150 W over a print is common for hobby printers. A plug-in power meter gives the true figure.

**Is my time included?** No. Add it through the markup.
