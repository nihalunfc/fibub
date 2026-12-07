---
title: "Rankine, reheat and regenerative steam cycles at 10 MPa and 500 °C, rechecked"
summary: "A 2021 comparison gives four steam-cycle efficiencies from hand-read enthalpies. Steam tables confirm 42.95 to 46.27 %, and show a dropped digit in one quality and a 3 % shortcut in the feedwater enthalpy."
tools: [steam-tables, heat-engine-cycles, gas-law-calculator]
updated: 2026-11-30
sources:
  - "Wang, Y. and Wang, P. (2021), Thermal performance comparison of Rankine cycle, reheat cycle and regenerative cycle with the same initial and final parameters, E3S Web of Conferences 245: 03015 (AEECS 2021), doi:10.1051/e3sconf/202124503015. Licence CC BY 4.0, checked on the Crossref record (licence start 2021-03-24, no update-to or retraction entry) and on the paper's own PDF note, 2026-11-30; no RETRACTED notice on the PDF. Values used here: fresh steam 10 MPa and 500 °C; extraction and reheat pressure 3.5 MPa; reheat to 500 °C; condenser 0.0035 MPa; pump work neglected; the enthalpies h1 = 3373, hA = 1972, h0 = 3070, hb = 3453 and h2 = 2142 (2143 in places) kJ/kg; saturated-liquid enthalpies 110.95 and 1017.39 kJ/kg from h' = 4.1868 t_s; printed efficiencies 42.95, 44.28, 45.21 and 46.27 %; exit qualities 0.764 (text) and 0.746 (tables), 0.833."
  - "Steam properties: IAPWS-IF97 industrial formulation (the release's own verification values are pinned in the calculator's tests)."
paper:
  title: "Thermal performance comparison of Rankine cycle, reheat cycle and regenerative cycle with the same initial and final parameters"
  authors: "Wang Y, Wang P"
  journal: "E3S Web of Conferences"
  year: 2021
  doi: "10.1051/e3sconf/202124503015"
  url: "https://www.e3s-conferences.org/articles/e3sconf/pdf/2021/21/e3sconf_aeecs2021_03015.pdf"
  licence: "CC BY 4.0"
  reviewed: true
---

Power-station steam goes round a loop: boiler, turbine, condenser, pump. Two common upgrades are **reheat** (take the steam part-way through the turbine, heat it again, then finish expanding) and **regeneration** (bleed some steam out of the turbine to warm the water going back to the boiler). A 2021 conference paper compares the plain loop and these upgrades for the same steam, 10 MPa and 500 °C into the turbine and 0.0035 MPa in the condenser, and finds thermal efficiencies of 42.95, 44.28, 45.21 and 46.27 % for the plain, reheat, regenerative and combined cycles. We recomputed the whole table with steam-table values. The ranking and the figures stand. Two details do not: one printed steam quality has two digits swapped, and a shortcut for the feedwater enthalpy nudges the regenerative results by about 0.15 to 0.2 percentage points. To follow these loops, use the [[steam-tables]] calculator; for a gas-cycle version see [[heat-engine-cycles]], and for the pressure and temperature relations behind both, the [[gas-law-calculator]].

## The paper in brief

The authors set the same boiler state (10 MPa, 500 °C) and condenser (0.0035 MPa, saturated at 26.5 °C) for four layouts and read the enthalpies from steam tables or a chart, in kJ/kg. For reheat and regeneration the turbine is tapped at 3.5 MPa. Each cycle's heat added q1, heat rejected q2, net work w and efficiency η = w/q1 follow from textbook formulas, with the pump work neglected. They also give the steam consumption per kilowatt-hour, d = 3600/w. In the regenerative cycles a fraction α of the steam is bled at 3.5 MPa so that the feedwater leaves the heater as saturated liquid; α comes from an energy balance on the heater. The saturated-liquid enthalpy is approximated as 4.1868 × the saturation temperature in °C.

## Checked with the tools

**Step 1: do the hand-read enthalpies agree with IF97?** We took the same states in the [[steam-tables]] calculator: the 10 MPa, 500 °C inlet; an isentropic expansion to 3.5 MPa and to 0.0035 MPa; reheat to 500 °C at 3.5 MPa; and a second isentropic expansion to the condenser. This is a recomputation from the paper's stated pressures and temperatures.

| State | Paper (kJ/kg) | Calculator (kJ/kg) |
|---|---|---|
| Turbine inlet, h1 | 3373 | 3375.06 |
| Plain-cycle exit, hA | 1972 | 1973.33 |
| Bleed point at 3.5 MPa, h0 | 3070 | 3067.46 |
| After reheat, hb | 3453 | 3451.46 |
| Reheat-cycle exit, h2 | 2142 (2143) | 2141.14 |
| Saturated liquid at the condenser | 110.95 | 111.84 |
| Saturated liquid at 3.5 MPa | 1017.39 | 1049.78 |

The turbine states agree within about 2.5 kJ/kg, under 0.1 %. The saturation temperatures are 26.67 and 242.56 °C against the paper's 26.5 and 243 °C. The exit qualities are **0.7636** after the plain expansion and **0.8325** after reheat. The paper prints the first as 0.764 in the text and 0.746 in its tables, and the calculator agrees with the text. We read the tables as swapping two digits.

