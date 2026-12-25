---
title: "A granite reservoir's oil is 14 times thicker than its density predicts"
summary: "A gas-injection swelling table checks itself to 0.3 % and hands us the gas gravity the paper never prints, but no correlation can explain its viscosity column."
tools: [pvt-correlations, real-gas-calculator, well-test-analyser]
updated: 2026-11-30
sources:
  - "Nie Z, Xu F, Ouyang J, Li X, Zhang J, Liu S, Han J, Li D (2023), Experimental tests and EDFM method to study gas injection in a fractured granite reservoir, Frontiers in Energy Research 10: 1008356, doi:10.3389/fenrg.2022.1008356. CC BY 4.0, checked on the article's own XML and full-text pages (the copyright statement is printed verbatim) and on Crossref, 2026-11-30 (no retraction or correction on the Crossref record). Values used here: its Table 4, 'PVT data of injecting different volumes of the associated gas (96.8 °C)', all seven rows of gas injection rate (mol %), GOR (m³/m³), expansion coefficient, bubble point pressure (MPa), surface oil density (g/cm³), saturated oil density (g/cm³) and saturated oil viscosity (mPa·s); the stated formation temperature 96.8 °C, formation pressure 12.3 MPa, gas/oil ratio 15.9 m³/m³ and flash saturation pressure 2.55 MPa."
  - "Standing, M. B. (1947), A pressure-volume-temperature correlation for mixtures of California oils and gases, Drilling and Production Practice, API: bubble point, solution GOR and Bo."
  - "Beggs, H. D. and Robinson, J. R. (1975), Journal of Petroleum Technology 27(9): dead-oil and live-oil viscosity."
  - "API gravity definition 141.5/SG − 131.5; 1 m³/m³ = 5.614583 scf/STB and 1 MPa = 145.037738 psia are exact unit conversions."
paper:
  title: "Experimental tests and EDFM method to study gas injection in a fractured granite reservoir"
  authors: "Nie Z, Xu F, Ouyang J, Li X, Zhang J, Liu S, Han J, Li D"
  journal: "Frontiers in Energy Research"
  year: 2023
  doi: "10.3389/fenrg.2022.1008356"
  url: "https://www.frontiersin.org/journals/energy-research/articles/10.3389/fenrg.2022.1008356/full"
  licence: "CC BY 4.0"
  reviewed: true
---

Oil in granite sounds like a mistake, but fractured igneous basement rock holds real reservoirs, and the fractures make them hard to produce. A 2023 paper in *Frontiers in Energy Research* ran laboratory tests on one — phase behaviour, slim tube, relative permeability and long-core floods — then built a fracture model to decide whether to inject the field's own associated gas back in. Its laboratory **Table 4** is the kind of table this site loves: seven rows of gas-oil ratio, swelling factor, bubble point pressure, two densities and a viscosity, all at one temperature. That is far more information than the three or four numbers a black-oil correlation needs, so the table can check itself. This article does exactly that with the [[pvt-correlations]] tool, recovers the one input the paper never prints, and finds one column that no standard correlation can explain. For the gas side of the same fluid, the [[real-gas-calculator]] handles Z-factors from composition, and for the well itself the [[well-test-analyser]] turns a pressure buildup into permeability and skin.

## The paper in brief

