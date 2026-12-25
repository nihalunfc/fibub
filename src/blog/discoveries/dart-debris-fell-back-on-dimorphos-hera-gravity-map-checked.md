---
title: "Hera at Dimorphos: how much DART debris fell back, and what it does to gravity"
summary: "A simulation says the 2022 DART impact threw up 13 % of the asteroid Dimorphos and 12 % fell back. We check the fallback times, debris depth, gravity change and orbit shift with fibub tools."
seoDescription: "A DART simulation says 12 % of asteroid Dimorphos was thrown up and fell back. We check the debris depth, fall times and gravity Hera will measure."
tools: [gravity-corrections, two-body-orbit, collision-calculator]
updated: 2026-12-25
published: 2026-12-26
sources:
  - "Raducan, S. D., Karatekin, Ö. and Popescu, M. (2026), Post-DART impact ejecta re-accumulation on Dimorphos and implications for Hera gravity measurements, Astronomy & Astrophysics 715: L2, doi:10.1051/0004-6361/202662657. Licence CC BY 4.0, checked on the A&A page, 2026-12-25. Values used: 580 kg at 6.14 km/s; target axes about 177 × 151 × 116 m, 3.53 or 3.79 × 10⁹ kg; Didymos 5.28 × 10¹¹ kg at 1.206 km; matrix density 1.8 g/cm³, 80 % of that after the impact; 13 % of the mass launched, 12 % landing back, about 80 % of it within 30 minutes; layers over 8 m at the rim, generally below 1 m elsewhere, tens of centimetres near the far side; surface lowered by about 20 m; gravity change about 0.004 mm/s², about 10 %; momentum factors 3.0 and 1.95; the 2.7 × 10⁹ kg estimate it cites from Makadia et al. (2026)."
  - "ESA, Hera reveals stadium-sized asteroid crater from spacecraft impact, 25 November 2026 (esa.int), read 2026-12-25: crater across the full width of the struck face, chaotic tumbling, other boulder fields unchanged from 2022, December approach to about 13 km."
  - "Orbit before the impact (11.92148 h), its shortening (33.0 ± 1.0 minutes) and the speed change of Dimorphos (2.70 ± 0.10 mm/s): Thomas et al. (2023) and Cheng et al. (2023), Nature 616. Used here as a comparison."
  - "Bouguer slab 2πGρh, Kepler motion and conservation of momentum: standard physics. G = 6.6743 × 10⁻¹¹ m³ kg⁻¹ s⁻² (CODATA 2018)."
paper:
  title: "Post-DART impact ejecta re-accumulation on Dimorphos and implications for Hera gravity measurements"
  authors: "Raducan SD, Karatekin Ö, Popescu M"
  journal: "Astronomy & Astrophysics"
  year: 2026
  doi: "10.1051/0004-6361/202662657"
  url: "https://www.aanda.org/articles/aa/full_html/2026/11/aa62657-26/aa62657-26.html"
  licence: "CC BY 4.0"
  reviewed: true
---

In September 2022 NASA's **DART** spacecraft hit the small asteroid **Dimorphos** on purpose, to test whether a crash can push an asteroid. ESA's **Hera** mission is there now, and its first pictures show a crater across the whole width of the struck side. A study published just before those pictures predicts that much of the asteroid's surface is not original any more: it is debris that flew up and fell back. We check that story with three tools: the [[gravity-corrections|Gravity survey corrections]] tool for the pull of the debris, the [[two-body-orbit|Two-body orbit sandbox]] for its flight, and the [[collision-calculator]] for the push.

## The paper in brief

Raducan and colleagues simulated the impact on two computer models of Dimorphos, both loose piles of rubble, one with a 64 m boulder hidden in the middle. They followed the debris for six hours. In the model, about **13 %** of the asteroid's mass is thrown up. About 1 % gets away, and **12 %** falls back, 80 % of that within the first 30 minutes.

The debris is deeper than 8 m at the rim of the impact hollow, generally below 1 m elsewhere, and only tens of centimetres on the far side. Gravity near the impact changes by about 0.004 mm/s², a tenth of its value there. That matters because Hera carries a small craft with a gravity meter that will try to land, and one reading in the wrong place could mislead.

## Checked with the tools

Gravity surveyors use the **milligal** (mGal), a hundred-thousandth of a metre per second squared. A ball with Dimorphos's mass and volume has a surface gravity of 4.4 mGal, or 0.044 mm/s². That is about 220,000 times weaker than on Earth. The paper's 0.004 mm/s² is 0.4 mGal, which is indeed about 10 %.

**How fast does the debris come back?** Escape speed is only 8 cm/s, slower than a crawling baby. Figure 1 shows how long a fragment stays up when thrown at 45°. To be back within 30 minutes it must leave at **less than 3.7 cm/s**, and it rises no higher than 11 m. To land within the six hours simulated it must leave below 7.0 cm/s. The paper says most debris moves at a few cm/s, so its 30-minute figure fits simple orbital motion.