**Step 2: is the paper's arithmetic consistent?** With the paper's own enthalpies, every printed q1, q2 and efficiency follows from its formulas. Two small slips show up. In the reheat cycle the printed net work is 1613 kJ/kg, but that needs h2 = 2143; the printed efficiency 44.28 % comes from 1614 kJ/kg (h2 = 2142), and q1 − q2 gives 1614 too. In both regenerative cycles the paper rounds α to 0.306 (the unrounded value is 0.3063). That makes the work from the work formula (1065.01 and 1212.83 kJ/kg) about 1 kJ/kg larger than q1 − q2 (1064.04 and 1211.86), so the energy balance does not quite close. With the unrounded α they do close, at 1064.65 and 1212.40 kJ/kg, giving 45.20 % and 46.25 %, a hundredth or two of a point from the printed 45.21 and 46.27 %.

**Step 3: exact steam-table enthalpies in the same formulas.**

<!-- fig:eta -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Using exact steam-table enthalpies in the paper's formulas gives 42.96 %, 44.36 %, 45.35 % and 46.46 % against the printed 42.95, 44.28, 45.21 and 46.27 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Thermal efficiency of four cycles: paper against steam tables</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Thermal efficiency of four cycles: paper against steam tables</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">42</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">43</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">44</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">45</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">46</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">47</text><line x1="119" x2="119" y1="232" y2="236" style="stroke:var(--muted)"/><text x="119" y="249" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="241" x2="241" y1="232" y2="236" style="stroke:var(--muted)"/><text x="241" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="363" x2="363" y1="232" y2="236" style="stroke:var(--muted)"/><text x="363" y="249" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="485" x2="485" y1="232" y2="236" style="stroke:var(--muted)"/><text x="485" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Cycle (1 simple, 2 reheat, 3 regenerative, 4 both)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Efficiency (%)</text><circle cx="119" cy="197.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="149" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="115.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="76.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="197.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="146.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="363" cy="110.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="69.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Printed in the paper</text><circle cx="233" cy="36" r="4" style="fill:var(--c-tools)"/><text x="244" y="40" style="fill:var(--muted)">Same formulas, IF97 enthalpies</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Thermal efficiency of the paper's four cycles: the printed values (dark) and the paper's own formulas filled with IAPWS-IF97 enthalpies from the Steam tables calculator (blue).</figcaption></figure>
<!-- /fig:eta -->

| Cycle | Paper η | Our η with IF97 enthalpies |
|---|---|---|
| Plain Rankine | 42.95 % | 42.96 % |
| Reheat | 44.28 % | 44.36 % |
| Regenerative | 45.21 % | 45.35 % |
| Regenerative with reheat | 46.27 % | 46.46 % |

The first two agree within 0.1 point. The regenerative pair differ by 0.14 and 0.19 points, and the cause is the shortcut h' = 4.1868 × t_s. It is excellent near the condenser (110.95 against 111.84 kJ/kg) but at 243 °C it gives 1017.39 kJ/kg while the true saturated liquid holds 1049.78 kJ/kg, 3.1 % more, because water's specific heat rises with temperature. With the true value, the bleed fraction α is 0.317 instead of 0.306, and the heat added falls to 2325.28 kJ/kg, which lifts η slightly. So the shortcut understates the benefit of regeneration a little. The ranking, plain below reheat below regenerative below both, does not change.

**Step 4: the calculator's own cycle.** For the plain loop with pump work included and ideal machines, the calculator gives **42.78 %** (turbine work 1401.7 kJ/kg, pump work 10.0 kJ/kg). The pump work is under 1 % of the turbine work, which is why neglecting it moves the efficiency by only 0.17 point. With one reheat at 3.5 MPa and 500 °C it gives **44.21 %**, and exit qualities of 0.7636 and 0.8325.

