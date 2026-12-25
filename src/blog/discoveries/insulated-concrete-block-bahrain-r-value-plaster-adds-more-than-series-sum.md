---
title: "Insulated concrete block in Bahrain: R 0.91 measured, and a 79 % plaster gain that rests on k = 0.08"
summary: "A 2024 study puts an EPS-insert concrete block at R 0.89 to 0.91 m²K/W. A series sum checks its numbers and shows the 79 % gain from plaster depends on a very light plaster."
tools: [insulation-calculator, heat-conduction, hvac-room-load, ac-size-calculator]
updated: 2026-12-07
sources:
  - "Modi, P. A., Mahmoud, A. M., Abakr, Y. A. and Abdulqader, A. E. (2024), Experimental and Numerical Heat Transfer Assessment and Optimization of an IMSI Based Individual Building Block System of the Kingdom of Bahrain, Buildings 14(7): 2012, doi:10.3390/buildings14072012. Licence CC BY 4.0 (Crossref licence record; the MDPI page metadata says CC BY 3.0, and we follow Crossref), checked 2026-12-07; Crossref shows no correction or retraction. Values used here: 400 x 200 x 200 mm block with front and rear expanded-polystyrene inserts (k 0.034 W/m K) in concrete (k 2.25 W/m K); hot-box test and an Ansys finite-element model; numerical cold face 20.741 °C and heat flux 21.974 W/m²; hot face 40.79 °C (model) and 40.318 °C (test); R-values 0.9124 (model), 0.8908 (test, also printed as 0.8909) and 0.86 m² °C/W (manufacturer); deviations 2.411 % and 5.743 %; two 25 mm plaster layers at k 0.08 W/m K giving 1.6363 (a 79.34 % rise); a 30 mm taller rear insert giving 1.0583 bare and 1.8110 plastered (a 10.67 % rise)."
  - "Series sum of layer resistances and U = 1/R: ISO 6946, Building components and building elements, Thermal resistance and thermal transmittance, Calculation methods."
paper:
  title: "Experimental and Numerical Heat Transfer Assessment and Optimization of an IMSI Based Individual Building Block System of the Kingdom of Bahrain"
  authors: "Modi PA, Mahmoud AM, Abakr YA, Abdulqader AE"
  journal: "Buildings"
  year: 2024
  doi: "10.3390/buildings14072012"
  url: "https://www.mdpi.com/2075-5309/14/7/2012"
  licence: "CC BY 4.0"
  reviewed: true
---

In a hot country the wall's job is to keep heat out, and its thermal resistance, the R-value, says how well it does that. Insulated concrete blocks are common in Bahrain, whose electricity authority sets the rules for wall insulation and plaster, and a 2024 paper in *Buildings* tested one: a hollow concrete block with polystyrene inserts, measured in a hot box, modelled in 3D and then improved on paper. We checked its numbers with the [[insulation-calculator]], whose core rule is that layers in a row simply add their R-values. The check confirms the measured block, catches which wall a headline percentage belongs to, and shows that the biggest gain in the paper, 79 % from plaster, rests almost entirely on one input. For conduction through a single slab in more detail use [[heat-conduction]]; to turn a wall's U-value into a cooling load, [[hvac-room-load]] and the [[ac-size-calculator]].

## The paper in brief

The block is the common 8-inch size, 400 × 200 × 200 mm, made of concrete (k 2.25 W/m K) with a front and a rear insert of expanded polystyrene (k 0.034). The authors measured it in a hot box: one side heated, the other kept cool, until the temperatures settled after about 10 h 45 min. They then rebuilt the block in a finite-element model with the measured cold-face temperature (20.741 °C) and heat flux (21.974 W/m²) as inputs. The test gave **R 0.8908 m² K/W**, the model **0.9124**, and the maker quotes **0.86**. They then added the two 25 mm plaster layers the regulator requires, at a conductivity of **0.08 W/m K**, and found R rose to **1.6363**, a **79.34 %** gain. Making the rear insert 30 mm taller raised R to **1.0583** bare and **1.8110** plastered; the abstract reports this as a 10.67 % gain.

## Checked with the tools

The Insulation calculator adds the R-values of the layers in a wall and turns the total into a U-value (U = 1/R) and a heat flow. We used its own lines of code with the block's R as one fixed layer and the plaster as two layers of 25 mm.

**Step 1: the measured block.** R is the temperature difference across the wall over the heat flowing through each square metre: (40.79 − 20.741) ÷ 21.974 = **0.9124**, the model's value exactly, and (40.318 − 20.741) ÷ 21.974 = **0.8909**, the test's. The printed 2.411 % deviation between them comes back as 2.413 % with the test value 0.8909 (2.425 % with 0.8908), and the 5.743 % gap to the maker's 0.86 comes back exactly when taken as a share of the model's value. In the tool's terms the bare block has a **U-value of 1.096 W/m² K**: at a 20-degree difference, about 22 W through each square metre.

