---
title: "What R-value means, and why each extra layer of insulation saves less"
seoTitle: "What R-value means, and why more insulation saves less"
summary: "R-value, RSI and U-value in plain words, why layers add up, and why the first few centimetres of insulation save far more heat than the last. Estimates only."
tools: [insulation-calculator, heating-btu-calculator, energy-savings, hvac-room-load]
updated: 2026-12-06
sources:
  - "Series R-values add: R total = sum of each layer's R, where a layer's R = R per inch x thickness in inches (RSI = R / 5.678263; U = 1 / R). Heat loss in watts = U x area x temperature difference; yearly heat = U x area x degree days x 24 / 1000 kWh. Standard building physics, as in the ASHRAE Handbook of Fundamentals."
  - "R per inch of common materials (fibreglass batt about 3.2, blown fibreglass 2.5, cellulose loose-fill 3.7, mineral wool 3.3, EPS 4.0, XPS 5.0, polyiso 6.0, closed-cell spray foam 6.0, open-cell spray foam 3.7, softwood and plywood 1.25, gypsum board 0.9) are rounded mid-range values from the US Department of Energy, Energy Saver, Types of Insulation and Insulation Materials (energy.gov, checked 2026-12-05) and Natural Resources Canada, Keeping the Heat In (natural-resources.canada.ca, checked 2026-12-05). Products vary and so do the figures on the label: use the label when you have it. Inside and outside air films (0.68 and 0.17) are the ASHRAE still-air and 15 mph wind values for walls."
  - "Recommended R by climate zone is a rounded summary of the DOE Energy Saver insulation recommendations by IECC climate zone and the 2021 International Energy Conservation Code prescriptive table. Your local building code and Canada's provincial codes decide the real minimum, and NRCan's guidance for Canadian attics is about R-50 and above, so check the official source. Estimates, not engineering advice."
---

Insulation is sold by a single number, the R-value, and the advice is always "more is better". Both are true, but not in a straight line. This article explains what R-value, RSI and U-value measure, why the layers of a wall or attic simply add up, and why doubling the insulation does not halve your heating bill twice over. It is for homeowners, renters weighing a landlord's upgrade and anyone comparing quotes. The numbers are estimates, not engineering advice. To size the furnace or heat pump for the whole house, use the [[heating-btu-calculator]]; to compare running costs of appliances, try [[energy-savings]]; and for the heat load of one room, open the [[hvac-room-load]] tool.

## What it is

**R-value** measures how strongly a layer resists heat passing through it. The higher it is, the slower heat leaks. In North America it is given in imperial units (ft²·°F·h/BTU); the metric version is **RSI** (m²·K/W). They describe the same thing: RSI = R ÷ 5.678. A label saying R-20 means RSI 3.52.

**Layers add up.** Heat leaving a room must cross every layer in turn: a thin film of still air on the inside face, the plasterboard, the insulation, the sheathing, the siding and a film of moving air outside. Like water squeezing through several sieves one after another, each layer adds its own resistance:

R total = R₁ + R₂ + R₃ + ...

For a material bought by thickness, R = R per inch × thickness in inches. Cellulose at about 3.7 per inch, 200 mm thick (7.87 inches), gives about R 29.

**U-value** is the other way round: how much heat gets through. U = 1 ÷ RSI, in watts per square metre for each degree of difference between inside and outside. Heat lost each hour is simply U × area × temperature difference.

**Over a whole winter** the temperature difference keeps changing, so engineers use **heating degree days**: the sum, over the year, of how many degrees each day's average falls below a base temperature (usually 18 °C or 65 °F). Yearly heat in kWh = U × area × degree days × 24 ÷ 1000.

Because heat loss goes with 1 ÷ R, **returns shrink**. Going from R 10 to R 20 halves the loss. Going from R 40 to R 50 removes only a fifth of what is left, which was already small.

## How to use it

1. Open the [[insulation-calculator|R-value and heat loss calculator]], choose metric or imperial, and load the wall or attic example or start blank.
2. Add each layer with its material and thickness. Air films have a fixed R.
3. Pick your climate zone to see the usual target for attics and walls.
4. Type the area, your heating degree days, the efficiency of your heating and the price per kWh of fuel.
5. Choose the insulation you would add and its thickness, then read the new R-value, the heat lost a year before and after, and the yearly saving.

## A worked example

An 80 m² attic floor has 100 mm of old blown fibreglass on 13 mm plasterboard. The house sees about 4,000 °C·days a year and is heated by a heat pump at 250% efficiency, with electricity at 0.15 a kWh.

