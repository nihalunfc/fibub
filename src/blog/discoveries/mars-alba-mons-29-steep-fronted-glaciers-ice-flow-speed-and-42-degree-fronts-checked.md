---
title: "Mars glaciers around Alba Mons end in fronts up to 42° steep: how fast the ice could creep, checked"
summary: "A survey found 29 buried glaciers around Mars's Alba Mons that end in steep fronts, some over 200 m high. We check how fast such cold ice can creep."
seoDescription: "29 debris-covered glaciers around Alba Mons on Mars end in fronts up to 42° steep. We check how fast Martian ice creeps and why flow alone cannot hold them."
tools: [glacier-ice, infinite-slope, insolation-calculator]
updated: 2027-01-02
published: 2027-01-03
sources:
  - "Le Becq, N., Scordia, L., Conway, S. J., Grau Galofre, A., Mangold, N., Bickel, V. T. and Byrne, S. (2027), Morphology and dynamics of steep-fronted glaciers around Alba Mons, Mars, Earth and Planetary Science Letters 698, 120444, doi:10.1016/j.epsl.2026.120444. Licence CC BY 4.0, checked in the Crossref record, 2027-01-02; no correction recorded. The full text could not be opened from here, so only the abstract's numbers are used: 29 deposits (24 in craters, 5 in pits) in hosts more than 2 km wide, 1 to 3 km long, more than 200 m thick at the front, scarps up to 42°."
  - "Le Becq, N. et al., conference abstract on the same survey (Mars workshop, 2025, www-mars.lmd.jussieu.fr): fronts about 120 to over 250 m thick. News coverage (ScienceAlert, 18 November 2026): 738 craters examined, one front 209 m high."
  - "Flow laws for cold ice: Greve, R., Fluid dynamics of planetary ices, arXiv:0903.3773. Glen's law: A₀ = 3.985 × 10⁻¹³ Pa⁻³ s⁻¹, Q = 60 kJ/mol, n = 3. Grain-boundary sliding (Goldsby and Kohlstedt): A₀ = 6.20 × 10⁻¹⁴ Pa⁻¹·⁸ m¹·⁴ s⁻¹, Q = 49 kJ/mol, n = 1.8, grain exponent 1.4."
  - "Tilt of Mars's axis: Paris Observatory, Severe glacial cycles on Mars: about 25° to 45° between 5 and 10 million years ago, about 15° to 35° in the last 5 million. Our own assumptions: clean ice of 917 kg/m³, 200 m thick, a 10° slope, 190 to 220 K, 1 mm grains, no sliding."
paper:
  title: "Morphology and dynamics of steep-fronted glaciers around Alba Mons, Mars"
  authors: "Le Becq N, Scordia L, Conway SJ, Grau Galofre A, Mangold N, Bickel VT, Byrne S"
  journal: "Earth and Planetary Science Letters"
  year: 2027
  doi: "10.1016/j.epsl.2026.120444"
  url: "https://doi.org/10.1016/j.epsl.2026.120444"
  licence: "CC BY 4.0"
  reviewed: true
---

Most glaciers thin out towards their ends. A survey of craters around Alba Mons, the widest volcano on Mars, has found **29** that do not: buried under rock and dust, they stop at a front up to **42°** steep, and some fronts stand more than **200 m** high. The authors think the ice carried rubble downhill while the exposed end turned straight to vapour, cutting the front back. We used the ice-flow maths of the [[glacier-ice]] tool to ask two questions: could ice this cold have crept that far, and could it hold up such a front by flowing? The [[infinite-slope]] tool checks whether loose rubble could stand at that angle, and the [[insolation-calculator]] shows why tilt matters to ice on shady slopes.

## The paper in brief

- **The survey.** Pictures and 3D terrain models from orbit show 29 tongue-shaped deposits, 24 in craters and 5 in pits, all on walls that face the pole. They run 1 to 3 km downhill.
- **The front.** Each ends in a steep face, tens to hundreds of metres high, with a rough, rubbly lower part and a smoother, icier upper part. A debris-covered glacier in northern Iceland has a similar front.
- **The explanation.** The ice is thought to date from a colder period when Mars was tilted further over. Today the glaciers are out of balance: they lose ice at the ends and hold extra ice near their sources.

They are rare. News reports give 738 craters examined, so about **3.3 %** of them hold one. We could read only the abstract, not the full paper, so what follows is our own estimate and not a repeat of the authors' flow model.

## Checked with the tools