**Step 2: which wall the 10.67 % belongs to.** The taller insert raises the bare block from 0.9124 to 1.0583, a **16.0 %** gain. The 10.67 % in the abstract is the plastered comparison, 1.6363 to 1.8110 (10.68 %). Both are right; the abstract just does not say which.

**Step 3: plaster adds more than its own R.** Two 25 mm layers at k 0.08 have an R of 0.05 ÷ 0.08 = **0.625**. The series rule therefore predicts **1.537** for the plastered block and **1.683** for the optimised one. The paper's model gives **1.636** and **1.811**: the plaster added 0.724 and 0.753, about **0.10 and 0.13 m² K/W more** than its own resistance (Figure 1). Put another way, the model behaves as if the plaster's k were 0.069 or 0.066. A uniform layer on each face can add more than its own R when the core has thermal bridges, here the concrete webs, because it forces heat to spread before it reaches them; a simple series sum cannot see that. The paper does not discuss the difference, and its 3D boundary conditions (a fixed flux on one face) may also play a part.

**Step 4: the 79 % depends on the plaster.** A conductivity of 0.08 W/m K is that of a lightweight insulating plaster, only about twice that of mineral wool. Ordinary dense sand-cement plaster is closer to 0.7 to 1 W/m K (**our assumption**, from common design tables; the paper cites its own source for 0.08). At **0.72**, the same two layers add only 0.069 and the block reaches **R 0.982, a 7.6 % gain**, not 79 %. So the gain is real only if the plaster on the wall is the light kind.

<!-- fig:plaster -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="R-value of the block with two 25 mm plaster layers, by the Insulation calculator's series rule, as the plaster conductivity changes. At the paper's 0.08 W/m K the rule gives 1.537 and 1.683; the paper's model gives 1.636 and 1.811. At 0.72, a dense plaster (our assumption), the plaster adds only 0.069." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Block plus 2 x 25 mm plaster: R against plaster conductivity</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Block plus 2 x 25 mm plaster: R against plaster conductivity</text><line x1="58" x2="546" y1="206" y2="206" style="stroke:var(--line)"/><text x="52" y="210" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="141" y2="141" style="stroke:var(--line)"/><text x="52" y="145" text-anchor="end" style="fill:var(--muted)">1.5</text><line x1="58" x2="546" y1="76" y2="76" style="stroke:var(--line)"/><text x="52" y="80" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="155.6" y="249" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="253.2" x2="253.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="253.2" y="249" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="350.8" x2="350.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="350.8" y="249" text-anchor="middle" style="fill:var(--muted)">0.6</text><line x1="448.4" x2="448.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="448.4" y="249" text-anchor="middle" style="fill:var(--muted)">0.8</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Plaster conductivity k (W/m K)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">R (m² K/W)</text><line x1="58" x2="546" y1="217.4" y2="217.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="212.4" text-anchor="end" style="fill:var(--muted)">Bare block 0.9124</text><path d="M77.5 54.9L85.3 101.3L93.1 127.1L100.9 143.5L108.8 154.9L116.6 163.2L124.4 169.6L132.2 174.6L140 178.7L147.8 182.1L155.6 184.9L163.4 187.3L171.2 189.4L179 191.2L186.8 192.8L194.6 194.2L202.4 195.4L210.3 196.5L218.1 197.6L225.9 198.5L233.7 199.3L241.5 200.1L249.3 200.8L257.1 201.5L264.9 202.1L272.7 202.6L280.5 203.1L288.3 203.6L296.1 204.1L304 204.5L311.8 204.9L319.6 205.3L327.4 205.6L335.2 205.9L343 206.3L350.8 206.6L358.6 206.8L366.4 207.1L374.2 207.4L382 207.6L389.8 207.8L397.6 208.1L405.5 208.3L413.3 208.5L421.1 208.7L428.9 208.8L436.7 209L444.5 209.2L452.3 209.3L460.1 209.5L467.9 209.7L475.7 209.8L483.5 209.9L491.3 210.1L499.2 210.2L507 210.3L514.8 210.4L522.6 210.6L530.4 210.7L538.2 210.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M77.5 35.9L85.3 82.3L93.1 108.1L100.9 124.6L108.8 135.9L116.6 144.3L124.4 150.6L132.2 155.7L140 159.7L147.8 163.1L155.6 165.9L163.4 168.3L171.2 170.4L179 172.2L186.8 173.8L194.6 175.2L202.4 176.5L210.3 177.6L218.1 178.6L225.9 179.5L233.7 180.4L241.5 181.1L249.3 181.8L257.1 182.5L264.9 183.1L272.7 183.7L280.5 184.2L288.3 184.7L296.1 185.1L304 185.5L311.8 185.9L319.6 186.3L327.4 186.6L335.2 187L343 187.3L350.8 187.6L358.6 187.9L366.4 188.1L374.2 188.4L382 188.6L389.8 188.9L397.6 189.1L405.5 189.3L413.3 189.5L421.1 189.7L428.9 189.9L436.7 190L444.5 190.2L452.3 190.4L460.1 190.5L467.9 190.7L475.7 190.8L483.5 191L491.3 191.1L499.2 191.2L507 191.4L514.8 191.5L522.6 191.6L530.4 191.7L538.2 191.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="97" cy="123.3" r="4" style="fill:var(--ink);opacity:1"/><circle cx="97" cy="100.6" r="4" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Series sum, original block</text><line x1="271.2" x2="283.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="287.2" y="40" style="fill:var(--muted)">Series sum, optimised block</text><circle cx="496.6" cy="36" r="4" style="fill:var(--ink)"/><text x="507.6" y="40" style="fill:var(--muted)">Paper (3D model)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The Insulation calculator's series rule (lines) and the paper's 3D results (dots) for the plastered blocks. The paper's values sit 0.10 and 0.13 m² K/W above the simple sum, and the whole gain shrinks to a few per cent if the plaster is a dense one. Recomputation from the paper's stated values.</figcaption></figure>
<!-- /fig:plaster -->

