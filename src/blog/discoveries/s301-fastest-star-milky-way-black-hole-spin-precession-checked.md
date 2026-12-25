---
title: "S301, the fastest star in the Milky Way: how much black hole spin turns its orbit"
summary: "S301 passes the Milky Way's black hole at 8.5 % of light speed. We rebuild its orbit with exact Kerr geodesics: spin moves it by up to 0.11° per lap, and today's eccentricity error hides that."
seoDescription: "S301 passes our galaxy's black hole at 8.5 % of light speed. We check its orbit, 2° precession and spin signal with exact Kerr geodesics."
tools: [kerr-orbits, schwarzschild-orbits, tidal-disruption]
updated: 2026-12-25
published: 2026-12-26
sources:
  - "GRAVITY+ Collaboration (2026), Discovery of a star sensitive to the spin of Sagittarius A*, Nature 657: 359-363, doi:10.1038/s41586-026-10894-w. Licence CC BY 4.0, checked in the Crossref record and on the PubMed Central page (PMC13558046), 2026-12-25; the Crossref record shows no correction. Read there and in the authors' version, arXiv:2607.12664. Values used: semi-major axis 83.0 ± 0.7 mas, period 8.68 ± 0.11 years, eccentricity 0.9832 ± 0.0010 or 0.9824 ± 0.0011, pericentre passage 2023.126 ± 0.010, 4.297 × 10⁶ solar masses at 8277 pc, pericentre 136 or 142 Schwarzschild radii, top speed 25,600 or 25,000 km/s, advance 2.0° or 1.9° per orbit, spin term 0.11° per orbit, plane turning time 58,000 years, forecast spin error below 0.2."
  - "Piran, T. et al. (2026), S301 and friends: Measuring the spin of Sgr A*, Astronomy & Astrophysics 715: A316, doi:10.1051/0004-6361/202662189, CC BY 4.0: orbit of S2 (24,100 GM/c², eccentricity 0.8844) and the point that unseen mass also turns S301's orbit. Used as a comparison."
  - "Kerr geodesics and the weak-field advance 6πM/p: standard general relativity (Bardeen, Press and Teukolsky 1972, ApJ 178: 347; Schmidt 2002, Class. Quantum Grav. 19: 2743)."
paper:
  title: "Discovery of a star sensitive to the spin of Sagittarius A*"
  authors: "GRAVITY+ Collaboration, Abd El Dayem K, Abuter R, Aimar N, Amaro-Seoane P, Berdeu A, Berger J-P, Bourdarot G, Brandner W, Burkert A et al."
  journal: "Nature"
  year: 2026
  doi: "10.1038/s41586-026-10894-w"
  url: "https://www.nature.com/articles/s41586-026-10894-w"
  licence: "CC BY 4.0"
  reviewed: true
---

A faint star called **S301** goes round the black hole at the centre of our galaxy, **Sagittarius A\***, once every 8.7 years, and at its closest it moves at about 25,000 km/s. That makes it the fastest star known in the Milky Way. It comes close enough that the black hole's **spin**, not only its mass, should slowly turn its orbit. We rebuilt the published orbit with the [[kerr-orbits|Kerr orbits tool]], which follows exact paths around a spinning black hole. The published numbers hold up, and the check shows what stands between today's data and a spin measurement. For the same orbit without spin use the [[schwarzschild-orbits|Schwarzschild orbit plotter]], and to see when a star would be torn apart instead, the [[tidal-disruption]] tool.

## The paper in brief

The GRAVITY+ team combined the light of the four large telescopes at Paranal in Chile and tracked a star of magnitude 19.3 very close to Sagittarius A\*. Its orbit is 83 thousandths of an arcsecond in half-length and extremely stretched. The data so far allow two orientations, with **eccentricity** (0 is a circle, 1 is a path that never closes) of 0.9832 or 0.9824.