<!-- fig:flight -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Time until a fragment thrown at 45 degrees lands again, on a logarithmic scale. Fragments slower than about 3.7 centimetres per second are back within 30 minutes; those slower than about 7 centimetres per second land within 6 hours; above 8 they escape." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How long debris stays up over Dimorphos</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How long debris stays up over Dimorphos</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">1000</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="172.8" x2="172.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="172.8" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="287.6" x2="287.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="287.6" y="271" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="402.5" x2="402.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="402.5" y="271" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="517.3" x2="517.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="517.3" y="271" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Launch speed (cm/s)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Time before landing (minutes)</text><line x1="58" x2="546" y1="144.7" y2="144.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="58" x2="546" y1="64.8" y2="64.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="519.6" x2="519.6" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="515.6" y="204" text-anchor="end" style="fill:var(--muted)">escape</text><path d="M86.7 222.4L98.2 211.4L109.7 203L121.2 196.2L132.6 190.4L144.1 185.3L155.6 180.8L167.1 176.6L178.6 172.7L190 168.9L201.5 165.3L213 161.9L224.5 158.5L236 155.2L247.5 151.9L258.9 148.6L270.4 145.3L281.9 141.9L293.4 138.5L304.9 135L316.4 131.4L327.8 127.7L339.3 123.8L350.8 119.8L362.3 115.5L373.8 111.2L385.2 106.5L396.7 101.5L408.2 96.2L419.7 90.4L431.2 84L442.7 76.9L454.1 68.9L465.6 59.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Time in flight for a fragment thrown at 45° from a sphere with Dimorphos’s mass and volume, from the Two-body orbit sandbox’s maths. The time axis is logarithmic. The dashed lines are 30 minutes and 6 hours, the end of the simulation.</figcaption></figure>
<!-- /fig:flight -->

**How deep is the debris?** 12 % of 3.53 billion kg, at the paper's looser density of 1,440 kg/m³, is 294,000 m³. Spread evenly over the whole asteroid it would be **4.3 m deep**. Yet the paper finds less than 1 m over most of the surface. A 1 m layer everywhere would hold only 23 % of the material. So by this budget at least three quarters of the fallback has to sit in and around the impact hollow. The paper does not state this split, but it follows from its numbers.

This also helps with Hera's pictures. ESA says the boulder fields away from the crater look the same as in 2022. A layer of tens of centimetres would not bury boulders several metres wide, so that observation alone does not rule out the blanket.

**What does a layer do to gravity?** A flat layer pulls with 0.060 mGal per metre of depth (Figure 2). To make 0.4 mGal on its own it would need to be 6.6 m thick. So the big signal belongs to the hollow and its rim, not to the thin blanket.

<!-- fig:layer -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The Bouguer slab formula at 1440 kilograms per cubic metre gives 0.06 milligal per metre of debris. A dashed line marks 0.4 milligal, the size of the change in the paper, which a slab reaches at 6.6 metres." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gravity pull of a debris layer on Dimorphos</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gravity pull of a debris layer on Dimorphos</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="176.3" y2="176.3" style="stroke:var(--line)"/><text x="52" y="180.3" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="118.6" y2="118.6" style="stroke:var(--line)"/><text x="52" y="122.6" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="60.9" y2="60.9" style="stroke:var(--line)"/><text x="52" y="64.9" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="155.6" y="251" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="253.2" y="251" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="350.8" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="448.4" y="251" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Layer thickness (m)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Extra pull (mGal)</text><line x1="58" x2="546" y1="118.6" y2="118.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="106.8" x2="106.8" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="110.8" y="44" text-anchor="start" style="fill:var(--muted)">1 m</text><line x1="448.4" x2="448.4" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="452.4" y="44" text-anchor="start" style="fill:var(--muted)">rim: 8 m</text><path d="M58 234L82.4 225.3L106.8 216.6L131.2 207.9L155.6 199.1L180 190.4L204.4 181.7L228.8 173L253.2 164.3L277.6 155.6L302 146.9L326.4 138.2L350.8 129.5L375.2 120.7L399.6 112L424 103.3L448.4 94.6L472.8 85.9L497.2 77.2L521.6 68.4L546 59.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The extra pull of a flat layer of debris, from the Bouguer slab formula in the Gravity survey corrections tool, at 1,440 kg/m³. The dashed line is the 0.4 mGal change the paper finds near the impact site.</figcaption></figure>
<!-- /fig:layer -->

**Why gravity rises in the hollow.** Two effects fight there:

- The new floor is 20 m closer to the centre, which adds about **2.4 mGal**.
- The 20 m of removed rubble no longer pulls down, which takes away **1.3 mGal** for a disc 60 m in radius (our assumption), or 1.5 mGal for an endless slab.

The sum is a rise of **0.9 to 1.2 mGal**. The paper also finds a rise, but a smaller one, about 0.4 mGal. Our estimate treats the asteroid as a ball and ignores the mass that left the hollow for other places, so it gets the direction right and the size only roughly. The point is that the answer is a small difference between two larger numbers, which makes it sensitive to the hollow's exact shape.

