---
name: Firewood calculator
num: 4032
shelf: everyday
code: T1732
section: heating-cooling
title: "Firewood calculator: cords, face cords, price and heat per species"
summary: "Turn a firewood stack into cords, face cords and cubic metres, find the price per full cord, compare the heat in each wood and see the cords a winter needs."
status: live
ads: false
order: 4032
icon: scale
works: offline
updated: 2026-12-08
related: [heating-btu-calculator, fuel-cost, electricity-cost, unit-converter, pellet-stove-calculator]
sources:
  - "A full cord is 128 cubic feet of stacked wood (4 ft x 4 ft x 8 ft), about 3.62 cubic metres; a face cord (rick) is 4 ft x 8 ft by one log deep, usually 16 in, so about a third of a cord. In many places a cord has a legal definition: check the official source for yours."
  - "Million BTU per cord of air-dried wood (about 20% moisture) are rounded from widely published university extension tables (for example Penn State, Maine and Oregon State extension firewood heat-value charts). Tables differ by up to 10% and the page was not re-opened on 2026-12-08, so treat them as approximate and type your own figure if you have one."
  - "1 million BTU = 293.07 kWh. Stove efficiencies (open fireplace about 10 to 20%, modern stove 60 to 80%) are typical ranges. The yearly heat from degree days is an engineering estimate: heat loss per degree x 24 h x heating degree days."
flow:
  - { icon: ruler, label: "Stack" }
  - { icon: coin, label: "Price" }
  - { icon: curve, label: "Heat" }
  - { icon: calculator, label: "Cords" }
---

## What it does

Firewood is sold by words that sound alike and mean different things. This tool turns the size of your stack into full cords, face cords and cubic metres, converts the price you were quoted to a price per full cord, compares the heat in common woods and tells you how many cords you need for a winter.

Type the stack's length and height and the log length (which is its depth). Add the quoted price and say whether it is for a full cord, a face cord or a stacked cubic metre. Then pick a wood and your stove's efficiency, and give the heat you need from wood, or estimate it from your home. Your home's heat loss comes from [[heating-btu-calculator]], the cost against other fuels from [[fuel-cost]] and [[electricity-cost]], and [[unit-converter]] changes any other unit.

## How to use it

1. Type the stack length, height and log length. Read the cords, face cords and cubic metres.
2. Type the price and what it is for. See the price of a full cord.
3. Pick the wood and the stove efficiency. See the heat that reaches the room and the cost per million BTU.
4. Type the heat you need from wood, or open the home estimate and press Use this estimate. Read the cords for a winter.

## What each setting does

- **Log length**: the stack's depth. Short logs mean a face cord holds less wood.
- **Price is for**: a face cord is priced by its 4 x 8 ft face, so 3 face cords of 16 in logs make one full cord.
- **Wood**: dense hardwoods such as oak and hickory give more heat per cord than pine.
- **Efficiency**: the share of the wood's heat that warms the room rather than going up the chimney.

## Worked example

A stack 8 ft long, 4 ft high and 16 in (1.33 ft) deep holds 8 x 4 x 1.333 = 42.7 cubic feet, a third of a cord or one face cord. At 300 for a full cord of red oak (24.6 million BTU) in a 65% efficient stove, 16.0 million BTU reach the room, at 18.76 per million BTU. A winter that needs 60 million BTU takes 60 / 16.0 = 3.75 cords, about 1,126 at that price.

## FAQs

**Is green wood the same?** No. Wet wood wastes heat boiling off water and smokes; season it for a year or more.

**Why does my quote sound cheap?** A face cord, rick or truckload may be a fraction of a cord; compare the price per full cord.

**Can I use this for pellets?** No; pellets are sold by weight and have their own heat value.
