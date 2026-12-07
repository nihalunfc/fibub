---
title: "23.4 kWp rooftop solar in Kuala Lumpur: printed yield leaves out its own 0.75 performance ratio"
summary: "A 2026 paper sizes a 23.4 kWp restaurant rooftop system in Malaysia. Its 28,185 kWh a year equals capacity x 3.3 sun hours x 365 with no losses; at its stated ratio of 0.75 the tool gives 21,139."
tools: [solar-panel-calculator, solar-pv-yield, electricity-cost, lcoe-calculator]
updated: 2026-12-07
sources:
  - "Dhanush G., Kah Hou T., Kangadharan G., Pethuru Raj and Kean Lim T. (2026), Self-Consumption Optimisation and Energy Yield of a 23.4 kWp Grid-Connected PV-BESS System in a Tropical Commercial Environment, EPJ Web of Conferences 363: 01023, doi:10.1051/epjconf/202636301023. Licence CC BY 4.0, checked on the article PDF (EDP Sciences) and the Crossref licence record, 2026-12-07; Crossref shows no correction or retraction. Values used here: 36 modules of 650 W (23.4 kWp), module efficiency 22.8 %, 3.3 peak sun hours a day (NASA POWER, Kuala Lumpur), performance ratio 0.75, PVWatts-style deterministic estimate; tariff RM 0.5068 per kWh; original monthly bill RM 6,082; capital cost RM 53,470; printed results 28,185 kWh a year, 2,317 kWh and RM 1,174 a month, RM 14,284 a year, simple payback 2.98 years, a 19 % cut in grid energy; Table 2: year-1 gross saving RM 14,284 and net saving RM 18,211, year-30 generation 25,141 kWh at 89.20 %."
  - "Performance ratio as the ratio of final to reference yield: IEC 61724-1, Photovoltaic system performance, Part 1: Monitoring."
paper:
  title: "Self-Consumption Optimisation and Energy Yield of a 23.4 kWp Grid-Connected PV-BESS System in a Tropical Commercial Environment"
  authors: "Dhanush G, Kah Hou T, Kangadharan G, Pethuru Raj, Kean Lim T"
  journal: "EPJ Web of Conferences"
  year: 2026
  doi: "10.1051/epjconf/202636301023"
  url: "https://www.epj-conferences.org/articles/epjconf/abs/2026/19/epjconf_icldms2026_01023/epjconf_icldms2026_01023.html"
  licence: "CC BY 4.0"
  reviewed: true
---

How much electricity will a rooftop make? The first answer anyone writes down is capacity times sun hours times days, and the second step, the one that matters, is to take off the losses: heat, dust, wiring and the inverter. A 2026 conference paper sizes a 23.4 kWp system for a restaurant roof in Kuala Lumpur and states a **performance ratio of 0.75**, meaning a quarter of the ideal output is lost. We put the paper's own inputs into the [[solar-panel-calculator]] and found that its headline yield, and every money figure built on it, matches the system with **no losses at all**. For a yield from the sun's position and tilt rather than sun hours, use [[solar-pv-yield]]; to turn kWh into a bill, [[electricity-cost]]; and for a lifetime cost per kWh, the [[lcoe-calculator]].

## The paper in brief

The site is a commercial kitchen and restaurant with a monthly electricity bill of about RM 6,082 at RM 0.5068 per kWh. The authors propose 36 back-contact modules of 650 W (23.4 kWp, 22.8 % efficient) feeding a 17 kW three-phase inverter, with an optional battery to raise how much of the solar the building uses itself. They estimate the output with a PVWatts-style method from **3.3 peak sun hours a day** (taken from NASA POWER for Kuala Lumpur) and a **performance ratio of 0.75**, and report **28,185 kWh a year**, about 2,317 kWh a month, a 19 % cut in the energy bought from the grid, RM 14,284 saved a year and a **simple payback of 2.98 years** on a RM 53,470 system. Their main argument is that a battery lifts self-consumption from about 40 to 55 % to 80 to 90 %.