<!-- fig:reheat -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Adding a 500 °C reheat raises the ideal efficiency above the no-reheat 42.78 % for every reheat pressure from 0.5 to 9 MPa; the paper's 3.5 MPa gives 44.207 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Reheat efficiency against reheat pressure (10 MPa, 500 °C)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Reheat efficiency against reheat pressure (10 MPa, 500 °C)</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">42</text><line x1="58" x2="546" y1="186.5" y2="186.5" style="stroke:var(--line)"/><text x="52" y="190.5" text-anchor="end" style="fill:var(--muted)">43</text><line x1="58" x2="546" y1="141" y2="141" style="stroke:var(--line)"/><text x="52" y="145" text-anchor="end" style="fill:var(--muted)">44</text><line x1="58" x2="546" y1="95.5" y2="95.5" style="stroke:var(--line)"/><text x="52" y="99.5" text-anchor="end" style="fill:var(--muted)">45</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">46</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="166.4" x2="166.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="166.4" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="274.9" x2="274.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="274.9" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="383.3" x2="383.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="383.3" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="491.8" x2="491.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="491.8" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Reheat pressure (MPa)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Efficiency (%)</text><line x1="58" x2="546" y1="196.5" y2="196.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="191.5" text-anchor="end" style="fill:var(--muted)">no reheat</text><path d="M85.1 164.8L101.4 147.5L117.6 137.7L133.9 132.1L150.2 129.1L166.4 127.6L182.7 127.2L199 127.6L215.2 128.5L231.5 129.9L247.8 131.6L264 133.5L280.3 135.7L296.6 138.1L312.8 140.6L329.1 143.2L345.4 146L361.6 148.8L377.9 151.7L394.2 154.7L410.4 157.8L426.7 160.9L443 164.1L459.2 167.3L475.5 170.5L491.8 173.8L508 177.1L524.3 180.5L540.6 183.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="247.8" cy="131.6" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Calculator, reheat at 500 °C, pump work included</text><circle cx="434.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="445.6" y="40" style="fill:var(--muted)">Paper: 3.5 MPa</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Ideal-cycle efficiency of 10 MPa, 500 °C steam expanding to 3.5 kPa with one reheat to 500 °C, against the reheat pressure, from the calculator (pump work included). The dot is the paper's 3.5 MPa.</figcaption></figure>
<!-- /fig:reheat -->

Sweeping the reheat pressure shows how well the paper's 3.5 MPa fits: efficiency peaks at 44.30 % near 2.3 MPa, the paper's 3.5 MPa gives 44.21 %, and by 6 MPa it is 43.74 %. Any reheat at 0.5 to 9 MPa beats no reheat (42.78 %). The choice is sensible, though not the optimum for the reheat alone.

## How we made the graphs

The script is `scripts/blog-figures/rankine-reheat-regenerative-cycle-same-parameters-10-mpa-500-c-efficiency-recheck.mjs`. It uses `pT`, `pX` (isentropic states from pressure and entropy), `satP` and `rankine` from `src/lib/sci/if97.ts`, the IAPWS-IF97 maths behind the [[steam-tables]] calculator. The paper's formulas for q1, q2, w, α and η are written into the script and run twice, once with the paper's enthalpies and once with IF97 enthalpies of the same states. All pressures, temperatures and the printed values come from the paper. Nothing is assumed except that the expansions are isentropic, as the paper's enthalpies imply.

## How we test the maths

On every change, `tests/sci.mjs` runs `tests/sci-tools/steam-tables.mjs`, which pins the library against the IAPWS-IF97 release's verification values (for example region 2 at 0.0035 MPa and 700 K) and against the `iapws` Python package at 91 points, plus five whole Rankine cycles. New with this article: the 10 MPa and 500 °C ideal cycle with a 0.0035 MPa condenser must give an efficiency of 42.78 %, an exit quality of 0.7636 and a turbine exit enthalpy of 1973.33 kJ/kg, and the reheat version at 3.5 MPa must give 44.21 %.

## Check it yourself

On the [[steam-tables]] calculator:

1. In the first card set *Pressure unit* to **MPa**, *Find from* to **Pressure and temperature**, *Pressure p* **10** and *Temperature T (°C)* **500**. Enthalpy reads about **3375.1 kJ/kg** and entropy about **6.5993 kJ/kg·K**; the paper's hand-read h1 is 3373.
2. Switch *Find from* to **Pressure and entropy**, type *Pressure p* **0.0035** and *Entropy s* **6.5993**. The enthalpy is about **1973.3 kJ/kg** and the quality about **0.7636**, so the text's 0.764 is right and the table's 0.746 is not.
3. In *Rankine cycle* type *Boiler pressure* **10**, *Turbine inlet temperature (°C)* **500**, *Condenser pressure* **0.0035**, *Turbine efficiency (%)* **100** and *Pump efficiency (%)* **100**. The efficiency reads about **42.8 %**.
4. Tick the reheat box and type *Reheat pressure* **3.5** and *Reheat temperature (°C)* **500**: about **44.2 %**.

## What researchers can use it for

- **Audit a cycle comparison**: rebuild each enthalpy from pressure and temperature before trusting a table, with the [[steam-tables]] calculator.
- **Judge a shortcut**: test 4.1868 × t against the true saturated-liquid enthalpy across the temperatures a design needs.
- **Optimise a reheat pressure**: sweep it and see how flat the optimum is.
- **Size the effect of pump work**: compare the ideal cycle with and without it.
- **Teach cycle design**: show why reheat also raises the exit quality, here from 0.76 to 0.83, which cuts blade erosion in the last turbine stages.

## The fine print

- We checked the numbers for the four cycles and the enthalpies behind them, not the paper's wider claims about steam consumption and plant economics.
- The paper's enthalpies are hand-read; the small differences from IF97 (under 2.5 kJ/kg in the turbine) are what reading a chart or a rounded table gives.
- The regenerative cycles here use a single open or closed feedwater heater at 3.5 MPa with saturated liquid leaving; real plants have several heaters and pressure drops.
- Our reading that the 0.746 in the tables is a digit swap is an inference from the calculator's value of 0.7636.
- We neglect pump work in the formula check, as the paper does; the calculator's own cycle includes it.
