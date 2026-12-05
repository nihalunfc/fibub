---
name: Solar panel calculator
num: 3234
shelf: everyday
code: T1215
section: electrical
title: "Solar panel calculator: how many solar panels do I need?"
summary: "Work out how many solar panels you need from your yearly electricity use or bill, local sun hours, panel size and roof area, then see the system size in kW, yearly output, cost and a simple payback."
status: live
ads: false
order: 3234
icon: sliders
works: offline
updated: 2026-12-05
related: [solar-pv-yield, home-battery-sizing, lcoe-calculator, electricity-cost]
sources:
  - "Output = system kW x peak sun hours x 365 x (1 - losses). The 14% default system loss is the default used by NREL's PVWatts calculator (pvwatts.nrel.gov); fibub could not open the NREL page from its build machine on 2026-12-05, so treat 14% as an editable assumption and check the official source."
  - "The sun-hours region table is fibub's own rounded guide (about 6 in the US Southwest and Gulf, 2.8 in the UK), NOT an official table and not confirmed against NREL, Global Solar Atlas or the Indian Meteorological Department. Look up your own place in NREL PVWatts (US), Natural Resources Canada's PV potential maps, PVGIS (UK and Europe) or Global Solar Atlas and type the number in."
  - "Cost per watt (2.80) and price per kWh (0.16) are example numbers only. Installed prices, tariffs, net-metering rules and incentives differ by country and change often; get local quotes and check the official source. Checked 2026-12-05: no price here is a published figure."
flow:
  - { icon: wallet, label: "Your use" }
  - { icon: sliders, label: "Sun, panels" }
  - { icon: check, label: "Payback" }
---

## What it does

This calculator turns your electricity use into a solar system size. Enter your yearly kWh (or a monthly bill and the price per kWh), the peak sun hours where you live, the watts and area of the panels you are considering and the roof area you can use. It shows how many panels you need, the system size in kW, how much electricity it should make in a year and what share of your use that covers, the cost and a simple payback time.

It is a first estimate for deciding whether solar is worth a quote, not a design. For a yield from your exact place and roof angle use [[solar-pv-yield]]; to add storage see [[home-battery-sizing]]; to compare with other power on a cost-per-kWh basis try [[lcoe-calculator]].

## How to use it

1. Type your yearly electricity use in kWh, or leave it blank and type a monthly bill; the price per kWh turns the bill into kWh.
2. Pick the closest region to fill in sun hours, or type your own figure from a solar map.
3. Set the panel watts and area from the datasheet, the roof area you can really use, and an installed cost per watt from a quote.
4. Read the panel count, kW, yearly kWh, cost, saving and payback. "Copy result" saves the summary.

## What each setting does

- **Peak sun hours**: the day's sunshine energy expressed as hours at full strength (1,000 W/m2). Cloudy places have fewer.
- **System losses**: heat, wiring, dirt and inverter losses. 14% is the common default; shade or a poor roof angle needs more.
- **Panel watts and area**: panel efficiency is the watts divided by the area and 1,000 W/m2 (400 W over 1.95 m2 is about 20.5%).
- **Roof area**: caps the number of panels. If it is too small the page says how many fit and how much of your use that covers.
- **Cost per watt and price per kWh**: give the cost and the simple payback.

## Worked example

A home uses 9,000 kWh a year with 4.5 sun hours and 14% losses. Each kW makes 4.5 x 365 x 0.86 = 1,412.55 kWh a year, so you need 9,000 / 1,412.55 = 6.37 kW, which is 16 panels of 400 W (6.4 kW). That makes about 9,040 kWh. At 2.80 per watt the cost is 17,920, and at 0.16 per kWh it saves 1,440 a year (the 40 kWh made beyond your use are not counted): payback about 12.4 years.

## FAQs

**Why is my real output different?** Roof direction and tilt, shade, weather years, inverter size and panel ageing all change it. A professional design or PVWatts gives a better number.

**Does it include batteries, incentives or export rates?** No. The payback assumes every kWh made, up to your own use, replaces a kWh you would have bought at the same price; anything beyond your use earns nothing here.

**Is the sun-hours table official?** No: it is a rough fibub guide. Use a published solar map for your place.