## Checked with the tools

The Solar panel calculator does exactly the sum the paper describes: yearly kWh = kW × peak sun hours × 365 × (1 − losses), where "losses" is one minus the performance ratio. We typed in the paper's numbers: the monthly bill and tariff (the tool turns RM 6,082 a month at RM 0.5068 into **144,009 kWh a year**), 3.3 sun hours, 650 W panels, a panel area of 2.851 m² (the area that gives the stated 22.8 % efficiency; **our derivation**, as the paper prints no area), a roof that fits exactly 36 panels, and RM 2.285 per watt (RM 53,470 ÷ 23,400 W).

**Step 1: the yield.** With **0 % losses** the tool gives **28,185 kWh a year**, the paper's figure to the kilowatt-hour. With the paper's own performance ratio, **25 % losses**, it gives **21,139 kWh** (903 kWh per kWp instead of 1,205). Dividing the printed yield by 23.4 kW × 3.3 h × 365 gives a performance ratio of **1.000**. Put the other way: to reach 28,185 kWh at a ratio of 0.75, the site would need **4.40** peak sun hours, not 3.3. One of the two inputs did not make it into the sum.

<!-- fig:yield -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="The Solar panel calculator's yearly output for 36 panels of 650 W at 3.3 peak sun hours, as system losses go from 0 to 30 %. The paper's 28,185 kWh sits exactly on the 0 % end; with its stated performance ratio of 0.75 (25 % losses) the tool gives 21,139 kWh." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>23.4 kWp at 3.3 sun hours: yearly output against losses</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">23.4 kWp at 3.3 sun hours: yearly output against losses</text><line x1="58" x2="546" y1="192" y2="192" style="stroke:var(--line)"/><text x="52" y="196" text-anchor="end" style="fill:var(--muted)">2e+4</text><line x1="58" x2="546" y1="152" y2="152" style="stroke:var(--line)"/><text x="52" y="156" text-anchor="end" style="fill:var(--muted)">2.25e+4</text><line x1="58" x2="546" y1="112" y2="112" style="stroke:var(--line)"/><text x="52" y="116" text-anchor="end" style="fill:var(--muted)">2.5e+4</text><line x1="58" x2="546" y1="72" y2="72" style="stroke:var(--line)"/><text x="52" y="76" text-anchor="end" style="fill:var(--muted)">2.75e+4</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">3e+4</text><line x1="58" x2="58" y1="224" y2="228" style="stroke:var(--muted)"/><text x="58" y="241" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="139.3" y="241" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="220.7" y="241" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="224" y2="228" style="stroke:var(--muted)"/><text x="302" y="241" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="383.3" y="241" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="464.7" y="241" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="224" y2="228" style="stroke:var(--muted)"/><text x="546" y="241" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">System losses typed into the tool (%)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kWh a year</text><line x1="58" x2="546" y1="61" y2="61" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="56" text-anchor="end" style="fill:var(--muted)">Paper: 28,185 kWh</text><line x1="58" x2="58" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="464.7" x2="464.7" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="460.7" y="44" text-anchor="end" style="fill:var(--muted)">PR 0.75 = 25 % losses</text><path d="M58 61L74.3 65.6L90.5 70L106.8 74.6L123.1 79.1L139.3 83.6L155.6 88.1L171.9 92.6L188.1 97.1L204.4 101.6L220.7 106.1L236.9 110.6L253.2 115.2L269.5 119.7L285.7 124.2L302 128.7L318.3 133.2L334.5 137.7L350.8 142.2L367.1 146.7L383.3 151.2L399.6 155.7L415.9 160.2L432.1 164.8L448.4 169.3L464.7 173.8L480.9 178.3L497.2 182.8L513.5 187.3L529.7 191.8L546 196.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Yearly output of the 23.4 kWp system from the Solar panel calculator's maths, as the system losses change. The paper's printed 28,185 kWh matches 0 % losses, not the 25 % its performance ratio of 0.75 implies. Recomputed from the paper's stated inputs.</figcaption></figure>
<!-- /fig:yield -->