The closest point, the **pericentre**, is 136 or 142 **Schwarzschild radii** from the black hole. One Schwarzschild radius is the size of a black hole that does not spin, here 12.7 million km. This is about ten times closer than the well-known star S2 gets. The team argues that S301's motion is directly sensitive to the spin, and that data up to 2035 could measure the spin to better than 0.2 on a scale from 0 to 1.

## Checked with the tools

**The orbit.** We gave the tool only the published size, eccentricity, mass and distance. Everything in the right-hand columns is worked out.

| Quantity | Paper, first / second solution | Tool, first / second solution |
|---|---|---|
| Period | 8.68 years (both) | 8.69 years (both) |
| Pericentre (Schwarzschild radii) | 136 / 142 | 136.1 / 142.5 |
| Top speed (km/s) | 25,600 / 25,000 | 25,594 / 25,001 |
| Advance per orbit, no spin | 2.0° / 1.9° | 2.019° / 1.927° |
| Change from full spin, flat orbit | 0.11° | 0.115° / 0.107° |
| Time for the orbit to turn once | 1,560 / 1,630 years | 1,549 / 1,623 years |
| Time for the orbit's plane to turn once | about 58,000 years | 54,000 / 57,900 years |

Every value agrees. The small gap in the second-last row has a reason, explained below.

**What spin does.** The orbit does not close: each lap, its long axis turns by about 2°. That is the **pericentre advance**, and most of it comes from the black hole's mass alone. Spin adds or subtracts a little (Figure 1). If the star circles the same way as a black hole spinning near its limit, the advance drops to 1.904°. If it circles the other way, it rises to 2.138°.

<!-- fig:spin -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The advance per orbit of S301 from exact Kerr geodesics. Without spin it is 2.019 degrees. It falls to 1.904 degrees for an orbit going with a nearly maximal spin and rises to 2.138 degrees against it. The textbook formula without spin gives 2.001 degrees." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What the spin does to S301’s turn per orbit</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What the spin does to S301’s turn per orbit</text><line x1="58" x2="546" y1="256.1" y2="256.1" style="stroke:var(--line)"/><text x="52" y="260.1" text-anchor="end" style="fill:var(--muted)">1.9</text><line x1="58" x2="546" y1="176.9" y2="176.9" style="stroke:var(--line)"/><text x="52" y="180.9" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="97.6" y2="97.6" style="stroke:var(--line)"/><text x="52" y="101.6" text-anchor="end" style="fill:var(--muted)">2.1</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">0.6</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">0.8</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Black hole spin a/M</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Advance per orbit (degrees)</text><line x1="58" x2="546" y1="161.8" y2="161.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="58" x2="546" y1="175.8" y2="175.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 161.8L82.4 157.1L106.7 152.5L131.1 147.8L155.4 143.2L179.8 138.6L204.1 133.9L228.5 129.2L252.8 124.5L277.2 119.9L301.5 115.2L325.9 110.5L350.2 105.7L374.6 101.1L398.9 96.3L423.3 91.5L447.6 86.9L472 82.1L496.3 77.4L520.7 72.6L545 67.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 161.8L82.4 166.4L106.7 171L131.1 175.6L155.4 180.2L179.8 184.8L204.1 189.4L228.5 193.9L252.8 198.5L277.2 203L301.5 207.6L325.9 212.1L350.2 216.7L374.6 221.2L398.9 225.7L423.3 230.2L447.6 234.7L472 239.3L496.3 243.7L520.7 248.2L545 252.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">against the spin</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">with the spin</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. S301’s pericentre advance per orbit from the Kerr orbits tool’s maths, against the spin of the black hole, for an orbit flat to the hole’s equator. The upper dashed line is the exact value with no spin; the lower one is the textbook formula.</figcaption></figure>
<!-- /fig:spin -->

At the far end of the orbit, 0.115° is a shift of about **330 millionths of an arcsecond** per lap, if we see the orbit face-on. The forecast in the paper assumes single measurements good to 100 millionths, so the shift is within reach. The mass effect moves the same point by 5,800 millionths.

