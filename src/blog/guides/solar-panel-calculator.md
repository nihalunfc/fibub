---
title: "What peak sun hours mean, and how solar panel output is estimated"
seoTitle: "Peak sun hours and solar panel output, explained"
summary: "How peak sun hours, system losses and panel watts turn into yearly kWh, why roof space caps a system, and how simple solar payback is worked out."
tools: [solar-panel-calculator, solar-pv-yield, home-battery-sizing, lcoe-calculator]
updated: 2026-12-07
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

The chart runs `solar()` again for the same household with only the usable roof changed, at the UK's 2.8 sun hours and at a sunnier 5.0.

<!-- fig:roof -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="At 2.8 sun hours, 15 m² of roof fits 7 panels and covers 75.6% of the use; the tool stops at 10 panels (108%) from 19.5 m². At 5 sun hours it stops at 6 panels (115.7%)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of 3,500 kWh a year the roof can cover</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of 3,500 kWh a year the roof can cover</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">125</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="151.8" x2="151.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="151.8" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="245.7" x2="245.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="245.7" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="339.5" x2="339.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="339.5" y="249" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="433.4" x2="433.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="433.4" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="527.2" x2="527.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="527.2" y="249" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Usable roof (m²)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Use covered (%)</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="81.4" text-anchor="end" style="fill:var(--muted)">100% of use</text><line x1="339.5" x2="339.5" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="343.5" y="62" text-anchor="start" style="fill:var(--muted)">15 m²</text><path d="M76.8 232L81.5 232L86.2 232L90.8 232L95.5 216.3L100.2 216.3L104.9 216.3L109.6 216.3L114.3 216.3L119 216.3L123.7 216.3L128.4 216.3L133.1 200.6L137.8 200.6L142.5 200.6L147.2 200.6L151.8 200.6L156.5 200.6L161.2 200.6L165.9 200.6L170.6 184.8L175.3 184.8L180 184.8L184.7 184.8L189.4 184.8L194.1 184.8L198.8 184.8L203.5 184.8L208.2 169.1L212.8 169.1L217.5 169.1L222.2 169.1L226.9 169.1L231.6 169.1L236.3 169.1L241 153.4L245.7 153.4L250.4 153.4L255.1 153.4L259.8 153.4L264.5 153.4L269.2 153.4L273.8 153.4L278.5 137.7L283.2 137.7L287.9 137.7L292.6 137.7L297.3 137.7L302 137.7L306.7 137.7L311.4 137.7L316.1 121.9L320.8 121.9L325.5 121.9L330.2 121.9L334.8 121.9L339.5 121.9L344.2 121.9L348.9 121.9L353.6 106.2L358.3 106.2L363 106.2L367.7 106.2L372.4 106.2L377.1 106.2L381.8 106.2L386.5 106.2L391.2 90.5L395.8 90.5L400.5 90.5L405.2 90.5L409.9 90.5L414.6 90.5L419.3 90.5L424 74.8L428.7 74.8L433.4 74.8L438.1 74.8L442.8 74.8L447.5 74.8L452.2 74.8L456.8 74.8L461.5 74.8L466.2 74.8L470.9 74.8L475.6 74.8L480.3 74.8L485 74.8L489.7 74.8L494.4 74.8L499.1 74.8L503.8 74.8L508.5 74.8L513.2 74.8L517.8 74.8L522.5 74.8L527.2 74.8L531.9 74.8L536.6 74.8L541.3 74.8L546 74.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M76.8 232L81.5 232L86.2 232L90.8 232L95.5 203.9L100.2 203.9L104.9 203.9L109.6 203.9L114.3 203.9L119 203.9L123.7 203.9L128.4 203.9L133.1 175.8L137.8 175.8L142.5 175.8L147.2 175.8L151.8 175.8L156.5 175.8L161.2 175.8L165.9 175.8L170.6 147.8L175.3 147.8L180 147.8L184.7 147.8L189.4 147.8L194.1 147.8L198.8 147.8L203.5 147.8L208.2 119.7L212.8 119.7L217.5 119.7L222.2 119.7L226.9 119.7L231.6 119.7L236.3 119.7L241 91.6L245.7 91.6L250.4 91.6L255.1 91.6L259.8 91.6L264.5 91.6L269.2 91.6L273.8 91.6L278.5 63.5L283.2 63.5L287.9 63.5L292.6 63.5L297.3 63.5L302 63.5L306.7 63.5L311.4 63.5L316.1 63.5L320.8 63.5L325.5 63.5L330.2 63.5L334.8 63.5L339.5 63.5L344.2 63.5L348.9 63.5L353.6 63.5L358.3 63.5L363 63.5L367.7 63.5L372.4 63.5L377.1 63.5L381.8 63.5L386.5 63.5L391.2 63.5L395.8 63.5L400.5 63.5L405.2 63.5L409.9 63.5L414.6 63.5L419.3 63.5L424 63.5L428.7 63.5L433.4 63.5L438.1 63.5L442.8 63.5L447.5 63.5L452.2 63.5L456.8 63.5L461.5 63.5L466.2 63.5L470.9 63.5L475.6 63.5L480.3 63.5L485 63.5L489.7 63.5L494.4 63.5L499.1 63.5L503.8 63.5L508.5 63.5L513.2 63.5L517.8 63.5L522.5 63.5L527.2 63.5L531.9 63.5L536.6 63.5L541.3 63.5L546 63.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">2.8 sun hours (UK)</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="229.6" y="40" style="fill:var(--muted)">5.0 sun hours</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Share of the worked-example household's 3,500 kWh made in a year, from the calculator's solar(), for usable roofs of 1 to 26 m² (430 W panels of 1.95 m², 14% losses) at 2.8 and 5.0 peak sun hours. Each step is one more whole panel; the line goes flat once the tool has the panels it needs, which rounds up past 100%. Sun hours are examples; look up your own place.</figcaption></figure>
<!-- /fig:roof -->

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