**Could the ice have crept 2 km?** Ice flows because its own weight shears it. Mars's weak gravity (3.72 m/s²) makes that push small: 200 m of ice on a 10° slope, our assumed case, has a stress of **118.5 kPa** at its bed. Cold matters even more. Glen's flow law makes ice at 200 K about **5,700 times** stiffer than at 263 K (−10 °C).

| Ice temperature | Surface speed, Glen's law | Time for 2 km | Surface speed, grain sliding (1 mm) | Time for 2 km |
|---|---|---|---|---|
| 190 K | 0.067 mm a year | 30 million years | 0.20 mm a year | 9.8 million years |
| 200 K | 0.45 mm a year | 4.5 million years | 0.96 mm a year | 2.1 million years |
| 210 K | 2.5 mm a year | 0.80 million years | 3.9 mm a year | 0.51 million years |
| 220 K | 12 mm a year | 0.17 million years | 14 mm a year | 0.14 million years |

<!-- fig:creep -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Creep time falls steeply with temperature: about 5 million years at 200 K with Glen's law and 2 million with grain sliding." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Time for the ice to creep 2 km</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Time for the ice to creep 2 km</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">190</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">195</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">205</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">210</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">215</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">220</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Ice temperature (K)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Million years</text><line x1="58" x2="546" y1="146.3" y2="146.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="141.3" text-anchor="end" style="fill:var(--muted)">5 million years: the tilt was last often above 35°</text><path d="M58 88.9L74.3 95.2L90.5 101.5L106.8 107.8L123.1 114L139.3 120.1L155.6 126.1L171.9 132.2L188.1 138.1L204.4 144.1L220.7 149.8L236.9 155.6L253.2 161.3L269.5 167L285.7 172.6L302 178.1L318.3 183.6L334.5 189L350.8 194.4L367.1 199.8L383.3 205L399.6 210.3L415.9 215.5L432.1 220.6L448.4 225.7L464.7 230.8L480.9 235.7L497.2 240.7L513.5 245.6L529.7 250.5L546 255.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 124.5L74.3 129.8L90.5 134.9L106.8 140L123.1 145.1L139.3 150L155.6 155L171.9 160L188.1 164.8L204.4 169.6L220.7 174.4L236.9 179.1L253.2 183.7L269.5 188.4L285.7 193L302 197.5L318.3 201.9L334.5 206.4L350.8 210.8L367.1 215.2L383.3 219.5L399.6 223.8L415.9 228L432.1 232.2L448.4 236.3L464.7 240.4L480.9 244.5L497.2 248.5L513.5 252.5L529.7 256.5L546 260.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Glen's law</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="172" y="40" style="fill:var(--muted)">grain sliding, 1 mm grains</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Our estimate with the Ice flow maths, not the paper's model: 200 m of clean ice on a 10° slope in Mars gravity. The time to creep 2 km, the middle of the 1 to 3 km range, falls from tens of millions of years at 190 K to a few hundred thousand at 220 K.</figcaption></figure>
<!-- /fig:creep -->

So yes, if the ice was near 200 K or warmer. Mars's tilt last swung between about 25° and 45° from 5 to 10 million years ago, and a few million years is enough for a 2 km journey at 200 K. At 190 K it is a stretch. That fits the authors' picture of remnants from a high-tilt period. Slope matters as well: at 200 K, Glen's law needs 35 million years on a 5° slope but only 0.59 million on a 20° one.

**Could flow alone keep the front steep?** Here the answer is no. Flowing glaciers usually carry about 50 to 150 kPa. Under a 42° face, Mars ice reaches 100 kPa at a height of only **44 m**. A 209 m front carries about **477 kPa**.

<!-- fig:front -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A 209 m front at 42 degrees carries about 477 kPa on Mars." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Stress under a 42° ice front</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Stress under a 42° ice front</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Height of the front (m)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Driving stress (kPa)</text><line x1="58" x2="546" y1="244.3" y2="244.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="239.3" text-anchor="end" style="fill:var(--muted)">100 kPa, typical of flowing glaciers</text><path d="M58 272L77.5 265.7L97 259.3L116.6 253L136.1 246.7L155.6 240.3L175.1 234L194.6 227.7L214.2 221.3L233.7 215L253.2 208.7L272.7 202.3L292.2 196L311.8 189.7L331.3 183.3L350.8 177L370.3 170.7L389.8 164.3L409.4 158L428.9 151.7L448.4 145.3L467.9 139L487.4 132.6L507 126.3L526.5 120L546 113.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L77.5 255.3L97 238.6L116.6 221.9L136.1 205.2L155.6 188.5L175.1 171.8L194.6 155.1L214.2 138.4L233.7 121.7L253.2 105L272.7 88.3L292.2 71.6L311.8 54.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="466" cy="139.6" r="4.5" style="fill:var(--ink);opacity:1"/><text x="458" y="131.6" text-anchor="end" style="fill:var(--ink)">209 m front</text><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Mars gravity</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="186.4" y="40" style="fill:var(--muted)">Earth gravity</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The driving stress ρgH sin α for a 42° face. On Mars it passes 100 kPa at a height of 44 m, and a 209 m front reaches 477 kPa: too much for ordinary ice flow to leave standing for long.</figcaption></figure>
<!-- /fig:front -->