**First hurdle: the textbook formula is not good enough.** The usual formula, 6πM/p, gives 2.001° per orbit. The exact value is 2.019°. The difference of 0.018° sounds tiny, but it equals the effect of a spin of **0.15**. An analysis that used only the first-order formula would find a spin where there is none. The paper says the next-order terms must be modelled, and this puts a size on the reason. The paper's 1,560 years also matches the first-order formula, which gives 1,563.

**Second hurdle: the shape of the orbit.** A change of 0.001 in eccentricity, the published error, moves the predicted advance from 1.906° to 2.147°. That is about 0.12° each way, as much as a full spin (Figure 2). So the spin cannot be read off by comparing one measured angle with a prediction made from today's orbit. The orbit's shape has to improve by about five times just to bring this error down to a spin of 0.2. A second pericentre passage does both jobs, since it sharpens the shape and shows the turn.

<!-- fig:ecc -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Advance per orbit against eccentricity for no spin and for a nearly maximal spin with and against the orbit. Across the measured eccentricity range the no-spin curve moves by as much as the spin moves it." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Eccentricity error against the spin signal</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Eccentricity error against the spin signal</text><rect x="197.4" y="50" width="232.4" height="222" style="fill:var(--accent-soft)"/><text x="313.6" y="64" text-anchor="middle" style="fill:var(--muted)">measured ± 0.0010</text><line x1="58" x2="546" y1="230.9" y2="230.9" style="stroke:var(--line)"/><text x="52" y="234.9" text-anchor="end" style="fill:var(--muted)">1.8</text><line x1="58" x2="546" y1="177.7" y2="177.7" style="stroke:var(--line)"/><text x="52" y="181.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="124.6" y2="124.6" style="stroke:var(--line)"/><text x="52" y="128.6" text-anchor="end" style="fill:var(--muted)">2.2</text><line x1="58" x2="546" y1="71.4" y2="71.4" style="stroke:var(--line)"/><text x="52" y="75.4" text-anchor="end" style="fill:var(--muted)">2.4</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0.981</text><line x1="174.2" x2="174.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="174.2" y="289" text-anchor="middle" style="fill:var(--muted)">0.982</text><line x1="290.4" x2="290.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="290.4" y="289" text-anchor="middle" style="fill:var(--muted)">0.983</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">0.984</text><line x1="522.8" x2="522.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="522.8" y="289" text-anchor="middle" style="fill:var(--muted)">0.985</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Eccentricity</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Advance per orbit (degrees)</text><path d="M58 208.6L78.3 203.8L98.7 199L119 194L139.3 189L159.7 183.8L180 178.6L200.3 173.2L220.7 167.7L241 162.1L261.3 156.4L281.7 150.6L302 144.6L322.3 138.6L342.7 132.3L363 126L383.3 119.5L403.7 112.9L424 106.1L444.3 99.1L464.7 92.1L485 84.8L505.3 77.3L525.7 69.7L546 61.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 234.8L78.3 230.3L98.7 225.9L119 221.3L139.3 216.6L159.7 211.9L180 207L200.3 202.1L220.7 197L241 191.9L261.3 186.7L281.7 181.3L302 175.8L322.3 170.3L342.7 164.5L363 158.7L383.3 152.8L403.7 146.7L424 140.5L444.3 134.1L464.7 127.6L485 121L505.3 114.2L525.7 107.2L546 100.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L78.3 256L98.7 251.9L119 247.7L139.3 243.4L159.7 239.1L180 234.6L200.3 230.1L220.7 225.5L241 220.8L261.3 215.9L281.7 211.1L302 206.1L322.3 200.9L342.7 195.7L363 190.4L383.3 185L403.7 179.4L424 173.7L444.3 167.9L464.7 162L485 155.9L505.3 149.7L525.7 143.4L546 136.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">against full spin</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">no spin</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">with full spin</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The same advance against the orbit’s eccentricity. The shaded band is the published value for the first solution, 0.9832 ± 0.0010. Moving across half of it changes the advance about as much as a full spin does.</figcaption></figure>
<!-- /fig:ecc -->