**Step 2: the money follows the same number.** RM 14,284 a year is 28,185 kWh × RM 0.5068 (the tool: 14,284). The monthly 2,317 kWh is the yearly figure over a 30-day month (28,185 ÷ 365 × 30 = 2,316.6; a twelfth of the year would be 2,349), and RM 1,174 a month is 2,317 × 0.5068. The 19 % cut is 28,185 kWh against the 144,009 kWh the bill implies (19.6 %). The year-30 generation of 25,141 kWh is 28,185 × 0.892. So the whole financial table rests on the no-loss yield. At the stated ratio the saving is **RM 10,713 a year** and the cut in grid energy **14.7 %**.

**Step 3: the payback.** The tool's simple payback, cost ÷ yearly saving, is **3.74 years** with no losses and **4.99 years** at a performance ratio of 0.75. The paper prints **2.98 years**, shorter than even the no-loss value. RM 53,470 ÷ 2.98 would need RM 17,943 a year. The paper's Table 2 has a year-1 *net* saving of RM 18,211, larger than its *gross* saving of RM 14,284, although net should be gross minus the RM 936 a year of upkeep; 53,470 ÷ 18,211 = 2.94 years is close to the printed payback, so that cell may be where the 2.98 comes from.

<!-- fig:payback -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="Simple payback (cost divided by yearly saving at RM 0.5068 per kWh) from the tool: 3.74 years with no losses and 4.99 years at the paper's performance ratio. The paper prints 2.98 years, below even the no-loss value." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Simple payback against losses (RM 53,470 system)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Simple payback against losses (RM 53,470 system)</text><line x1="58" x2="546" y1="175.3" y2="175.3" style="stroke:var(--line)"/><text x="52" y="179.3" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="118" y2="118" style="stroke:var(--line)"/><text x="52" y="122" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="60.7" y2="60.7" style="stroke:var(--line)"/><text x="52" y="64.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="139.3" y="221" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="220.7" y="221" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="204" y2="208" style="stroke:var(--muted)"/><text x="302" y="221" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="383.3" y="221" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="464.7" y="221" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">System losses typed into the tool (%)</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Simple payback (years)</text><line x1="58" x2="546" y1="176.5" y2="176.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="171.5" text-anchor="end" style="fill:var(--muted)">Paper: 2.98 years</text><line x1="464.7" x2="464.7" y1="32" y2="204" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="460.7" y="44" text-anchor="end" style="fill:var(--muted)">PR 0.75</text><path d="M58 132.7L74.3 130.6L90.5 128.3L106.8 126.1L123.1 123.8L139.3 121.4L155.6 119L171.9 116.6L188.1 114L204.4 111.5L220.7 108.9L236.9 106.2L253.2 103.4L269.5 100.6L285.7 97.8L302 94.8L318.3 91.9L334.5 88.8L350.8 85.6L367.1 82.4L383.3 79.1L399.6 75.7L415.9 72.2L432.1 68.6L448.4 65L464.7 61.2L480.9 57.3L497.2 53.3L513.5 49.3L529.7 45.1L546 40.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Simple payback from the same maths. Even with no losses at all the system pays back in 3.74 years, not the 2.98 the paper prints; at its own performance ratio, about 5 years.</figcaption></figure>
<!-- /fig:payback -->

