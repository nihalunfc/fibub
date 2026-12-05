---
title: "What peak sun hours mean, and how solar panel output is estimated"
seoTitle: "Peak sun hours and solar panel output, explained"
summary: "How peak sun hours, system losses and panel watts turn into yearly kWh, why roof space caps a system, and how simple solar payback is worked out."
tools: [solar-panel-calculator, solar-pv-yield, home-battery-sizing, lcoe-calculator]
updated: 2026-12-05
sources:
  - "Output = system kW x peak sun hours x 365 x (1 - losses). The 14% default system loss is the default used by NREL's PVWatts calculator (pvwatts.nrel.gov); fibub could not open the NREL page from its build machine on 2026-12-05, so treat 14% as an editable assumption and check the official source."
  - "The sun-hours region table is fibub's own rounded guide (about 6 in the US Southwest and Gulf, 2.8 in the UK), NOT an official table and not confirmed against NREL, Global Solar Atlas or the Indian Meteorological Department. Look up your own place in NREL PVWatts (US), Natural Resources Canada's PV potential maps, PVGIS (UK and Europe) or Global Solar Atlas and type the number in."
  - "Cost per watt (2.80) and price per kWh (0.16) are example numbers only. Installed prices, tariffs, net-metering rules and incentives differ by country and change often; get local quotes and check the official source. Checked 2026-12-05: no price here is a published figure."
---

Solar panels are sold by their watts, but what you pay for is the kilowatt-hours (kWh) they make in a year, and that depends far more on where you live than on the panel. This article explains the idea of peak sun hours, the losses between panel and socket, and how the solar panel calculator turns them into a panel count, a yearly output and a simple payback. It is for homeowners deciding whether a quote is worth getting. It is a first estimate, not a system design; prices, tariffs and incentives change, so check the official source and get local quotes. For a yield that uses your exact location, tilt and direction, use [[solar-pv-yield]]; to add storage, size it with [[home-battery-sizing]]; and to compare solar with other power by cost per kWh, try the [[lcoe-calculator]].

## What it is

**Panel watts** are measured in a lab at a standard sunlight of **1,000 watts per square metre**. Real sunlight is weaker in the morning, evening, winter and under cloud.

**Peak sun hours** squeeze a day's sunshine into the number of hours at that full 1,000 W/m² that would deliver the same energy. A place with 4.5 peak sun hours receives about 4.5 kWh of sunlight per square metre per day on average across the year. So a 1 kW system there makes roughly 4.5 kWh a day before losses.

**System losses** cover everything between the panel and your meter: heat (panels lose output when hot), wiring, dust, small shading, mismatch between panels and the inverter that turns DC into household AC. A common default is **14%**.

Put together:

**Yearly kWh per kW = peak sun hours × 365 × (1 − losses)**

**System size needed (kW) = yearly use (kWh) ÷ yearly kWh per kW**

**Panels = size × 1,000 ÷ panel watts**, rounded up.

The roof sets a ceiling: **panels that fit = roof area ÷ panel area**, rounded down. **Panel efficiency** is watts ÷ (area × 1,000): a 400 W panel of 1.95 m² is about 20.5%.

Finally, **cost = kW × 1,000 × cost per watt**, and the **simple payback** is cost ÷ yearly saving, where the saving is the kWh you would otherwise buy, times your price per kWh. Only kWh up to your own use count as savings; any extra you make earns nothing in this simple model.

## How to use it

1. Type your yearly electricity use in kWh, or leave it blank and type a monthly bill with your price per kWh.
2. Pick a region to fill in rough sun hours, or type your own figure from a solar map.
3. Check the system losses (14% unless your roof is shaded or poorly angled).
4. Type the panel watts and panel area from the datasheet, and the roof area you can really use, in m² or square feet.
5. Type an installed cost per watt from a quote.
6. Read the panel count, system kW, yearly kWh and share of your use, roof area needed, cost, saving and payback, plus the working line. Press **Copy result** to save it.

## A worked example

A UK household uses **3,500 kWh** a year. Their area gets about **2.8** peak sun hours, losses are **14%**, and they are quoted **430 W** panels measuring **1.95 m²** at **1.80 per watt** installed. Electricity costs **0.25** per kWh. The usable roof is **15 m²**.

- Each kW makes 2.8 × 365 × 0.86 = **878.9 kWh** a year.
- Size needed: 3,500 ÷ 878.9 = **3.98 kW**, which is 9.26 panels, so **10 panels**.
- The roof fits 15 ÷ 1.95 = 7.69, so only **7 panels**: a **3.01 kW** system.
- Output: 3.01 × 878.9 = about **2,646 kWh** a year, **76%** of their use, on 13.65 m² of roof.
- Panel efficiency: 430 ÷ 1,950 = **22.1%**.
- Cost: 3,010 W × 1.80 = **5,418**. Saving: 2,646 × 0.25 = **661** a year. Payback: about **8.2 years**.

With a bigger roof, 10 panels (4.3 kW) would make about **3,779 kWh**, 108% of their use, for **7,740**. Only their own 3,500 kWh count as savings (**875** a year), so the payback is about **8.8 years**, longer than the smaller system's.

## Checked with the tools

All numbers were run through the calculator's own maths (`src/lib/everyday/solar-panel-calculator.ts`) in Node with `solar()`, once with the 15 m² roof and once with no roof limit. While checking, we found that the saving counted every kWh made, even beyond the household's own use; the tool now counts savings only up to your use, as its notes say, and a check was added to its tests.

## Where it is used

- **Before getting quotes.** A rough size tells you whether an installer's proposal is in the right range.
- **Comparing regions.** The same system makes about twice as much in a sunny desert as in northern Europe.
- **Choosing panels for a small roof.** Higher-efficiency panels fit more watts into a limited area.
- **Teaching energy.** The sum links power (kW) and energy (kWh) in a way students can check.

## Common mistakes

- **Confusing kW and kWh.** kW is the size of the system; kWh is the energy it makes over time.
- **Using daylight hours as sun hours.** A 14-hour summer day might be only 5 peak sun hours.
- **Ignoring shade and direction.** A north-facing (in the northern hemisphere) or shaded roof needs higher losses or a proper yield model.
- **Oversizing for payback.** Extra kWh you cannot use or sell do not save money.
- **Forgetting export rates and incentives.** These vary by country and change; check the official source.

## Questions people ask

**Do panels work on cloudy days?** Yes, at reduced output. Peak sun hours already average cloudy days in.

**How much do panels lose each year?** Most lose a fraction of a percent of output a year; the datasheet gives the warranted figure.

**Is a battery needed?** Not to save money on use during the day. A battery helps store daytime output for the evening.