| Check | Paper says | Tool rule gives |
|---|---|---|
| Block R from ΔT ÷ q (model) | 0.9124 | 0.9124 |
| Block R from ΔT ÷ q (test) | 0.8908 | 0.8909 |
| Plaster gain on the original block | 79.34 % | 79.34 % (from the printed R values) |
| Gain from the taller insert | 10.67 % | 16.0 % bare, 10.68 % plastered |
| Plastered block, series sum | 1.6363 | 1.537 (plaster adds 0.625) |
| Plastered optimised block, series sum | 1.8110 | 1.683 |
| U-value, bare and plastered block | not given | 1.096 and 0.611 W/m² K |

## How we made the graphs

The chart and every number come from `scripts/blog-figures/insulated-concrete-block-bahrain-r-value-plaster-adds-more-than-series-sum.mjs` in fibub's public code. The Insulation calculator keeps its maths inside its page (`src/tools/insulation-calculator/Tool.astro`), so the script copies those lines word for word, marked in the file: the R-per-inch rule for each layer, the sum, U = RSI ÷ R and the heat flow at a 20-degree difference. Block R-values, temperatures, flux and plaster data are the paper's; the 0.72 W/m K dense plaster is **our assumption**. Everything is a **recomputation from values printed in the paper**; we did not have its model or test data.

## How we test the maths

`tests/tools/insulation-calculator.mjs` checks the tool on every change to fibub:

- The preset 2×4 stud wall must add up to R 13.11 (RSI 2.31), a U-value of 0.433 W/m² K.
- Adding 50 mm of XPS must bring it to R 22.96 and U 0.247, cutting the heat lost through 50 m² at 3,000 degree days from 1,559 to 890 kWh a year.
- New with this article, in the browser-free block at the top (with the tool's maths copied as in our script): the bare block's 0.9124 m² K/W must give U 1.096 W/m² K, and two 25 mm layers at k 0.08 must add exactly 0.625, for a series total of 1.537.

## Check it yourself

The calculator has no plaster at 0.08 W/m K, so we stand in layers with the same R-values. On the [[insulation-calculator]]:

1. Set *Units* to **Metric (mm, m²)** and *Start from* to **Empty**.
2. Press **Add a layer**, set its material to **Polyiso foam board (R 6/in)** and its thickness to **21.9** mm. This layer has the block's R. The result reads **R 5.17 (RSI 0.91)** and *U-value: 1.098 W/m²K*.
3. Under *Added insulation*, choose **EPS foam board (R 4/in)** in *Add this insulation* and type **22.5** in *Added thickness (mm)*: the same R as the two plaster layers. It reads *With the added insulation: R 8.72 (RSI 1.54), U 0.651 W/m²K. It adds R 3.54.* That is the series sum, 1.54 against the paper's 1.64.
4. Type **1** in *Area (m²)*: the heat-loss line shows about **22 W now at 20 degrees difference**, the flux the paper measured across its 20-degree test.

## What researchers can use it for

- **Sanity-check a wall test**: R = ΔT ÷ q from the hot-box temperatures and flux, then U and the heat flow with the [[insulation-calculator]].
- **Spot thermal bridging**: when a detailed model adds more than a layer's own R, the difference measures how much the layer is choking bridges; compare with a one-dimensional slab in [[heat-conduction]].
- **Test an input's leverage**: re-run the series sum with the plaster conductivity you will actually use before quoting a percentage gain.
- **Turn U-values into cooling**: a U of 0.61 instead of 1.10 W/m² K cuts the heat through the wall by about 44 %; size the room's cooling with [[hvac-room-load]] and the [[ac-size-calculator]].

## The fine print

- The series sum is a one-dimensional rule. It is exact for uniform layers, but a block with inserts and webs is three-dimensional, and the paper's finite-element model is the better tool for that block. Our point is the size of the difference, not that the model is wrong.
- The Insulation calculator works in heating terms (degree days and fuel). In Bahrain the same U-value governs heat coming in; the arithmetic is the same.
- The plaster conductivity of 0.72 W/m K is our illustration of a dense plaster, not a value from the paper. Check the product's own data sheet.
- Building rules for wall insulation change: check the official source and your local code.