The reservoir is fractured granite at **96.8 °C** and an initial **formation pressure of 12.3 MPa**. The crude is light and only lightly charged with gas: the paper gives a producing **gas/oil ratio of 15.9 m³/m³** in the text (Table 4's first row says 16.0) and a **flash saturation pressure of 2.55 MPa** (Table 4 says 2.5). With the formation pressure nearly five times the bubble point, the oil is strongly undersaturated — the paper notes "the difference between the formation pressure and the bubble point pressure is so large", which is why pressure depletion alone leaves so much oil behind and why injecting gas is attractive.

The swelling test is the part we use. The authors mixed the field's associated gas into the reservoir oil in seven steps, from 0 to 60 mol %, and measured at each step:

- the **GOR**, rising from 16.0 to 170.6 m³/m³;
- the **expansion coefficient** (the swelling factor, the oil's volume relative to the un-injected oil), rising from 1.0000 to 1.4950;
- the **bubble point pressure**, rising from 2.5 to 13.4 MPa;
- the **surface oil density**, almost constant at 0.8036 to 0.8042 g/cm³;
- the **saturated oil density** at the bubble point, falling from 0.7216 to 0.5761 g/cm³;
- the **saturated oil viscosity**, falling from 8.8681 to 0.4445 mPa·s.

Their conclusion was that gas injection recovers more than depletion, which the simulation supports. Nothing below disputes that. What we are after is whether the measured table hangs together, and what it implies that the paper does not say.

The surface density gives the first missing number straight away: a relative density of 0.8036 is **44.6 °API**, a light oil. Hold that thought.

## Checked with the tools

Everything here is a **recomputation from the seven printed rows of Table 4 and the stated 96.8 °C**. No data is taken from the paper's figures, and none of the paper's own modelling is reproduced.

**Step 1: recover the gas gravity from the densities alone.** A black-oil mass balance says the oil at its bubble point weighs what the stock-tank oil weighs plus the gas dissolved in it:

**Bo = (62.4 × SG_oil + 0.0136 × Rs × γg) ÷ (62.4 × SG_saturated oil)**

with Rs in scf/STB and γg the gas gravity (air = 1). That is the same expression the [[pvt-correlations]] tool uses for oil density, run backwards. The expansion coefficient printed in Table 4 is the ratio of each row's Bo to the first row's, so the only unknown in the whole set is **γg** — one number for seven constraints. Fit it, and **γg = 0.8214** reproduces every printed expansion coefficient:

| Gas injected (mol %) | GOR (m³/m³) | Expansion coefficient, paper | From the densities, γg = 0.8214 | Difference |
|---|---|---|---|---|
| 0 | 16.0 | 1.0000 | 1.0000 | 0 |
| 10 | 29.1 | 1.0350 | 1.0376 | +0.0026 |
| 20 | 43.2 | 1.0800 | 1.0816 | +0.0016 |
| 30 | 61.4 | 1.1370 | 1.1386 | +0.0016 |
| 40 | 85.6 | 1.2150 | 1.2153 | +0.0003 |
| 50 | 119.5 | 1.3260 | 1.3240 | −0.0020 |
| 60 | 170.6 | 1.4950 | 1.4910 | −0.0040 |

The worst row is out by 0.27 %. Three of Table 4's columns — GOR, expansion coefficient and the two densities — are therefore **mutually consistent to within laboratory error, with one gas gravity doing all the work**. For a reader deciding whether to trust this table, that is the result: it can be trusted, and it hands you a gas gravity of 0.82 that the paper never reports. The absolute oil formation volume factor at reservoir conditions falls out too: **Bo = 1.1359 rb/STB** at 0 % injection.

**Step 2: check the bubble points with Standing's correlation.** Now take the gravity we just recovered and ask Standing (1947) — the most widely used bubble-point correlation, and the tool's default — for the bubble point of each row. Done the other way round, we can invert Standing for the gas gravity each printed bubble point implies, which is easier to read. Figure 1 shows the result.

<!-- fig:gg -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At no injection Standing's bubble point implies a gas gravity of 0.807, close to the 0.8214 the densities give, but it climbs to 1.22 by 60 per cent injection." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The gas gravity each printed bubble point implies</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The gas gravity each printed bubble point implies</text><line x1="58" x2="546" y1="233.6" y2="233.6" style="stroke:var(--line)"/><text x="52" y="237.6" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="160.2" y2="160.2" style="stroke:var(--line)"/><text x="52" y="164.2" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="86.7" y2="86.7" style="stroke:var(--line)"/><text x="52" y="90.7" text-anchor="end" style="fill:var(--muted)">1.2</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Associated gas injected (mol %)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gas specific gravity (air = 1)</text><path d="M58 230.9L139.3 211.2L220.7 209.4L302 195.9L383.3 175.6L464.7 138.4L546 78.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="230.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="211.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="220.7" cy="209.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="195.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="383.3" cy="175.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="138.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="78.6" r="3" style="fill:var(--c-blog);opacity:1"/><path d="M58 225.8L546 225.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">From Standing’s bubble point</text><line x1="285.6" x2="297.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="301.6" y="40" style="fill:var(--muted)">From the densities and swelling factors</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Inverting Standing's (1947) bubble-point correlation row by row for the gas gravity each printed bubble point would need. The dashed line is the single gravity of 0.8214 that reproduces all seven expansion coefficients from the two density columns. The two routes agree for the natural fluid and part company as gas is forced in.</figcaption></figure>
<!-- /fig:gg -->

At **0 % injection, the natural reservoir fluid, Standing implies γg = 0.807** against the 0.8214 from the densities — agreement to **1.7 %**, from two completely independent routes through the table. Standing's own bubble point for γg = 0.8214, 89.8 scf/STB, 206.2 °F and 44.6 °API is **2.4621 MPa**, against the paper's 2.5 MPa in Table 4 and 2.55 MPa in the text: 1.5 % and 3.4 % low. For a correlation fitted to California crudes in 1947 and applied to a Chinese granite reservoir, that is a good result and worth knowing.

The drift is the interesting part. By 60 % injection the implied gravity has climbed to **1.22**, a 51 % rise, even though the injected gas is the field's own associated gas and its composition does not change. Standing's correlation is calibrated on oils that are *naturally* saturated with their own gas; it has no term for a swelling test in which you keep forcing more gas in. If you use it to predict a gas-injection series from one PVT point, it will under-predict the bubble point badly at high injection — here by about a third. **Measure the swelling test; do not correlate it.**

**Step 3: the viscosity column will not fit, by any dead-oil viscosity.** Beggs-Robinson (1975) does live-oil viscosity in two stages: a dead-oil (gas-free) viscosity from API gravity and temperature, then a reduction for the dissolved gas, μ_live = A μ_dead^B, with A and B functions of Rs alone. For 44.6 °API at 206.2 °F the dead-oil viscosity is **0.88 cP**, and at 89.8 scf/STB the live-oil viscosity is **0.646 cP**. Table 4 says **8.8681 mPa·s**, which is the same unit as cP. The correlation is low by a factor of **13.7**.

Being low is not in itself damning: correlations are fitted to conventional crudes and this is clearly not one. The test that matters is whether *one* dead-oil viscosity can explain the whole column, because the stock-tank oil is the same in every row (its density barely moves) and the temperature never changes. So invert Beggs-Robinson row by row for the dead-oil viscosity each printed live viscosity implies:

| Gas injected | Rs (scf/STB) | Printed μ (mPa·s) | Beggs-Robinson μ (cP) | Ratio | Dead-oil μ implied (cP) |
|---|---|---|---|---|---|
| 0 % | 89.8 | 8.8681 | 0.646 | 13.7 | 18.99 |
| 10 % | 163.4 | 6.2536 | 0.553 | 11.3 | 19.90 |
| 20 % | 242.5 | 4.1419 | 0.487 | 8.5 | 17.19 |
| 30 % | 344.7 | 2.6495 | 0.429 | 6.2 | 13.58 |
| 40 % | 480.6 | 1.5673 | 0.376 | 4.2 | 9.04 |
| 50 % | 670.9 | 0.8636 | 0.327 | 2.6 | 4.99 |
| 60 % | 957.8 | 0.4445 | 0.280 | 1.6 | 2.21 |

The implied dead-oil viscosity is not constant. It agrees between the first two rows (18.99 and 19.90 cP, 5 % apart), then collapses by a factor of nine. **No single dead-oil viscosity reproduces this column**, so the mismatch is not a matter of picking a thicker oil: the shape is wrong as well as the level. Figure 2 plots the printed column against Beggs-Robinson for a 44.6 °API oil and against Beggs-Robinson forced through the first row with an 18.99 cP dead oil.

<!-- fig:visc -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The printed viscosities fall twentyfold while Beggs-Robinson falls only 2.3-fold, so neither the light-oil curve nor a heavy dead oil forced through the first point follows the measurements." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Measured viscosity against Beggs-Robinson</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Measured viscosity against Beggs-Robinson</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Solution gas-oil ratio (scf/STB)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Saturated oil viscosity (mPa·s)</text><circle cx="101.8" cy="74" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="137.7" cy="129.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="176.3" cy="174.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="226.2" cy="205.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="292.5" cy="228.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="385.4" cy="243.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="525.4" cy="252.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><path d="M101.8 248.3L137.7 250.3L176.3 251.7L226.2 252.9L292.5 254L385.4 255.1L525.4 256.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M101.8 74L137.7 134.2L176.3 167.6L226.2 191.7L292.5 209.5L385.4 223.1L525.4 233.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Paper’s Table 4</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">Beggs-Robinson, 44.6 °API</text><line x1="398" x2="410" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="414" y="40" style="fill:var(--muted)">Beggs-Robinson, dead oil 19.0 cP</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Table 4's saturated oil viscosities (dots) against Beggs-Robinson (1975) for the measured 44.6 °API oil (solid) and against the same correlation with the dead-oil viscosity raised to 18.99 cP so that it passes through the first measurement (dashed). Neither follows the data: the implied dead-oil viscosity is not constant.</figcaption></figure>
<!-- /fig:visc -->

Two things follow, and they are useful whether or not you ever meet a granite reservoir.

- **Density is not a proxy for viscosity in this fluid.** To give an 18.99 cP dead-oil viscosity at 206.2 °F, Beggs-Robinson needs an oil of **11.2 °API** — extra-heavy. The measured density says 44.6 °API. A 33-point gap between the two API gravities is the signature of an oil whose viscosity comes from something the correlation cannot see, most plausibly a high wax or heavy-end content that stiffens the oil without making it dense. Any simulation of this field that filled in viscosity from an API-based correlation would have been out by an order of magnitude.
- **The injected gas is doing more than dissolving.** Beggs-Robinson's reduction with Rs is a pure solution-gas effect. Here the viscosity falls 20-fold while the correlation falls 2.3-fold, so most of the thinning must come from the injected gas extracting or diluting the heavy ends, not from the gas simply going into solution. That is good news for the paper's recommendation — it just is not a solution-gas effect.

**Step 4: the one place Standing's Bo is visibly off.** Standing's own Bo correlation gives **1.1108 rb/STB** at 0 % injection against the **1.1359** from the mass balance, 2.2 % low. Pushed through the density formula, Standing's Bo gives a saturated-oil density of **0.7379 g/cm³** against the printed **0.7216**, again 2.3 % high. The mass balance uses two measured densities and should be preferred. Where a paper prints both densities, use them; the correlation is for when it does not.

Finally, the two small internal inconsistencies, for the record: the text's GOR of 15.9 m³/m³ against Table 4's 16.0 changes the Standing bubble point from 2.4484 to 2.4621 MPa, 0.6 %, so it does not matter; and the text's flash saturation pressure of 2.55 MPa against Table 4's 2.5 MPa is a 2 % difference, probably rounding in the table.

## How we made the graphs

Both figures and every number above come from `scripts/blog-figures/fractured-granite-oil-viscosity-beggs-robinson-underprediction.mjs` in fibub's public code. It imports from `src/lib/sci/eng-pvt.ts`, the maths behind the [[pvt-correlations]] tool:

- `specificGravity` (API to relative density) and the oil-density mass balance inside `oil`, used backwards to fit the gas gravity;
- `standingPb` and `standingBo` (Standing 1947), inverted by bisection for the gas gravity each printed bubble point implies;
- `brDead` and `brLive` (Beggs-Robinson 1975), the second inverted by bisection for the dead-oil viscosity each printed live viscosity implies.

Where the inputs came from:

- all seven rows of GOR, expansion coefficient, bubble point, surface density, saturated density and saturated viscosity: the paper's Table 4, as printed;
- the temperature 96.8 °C: the table's own caption and the paper's text;
- the API gravity: computed from the printed surface density, treating it as the 60/60 °F relative density, which is **our assumption** — the paper does not say at what temperature the surface density was measured. A density measured at 20 °C instead would lower the API by about 0.6 of a point and change nothing in the conclusions;
- the single gas gravity 0.8214: **fitted by us** to the expansion-coefficient column, not taken from the paper.

## How we test the maths

`tests/sci-tools/pvt-correlations.mjs`, run by `tests/sci.mjs` on every change to fibub, pins every correlation in the module against an independently written Python implementation (SciPy `brentq` for both Z-factor methods, `scipy.integrate.quad` for undersaturated Bo). Three of its checks:

- for a 35 °API oil with γg 0.75 at 180 °F and 600 scf/STB, Standing must give a bubble point of **2463.011 psia**, Rs of **206.180 scf/STB** at 1000 psia and Bo of **1.143955 rb/STB**;
- Beggs-Robinson must give a dead-oil viscosity of **2.18335 cP**, a bubble-point live viscosity of **0.577616 cP** and **1.006771 cP** at 1000 psia for the same oil;
- Standing's Rs at its own bubble point must return the GOR it started from to better than 0.1 scf/STB, and Vasquez-Beggs' Rs and pb must be exact inverses to 1 part in 10¹².
- **New with this article:** the granite fluid at 0 % injection — 44.58 °API, γg 0.8214, 89.83 scf/STB, 206.24 °F — must give a Standing bubble point of **2.46222 MPa**, Bo of **1.11080 rb/STB**, a dead-oil viscosity of **0.88240 cP** and a live-oil viscosity of **0.64604 cP**; the mass-balance Bo from the two printed densities must be **1.13592 rb/STB**; and inverting Beggs-Robinson for the printed 8.8681 mPa·s must give a dead-oil viscosity of **18.99 cP**, which needs **11.2 °API** to arise from the correlation.

## Check it yourself

On the [[pvt-correlations]] page, in **Fluid and conditions**:

1. **Oil gravity (°API)**: `44.58`. **Gas specific gravity (air = 1)**: `0.8214`.
2. **Solution GOR at bubble point**: `16` and set **GOR unit** to `m³/m³ (sm³/sm³)`.
3. **Reservoir temperature**: `96.8` with **Temperature unit** `°C`. **Pressure**: `2.5` with **Pressure unit** `MPa (absolute)`.
4. Leave **Oil correlation** on `Standing` and **Z-factor method** on `Dranchuk-Abou-Kassem`.
5. In **Results**, *Bubble point pressure* reads about **2.46 MPa** (357 psia) against the paper's 2.5; *Solution GOR Rs* **89.8 scf/STB**; *Oil formation volume factor Bo* **1.1104 rb/STB**; *Dead-oil viscosity* **0.882 cP**; *Oil viscosity µo* **0.646 cP**; *Oil density* about **46.1 lb/ft³** (738 kg/m³, that is 0.738 g/cm³ against the paper's 0.7216).
6. Now change **Oil gravity (°API)** to `11.2`. The *Dead-oil viscosity* becomes about **19 cP** and *Oil viscosity µo* about **8.9 cP** — the paper's measured value — but *Oil density* jumps to nearly 60 lb/ft³, far heavier than the paper's. One oil cannot be both, which is the whole point.
7. Put `44.58` back and raise **Pressure** to `12.3` MPa, the formation pressure. The oil is now reported as **undersaturated**, Rs stays at 89.8 and Bo falls slightly, as it must above the bubble point.

## What researchers can use it for

- **Audit a published PVT table before you build on it.** If a table prints a GOR, a swelling factor and two densities, one mass balance checks all of them and recovers the gas gravity most papers leave out.
- **Decide when a correlation is good enough.** Here Standing was within 2 % at the natural bubble point and a third out at 60 % gas injection. The [[pvt-correlations]] tool shows both in a few seconds, so the decision does not have to be a guess.
- **Spot a non-conventional crude from two numbers.** Work out the API gravity that your measured viscosity would need, and compare it with the API gravity your measured density gives. A large gap means waxy or asphaltic oil and a correlation you should not use.
- **Feed a simulation honestly.** Bo and Rs against pressure from the tool are fine starting values for a black-oil model; viscosity for an oil like this one is not, and the gap above is the size of the error you would be importing.
- **Teach the difference between a mass balance and a correlation.** The same table shows a mass balance closing to 0.3 % and a fitted correlation out by a factor of 14.

## The fine print

- The gas gravity 0.8214 is **our fit** to the expansion-coefficient column, not a measured value. It is a single effective gravity for the whole swelling series; the real injected gas is a mixture whose composition the paper gives in its Table 2, which we did not use.
- The API gravity assumes the printed surface density is a 60/60 °F relative density. The paper does not state the temperature.
- "cP" and "mPa·s" are the same unit, so the viscosity comparison needs no conversion. We assume Table 4's viscosity is the saturated live-oil viscosity at each row's bubble point, which is what its column heading says.
- Standing's correlation has no term for injected gas. Using it across a swelling series, as we do in Figure 1, is deliberately outside its range; the point of the figure is to measure how far outside.
- Nothing here checks the paper's displacement efficiencies, relative permeability or simulation, and nothing here contradicts its recommendation to inject gas.
