---
name: Fuel economy converter
num: 4026
shelf: vehicles
code: T1726
section: fuel-use
title: "Fuel economy converter: mpg (US and UK), L/100 km and km/L"
summary: "Convert mpg (US and UK), litres per 100 km, km per litre and miles per litre in one step, see a year of fuel use and cost, and compare two cars."
status: live
ads: false
order: 4026
icon: sliders
works: offline
updated: 2026-12-08
related: [fuel-cost, real-mileage, unit-converter, ev-charging-calculator]
sources:
  - "Unit definitions: 1 US gallon = 3.785411784 L (NIST Handbook 44, Appendix B) and 1 imperial gallon = 4.54609 L, 1 mile = 1.609344 km (UK Weights and Measures Act 1985, as amended; both checked 2026-12-08). Check the official source."
  - "Yearly fuel use is distance times L/100 km divided by 100, using the price you type. The thirst labels (frugal, middling, thirsty) are fibub's own rule of thumb, not a standard."
flow:
  - { icon: calculator, label: "Type mpg" }
  - { icon: convert, label: "All units" }
  - { icon: coin, label: "Year" }
  - { icon: check, label: "Compare" }
---

## What it does

This converter turns a fuel economy figure into every common unit at once: miles per US gallon, miles per imperial (UK) gallon, litres per 100 km, kilometres per litre and miles per litre. Type one number, pick its unit, and the table fills in the rest.

It also shows how much fuel a year of driving uses, and what it costs if you add a price, and it can compare a second car. The US and UK gallons are different sizes, so the same car has two different mpg numbers; this page keeps them apart. For the cost of one trip use [[fuel-cost]]; to turn an odometer log into real mileage, try [[real-mileage]]; for other units, [[unit-converter]].

## How to use it

1. Type the figure and choose its unit (for example 30 and "Miles per US gallon").
2. Read the line under the box and the table of all five units. The row for the unit you typed is highlighted.
3. Under "Fuel used in a year", type how far you drive and in what unit. Add a fuel price and say whether it is per litre or per gallon to see the yearly and monthly cost.
4. Open "Compare with a second car", type its figure in the same unit, and read how many litres and how much money a year the difference is.
5. Press "Copy result" to paste the conversions elsewhere.

## What each setting does

- **Unit**: how the number you typed is measured. A bigger number is better for mpg, km/L and mi/L; a smaller number is better for L/100 km.
- **Distance unit**: miles or kilometres for the yearly distance.
- **Price is per**: litre, US gallon or imperial gallon, so you can type the price as it is on the pump sign.
- **Second car**: uses the same unit and distance as the first.

## Worked example

A car does 30 mpg (US). In litres per 100 km that is 235.215 ÷ 30 = 7.84. In UK gallons it is 30 × 1.20095 = 36.0 mpg. Driving 12,000 miles (19,312 km) a year uses 7.84 × 193.12 = 1,514 litres, which is 400 US gallons or 333 imperial gallons. At 1.50 a litre that is about 2,271 a year. A second car that does 45 mpg (US) uses 1,009 litres, so it saves 505 litres, about 757 a year.

## FAQs

**Why is a UK mpg bigger than a US mpg?** An imperial gallon is about 20% bigger (4.546 litres against 3.785), so the same car goes further on one.

**Is the conversion between mpg and L/100 km a straight multiply?** No. It is a reciprocal: L/100 km = 235.215 ÷ mpg (US) or 282.481 ÷ mpg (UK). That is why going from 10 to 20 mpg saves far more fuel than going from 40 to 50.

**Does it work for electric cars?** No, this is for fuel. For electric cars use [[ev-charging-calculator]].