**A second signal of the same size.** Didymos, the larger partner, pulls more on the near end of Dimorphos than on its middle. At the long end this tide is **0.36 mGal**, and the spin of the asteroid adds 0.18 mGal if it always shows the same face. The paper includes both. But Hera has found Dimorphos tumbling, so both will change from hour to hour, by amounts similar to the 0.4 mGal signal. The lander's reading will need a good model of the tumble.

**The push.** DART brought 3.56 million kg·m/s of momentum. If the spacecraft had simply stuck, the asteroid would have changed speed by 1.01 mm/s. The measured change along its orbit is 2.70 mm/s, because debris flying off backwards adds a kick.

| Mass of Dimorphos | Speed change if nothing flew off | Kick factor needed for 2.70 mm/s |
|---|---|---|
| 3.53 × 10⁹ kg (rubble model) | 1.01 mm/s | 2.7 |
| 3.79 × 10⁹ kg (with big boulder) | 0.94 mm/s | 2.9 |
| 2.7 × 10⁹ kg (newer estimate the paper cites) | 1.32 mm/s | 2.0 |

The simulation gives a factor of about **3.0**, close to what its own masses need. If the lighter estimate is right, a factor of 3.0 would give 4.0 mm/s, far too much. So weighing Dimorphos, one of Hera's main jobs, will also test how strong this simulated impact should be.

Slowing the asteroid by 2.70 mm/s shortens the orbit by **32 minutes** in the two-body tool. The measured figure is 33.0 ± 1.0 minutes.

## How we made the graphs

The script `scripts/blog-figures/dart-debris-fell-back-on-dimorphos-hera-gravity-map-checked.mjs` calls `bouguerSlab` and `terrainCorrection` from `src/lib/sci/gravity.ts`, `kepler` and `elements` from `src/lib/sci/phtwobody.ts`, and `collide1D` from `src/lib/sci/phcollision.ts`. They power the three tools named above. Masses, sizes, densities and debris shares come from the paper. The 45° launch angle, the ball shape for gravity and flight, and the 60 m disc are **our assumptions**. We read the paper's three axes as full lengths. They then give a density of 2,175 kg/m³, sensible for 1,800 kg/m³ rubble mixed with denser boulders.

## How we test the maths

- `tests/sci-tools/gravity-corrections.mjs` compares the slab and ring formulas with SciPy integrations, and pins the slab at 0.04193 mGal per metre for 1,000 kg/m³.
- `tests/sci-tools/two-body-orbit.mjs` compares the orbit solver with SciPy integrations, and with the published binary asteroid (4337) Arecibo.
- New with this article: a 60 m disc 20 m thick at 1,800 kg/m³ must give 1.265 mGal, and a 2.70 mm/s brake must shorten Dimorphos's orbit by 31.96 minutes.

These run whenever the science tests are run.

## Check it yourself

1. Open the [[collision-calculator]]. Type **580** in *Mass 1*, **6140** in *Velocity 1 before*, **3530000000** in *Mass 2*, **0** in *Velocity 2 before*, and press **Stick (0)**. *Body 2 after* reads **0.001009 m/s**, or 1.01 mm/s.
2. Open the [[two-body-orbit|Two-body orbit sandbox]] and set *Units* to **Planet scale**. For body 1 type mass **8.841e-14** and zeros elsewhere. For body 2 type mass **5.911e-16**, x **1.1829**, y **0**, vx **0** and vy **0.00017318**. The period is **11.92 hours**, the orbit before DART.
3. Change that vy to **0.00017048**, which is 2.70 mm/s slower. The period falls to **11.39 hours**, 32 minutes less.
4. Open [[gravity-corrections|Gravity survey corrections]] and set *Bouguer density* to **1440**. The *Simple Bouguer anomaly* line now quotes **0.06039 mGal per metre**, the pull of the debris.
5. Set the density to **1800**. In *Terrain correction by rings*, replace the text with one line, **0 60 20**. It reads **1.265 mGal**, the pull of the missing rubble.

## What researchers can use it for

- **Turn a gravity reading into a debris depth** with the slab formula, and see at once if the answer is believable.
- **Estimate fall times and heights** of dust or boulders on any small body in the [[two-body-orbit|orbit sandbox]].
- **Check a momentum claim**: mass, speed and speed change give the kick factor in a minute.
- **Teach why asteroid gravity is strange**, with tides and spin as large as the features you are looking for.

## The fine print

- The paper is a simulation, submitted before Hera's crater pictures came out. ESA has not yet published a measured crater size, mass or debris depth.
- Our flight times leave out the pull of Didymos. Its influence takes over about 160 m from the centre of Dimorphos, so the slow, low debris is fine but anything near 7 cm/s is only a rough guide.
- With the paper's masses and 1.206 km spacing, the orbit takes 12.3 hours, not the observed 11.92. We used 1.183 km in the orbit check so that the period matches.
- The kick factor in our table uses only the speed change along the orbit. Published values also correct for the direction of the debris, so they differ somewhat.
- About 6 % of the debris had not landed or left when the simulation stopped.