- **Now:** 0.68 (inside film) + 0.46 (plasterboard) + 9.84 (blown fibreglass) + 0.17 (outside film) = **R 11.15**, RSI 1.96, U 0.509 W/m²K. On a day 20 °C colder outside than in, about **815 W** flows out through the ceiling.
- **Add 200 mm of cellulose:** 3.7 × 7.87 in = R 29.13, so the total is **R 40.29** (RSI 7.09, U 0.141).
- **Yearly heat:** 0.509 × 80 × 4,000 × 24 ÷ 1000 = **3,910 kWh** before, **1,082 kWh** after. That saves **2,828 kWh** of heat. A heat pump at 250% needs 2,828 ÷ 2.5 = 1,131 kWh of electricity for that, so the saving is about **170 a year**.

## Checked with the tools

The calculator's sums live inside the page (`src/tools/insulation-calculator/Tool.astro`), so the chart script copies its material table, its R and kWh lines and runs the attic through them. Every figure above matches: R 11.15, R 40.29, 3,910 and 1,082 kWh, a saving of 170.

<!-- fig:returns -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The first 50 mm of cellulose saves 1545 kWh a year; going from 250 to 300 mm saves only 122 kWh." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Heat lost through an 80 m² attic as insulation is added</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Heat lost through an 80 m² attic as insulation is added</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.9" y2="185.9" style="stroke:var(--line)"/><text x="52" y="189.9" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="137.8" y2="137.8" style="stroke:var(--line)"/><text x="52" y="141.8" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="89.7" y2="89.7" style="stroke:var(--line)"/><text x="52" y="93.7" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="41.6" y2="41.6" style="stroke:var(--line)"/><text x="52" y="45.6" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Cellulose added on top (mm)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Heat lost a year (kWh)</text><line x1="375.2" x2="375.2" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="379.2" y="44" text-anchor="start" style="fill:var(--muted)">R 49 reached</text><path d="M58 45.9L70.2 67.7L82.4 84.9L94.6 98.9L106.8 110.5L119 120.3L131.2 128.6L143.4 135.7L155.6 142L167.8 147.6L180 152.4L192.2 156.8L204.4 160.8L216.6 164.3L228.8 167.5L241 170.5L253.2 173.2L265.4 175.6L277.6 177.9L289.8 180L302 182L314.2 183.7L326.4 185.5L338.6 187L350.8 188.5L363 189.9L375.2 191.2L387.4 192.4L399.6 193.6L411.8 194.7L424 195.8L436.2 196.8L448.4 197.7L460.6 198.6L472.8 199.4L485 200.2L497.2 201L509.4 201.8L521.6 202.4L533.8 203.1L546 203.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly heat lost through an 80 m² attic floor (100 mm of old blown fibreglass) at 4,000 °C·days as cellulose is added on top. Each extra 50 mm saves less than the one before. Worked out with the arithmetic copied from the Insulation calculator.</figcaption></figure>
<!-- /fig:returns -->

The first 50 mm of cellulose saves 1,545 kWh a year. The step from 250 to 300 mm saves only 122 kWh. About 260 mm reaches R 49, the low end of the usual attic target for cold zones 5 to 8. Past that point each extra layer pays back slowly, which is why codes stop where they do.

## Where it is used

- **Comparing quotes**: two installers offering different materials and depths can be compared by total R, not by brand names.
- **Planning a renovation**: checking whether exterior foam board on a wall is worth it before replacing the siding.
- **Building science lessons**: series resistance is the same idea as resistors in a circuit.
- **Landlords and tenants**: putting a yearly figure on an attic top-up.

## Common mistakes

- **Adding R per inch instead of R.** Multiply by thickness first, then add the layers.
- **Ignoring the framing.** Wood studs conduct more heat than the insulation between them, so a real wall performs below its layered total.
- **Forgetting air leaks.** Gaps around lights, hatches and pipes can lose more heat than a thin patch of insulation. Seal first, then insulate.
- **Compressing batts.** Squashed insulation loses R-value; fill the space, do not overfill it.
- **Using the code as the only answer.** Codes set minimums and vary by place; check the official source for yours.

## Questions people ask

**Is RSI 5 the same as R-5?** No. RSI 5 is about R-28. Always check which unit a label uses.

**Why does the attic get more insulation than the walls?** Attics have room for deep loose-fill, and adding it there is cheap compared with opening up walls.