Clean ice under that stress should slump. At 200 K our slab formula gives a relaxation time of about **3,400 years**. That overstates the stress in a short front, so we also tried the average for a free-standing cliff, a quarter of ρgH, or **178 kPa**. That gives about **66,000 years**, still far shorter than millions. Something must keep the face steep: ice being lost at the front, as the authors propose, rubble that stiffens the ice, or colder ice than we assumed (at 190 K the cliff figure is about 440,000 years).

**Is the front just a pile of rubble?** Loose rock with a friction angle of 35° has a factor of safety of **0.78** at 42°, and below 1 it slides. This ratio does not depend on gravity, so it holds on Mars too. Only material with a friction angle of 42° or more, or something binding it, stands that steep. Ice is the obvious glue.

**How little ice loss is enough?** At 200 K the surface moves by less than 1 mm a year. Any steady loss at the front faster than that wins against the flow and drives the front back. That agrees with the paper's finding that the glaciers are out of balance.

## How we made the graphs

Both charts come from `scripts/blog-figures/mars-alba-mons-29-steep-fronted-glaciers-ice-flow-speed-and-42-degree-fronts-checked.mjs` in fibub's public code. Speeds are `flow()` and stresses `basalStress()` from `src/lib/sci/glacier.ts`, the code of the [[glacier-ice]] tool's Ice flow tab. The softness A comes from A₀ exp(−Q/RT) with the constants in the sources. The rubble check is `fs()` from `src/lib/sci/infslope.ts`. Front steepness, height and length are from the paper's abstract; thickness, slope, temperature and grain size for Figure 1 are our assumptions.

## How we test the maths

`tests/sci-tools/glacier-ice.mjs` checks 200 m of ice on a 3° slope against an independent calculation (94.16 kPa at the bed), and the speed at every depth against numerical integration. With this article it gained a Mars check: 200 m on 10° at 3.72 m/s² and A = 8.518 × 10⁻²⁹ must give 118.5 kPa and 0.447 mm a year. `tests/sci-tools/infinite-slope.mjs` checks the slope formula. These run with the rest of the site's maths checks.

## Check it yourself

On the [[glacier-ice]] page:

1. Open the **Ice flow** tab. Set **Ice thickness H** to 200, **Surface slope α** to 10, **Ice density ρ** to 917 and **Gravity g** to 3.72.
2. Set **Rate factor A** to 8.518e-29 (200 K) and keep **Exponent n** at 3. The basal shear stress reads **118.5 kPa** and the surface speed **0.000447 m/yr**. Divide 2,000 m by it: about 4.5 million years.
3. Change the thickness to 209 and the slope to 42. The stress rises to **477.1 kPa**.
4. Put gravity back to 9.81 to see the same front on Earth: **1,258 kPa**.

On the [[infinite-slope]] page:

5. Set the **Slope angle** to 42, both cohesions to 0, the **Friction angle** to 35 and **Water** to **Dry**. The result is **FS = 0.78**. Raise the friction angle to 42 and it reaches 1.00.

## What researchers can use it for

- **Limiting ice temperature.** A measured length, thickness and slope, with an age, gives the temperature below which creep is too slow.
- **Comparing flow laws.** Type n = 1.8 and its own A beside Glen's n = 3 to see where the choice matters. With 10 mm grains, sliding at 200 K drops to 0.04 mm a year.
- **Screening fronts.** The stress under a measured face shows at once whether flow could have shaped it.
- **Teaching.** One form shows why the same ice moves so differently on Mars: 46 m a year at Earth's gravity and −10 °C, under half a millimetre at 200 K.

## The fine print

The slab formula assumes an even slope, one temperature and no sliding; real crater ice is none of these. Dust and rock make ice denser and often stiffer. A glacier fed for only part of the time moves less than our steady figure. Mars's tilt history is from calculations, and the glaciers themselves have not been dated here. Whether the deposits hold clean ice is still an interpretation: no one has drilled them.