**When is the next pass?** The last was in early 2023. Adding one period gives **late 2031**, give or take a month or two. This date is our sum, not a statement in the paper. At that pass, gravity and speed together should stretch the star's light by about 0.74 %, the same as an extra 2,200 km/s of recession. The same sum for S2 gives 209 km/s, close to the roughly 200 km/s seen in 2018. Nobody has measured S301's spectrum yet.

## How we made the graphs

The script `scripts/blog-figures/s301-fastest-star-milky-way-black-hole-spin-precession-checked.mjs` turns 83.0 thousandths of an arcsecond at 8277 parsecs into 687 au, or 16,197 M, where M = GM/c² is the tool's length unit. It then calls `constantsFor` and `describe` from `src/lib/sci/kerr-orbits.ts`, the maths behind the [[kerr-orbits|Kerr orbits tool]]. "Full spin" is 0.998, the tool's limit. The black hole's real spin and its tilt to S301's orbit are unknown, so the flat orbits in the figures are **our assumption**, chosen because they give the largest effect. The time for the plane to turn is for an orbit over the poles.

## How we test the maths

Writing this article found a fault in the tool. For very wide orbits like this one, with spin switched on, it wrongly reported that no bound orbit exists, because rounding errors swamped the solver. We rewrote that step and added these checks to `tests/sci-tools/kerr-orbits.mjs`:

- S301's first solution must give 2.0190° without spin, equal to the separate closed-form answer of the [[schwarzschild-orbits|Schwarzschild plotter]] to six digits.
- With spin 0.998 it must give 1.9044° and 2.1375° for the two directions, and the difference must match the published first-order spin formula within 4 %.
- The tool's older checks still pass, including a comparison with long numerical integrations of close orbits, and a published case where a black hole of spin 0.706 has its innermost stable orbit at 3.36 M.

## Check it yourself

On the [[kerr-orbits|Kerr orbits tool]], in the *Black hole and orbit* card:

1. Type **0.998** in *Spin a/M* and **4297000** in *Mass (solar masses)*.
2. Type **272.11** in *Closest distance r_p (M)* and **32122.36** in *Farthest distance r_a (M)*. Leave *Inclination* at **0**.
3. The headline reads **Periapsis advances 1.904° per orbit**. The *Advance of periapsis* line adds that the same orbit without spin gives **2.0191°**.
4. *Radial period* reads **3173 days**, which is 8.69 years, and *Closest and farthest* starts with **11.54 au**.
5. Change *Inclination* to **180**. The advance becomes **2.138°**.
6. Set it to **90**. The plane now turns by **0.0578°** per orbit, the sideways drag of the spinning black hole.

## What researchers can use it for

- **Size a spin signal before asking for telescope time**: type any star's closest and farthest distance and read the advance with and without spin.
- **Decide whether first-order formulas are enough** by comparing the exact advance with 6πM/p in the [[schwarzschild-orbits|Schwarzschild plotter]].
- **Test an orbit-fitting code** against exact values for a very stretched orbit, where rounding errors bite.
- **Check that a star survives its closest pass** with the [[tidal-disruption]] tool. The paper puts the danger line for S301 at about 10 Schwarzschild radii, far inside its orbit.

## The fine print

- We recomputed the orbit from the published elements. We did not refit the telescope data, and the two orientation solutions remain open.
- The star and black hole are alone in our calculation. Unseen stars, stellar remnants or gas near the centre would also turn the orbit. The follow-up study by Piran and colleagues treats this as the main obstacle, and suggests using S2 and other stars to calibrate it.
- The 0.15 "false spin" is a guide, not an exact bias. Eccentricity means slightly different things in different coordinate systems at this level, and a real fit adjusts all the orbit's numbers together.
- The team's own fit finds 0.94 ± 0.88 for the size of the mass-driven advance, where 1 is Einstein's prediction. So even the 2° turn is not yet clearly measured for S301.