| Check | Paper says | Tool gives (paper's inputs) |
|---|---|---|
| Yearly output, 0 % losses | 28,185 kWh | 28,185 kWh |
| Yearly output at PR 0.75 | not given | 21,139 kWh |
| Yearly saving | RM 14,284 | RM 14,284 (no losses); RM 10,713 (PR 0.75) |
| Share of grid energy replaced | 19 % | 19.6 % (no losses); 14.7 % (PR 0.75) |
| Simple payback | 2.98 years | 3.74 years (no losses); 4.99 years (PR 0.75) |
| Module efficiency | 22.8 % | 22.8 % (650 W on 2.851 m²) |

None of this says the system is a bad idea: a five-year payback is still very good. It says the published numbers are about a third too optimistic, and that the fix is one multiplication by 0.75.

## How we made the graphs

The charts and every number come from `scripts/blog-figures/rooftop-pv-23-4-kwp-malaysia-yield-performance-ratio-not-applied.mjs` in fibub's public code. It calls `solar()` from `src/lib/everyday/solar-panel-calculator.ts`, the maths behind the Solar panel calculator, once for each loss setting from 0 to 30 %. The panel count, panel power, efficiency, sun hours, performance ratio, tariff, bill and cost are the paper's; the 2.851 m² panel area is worked out from the stated efficiency (**our derivation**). This is a **recomputation from the paper's stated inputs**; there are no measured data in the paper.

## How we test the maths

`tests/tools/solar-panel-calculator.mjs` checks the tool on every change to fibub:

- 9,000 kWh a year, 4.5 sun hours, 14 % losses and 400 W panels must give 16 panels, a 6.4 kW system and 9,040 kWh a year, with a cost of 17,920 and a payback of 12.4 years at 2.80 a watt.
- A 20 m² roof must cap the same system at 10 panels, and a saving is never counted on more kWh than you use.
- New with this article, in the browser-free block at the top: this paper's inputs must give 36 panels, 28,185 kWh a year with 0 % losses, 21,139 kWh with 25 %, a saving of 14,284 and simple paybacks of 3.74 and 4.99 years.

## Check it yourself

On the [[solar-panel-calculator]]:

1. Clear *Yearly use (kWh)*, type **6082** in *Or monthly bill (leave use blank)* and **0.5068** in *Electricity price per kWh*.
2. In *Sunshine and panels*, type *Peak sun hours a day* **3.3**, *System losses (%)* **0**, *Panel size (watts)* **650**, *Panel area (m²)* **2.85**, *Roof area you can use* **103** m², *Installed cost per watt* **2.285**.
3. It reads **36 panels = 23.4 kW system**, and *Makes about 28,185 kWh a year, 20% of your 144,009 kWh*: the paper's yield. The working line shows a panel efficiency of 22.8 %.
4. The next lines read a cost of about **53,469** and a saving of about **14,284** a year; *Simple payback about 3.7 years*.
5. Now type **25** in *System losses (%)*, the paper's performance ratio of 0.75: the output drops to about **21,139 kWh** and the payback rises to about **5 years**.

## What researchers can use it for

- **Audit a feasibility study** in a minute: divide the printed yield by kW × sun hours × 365. If the answer is 1.00, the losses were never applied.
- **Check a payback claim** against cost ÷ saving with the [[solar-panel-calculator]], then repeat it over a lifetime with the [[lcoe-calculator]].
- **Replace sun hours with geometry**: [[solar-pv-yield]] works out the yield from latitude, tilt and orientation, a check on the sun-hour figure itself.
- **Teach the difference between reference and final yield**: slide *System losses* from 0 to 25 % and watch the specific yield go from 1,205 to 903 kWh per kWp.

## The fine print

- Our numbers are a **recomputation** from inputs printed in the paper. We have not measured the site, and we do not judge whether 3.3 sun hours is right for Kuala Lumpur; the finding is only that the 0.75 ratio and the printed yield cannot both have gone into the same sum.
- The tool's payback is a simple one: no upkeep, ageing, tariff change or discounting. The paper also gives NPV and IRR, which we did not recompute.
- The battery part of the paper (self-consumption from about 40 to 55 % up to 80 to 90 %) gives no battery size, so we could not check it.
- Money figures are in Malaysian ringgit at the paper's 2026 tariff. Tariffs and incentives change: check the official source before planning a system.
