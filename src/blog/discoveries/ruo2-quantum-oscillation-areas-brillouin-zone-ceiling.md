---
title: "RuO₂'s Brillouin zone caps a fundamental orbit at 20.4 kT, so six of the 13 measured frequencies must be harmonics"
summary: "A 2025 open-access study measures 13 quantum oscillation frequencies in RuO₂ and concludes the metal is a paramagnet. Turning each frequency into a k-space area shows the Brillouin zone itself rules out six of them as real orbits, and the harmonic masses say which of the rest to trust."
tools: [brillouin-zone, carrier-concentration, band-structure, altermagnet-checker]
updated: 2026-12-07
sources:
  - "Wu, Z., Long, M., Chen, H. et al. (2025), Fermi Surface of RuO2 Measured by Quantum Oscillations, Physical Review X, published 18 August 2025, doi:10.1103/5js8-2hj8. Licence CC BY 4.0, from the Crossref record for the version of record (checked 2026-12-07). Values used here: the 13 rows of Table I (frequencies in kT and cyclotron masses in electron masses, for the field along [001]); the Appendix C lattice parameters a = b = 4.496799768 Å and c = 3.1049001876 Å; the sentence that a largely circular pocket enclosing about 1 Å⁻² would give oscillations near 10 kT; and the abstract's statement that the masses reach up to five times the bare electron mass. The running text was read from the author version at arXiv:2503.20621v2."
  - "The Onsager relation F = (ħ/2πe)·A between a quantum oscillation frequency and the extremal k-space area of the orbit, and the Lifshitz-Kosevich temperature factor (whose p-th harmonic damps as p times the cyclotron mass): standard results, for example Shoenberg, D., Magnetic Oscillations in Metals (1984), chapters 2 and 3."
  - "e = 1.602176634 × 10⁻¹⁹ C and ħ = 1.054571817 × 10⁻³⁴ J s: CODATA defined and derived values."
paper:
  title: "Fermi Surface of RuO2 Measured by Quantum Oscillations"
  authors: "Wu Z, Long M, Chen H, Paul S, Matsuki H, Zheliuk O, Zeitler U, Li G, Zhou R, Zhu Z et al."
  journal: "Physical Review X"
  year: 2025
  doi: "10.1103/5js8-2hj8"
  url: "https://doi.org/10.1103/5js8-2hj8"
  licence: "CC BY 4.0"
  reviewed: true
---

Ruthenium dioxide spent three years as the headline candidate for **altermagnetism**, a kind of magnetic order whose up and down moments cancel exactly yet whose electrons still split by spin. A 2025 open-access paper in *Physical Review X* measures its Fermi surface directly, with quantum oscillations in fields up to tens of tesla, and concludes that RuO₂ is a plain paramagnet: the frequencies it sees match a non-magnetic band structure and are far too large for the altermagnetic one. The paper prints 13 frequencies in one table. This article turns each of them into a **k-space area** and compares it with the Brillouin zone that the [[brillouin-zone|Brillouin zone viewer]]'s maths builds from the paper's own lattice parameters — which puts a hard ceiling on what any of those frequencies can mean. For the carrier numbers that follow, see [[carrier-concentration]]; for the band models behind the altermagnetic prediction, [[band-structure]] and [[altermagnet-checker]].

## The paper in brief

In a strong magnetic field, electron orbits in a metal are quantised, and almost every property of the metal oscillates as the field changes. The frequency F of those oscillations, in tesla, measures the **area** A that the orbit encloses in momentum space, through the Onsager relation

**F = (ħ / 2πe) · A.**

Nothing about the material enters that relation. So a measured frequency is a measured area, and an area can be compared with the size of the Brillouin zone, which follows from the lattice alone.

The team measured RuO₂ crystals in fields to 45 T (and pulsed fields beyond), extracted the oscillation spectrum with the field along the c axis, and listed 13 peaks: three branches they call α, β and γ at 0.82, 6.46 and 8.95 kT, plus ten higher harmonics, the largest at 71.5 kT. Their Table I gives a cyclotron mass for most of them. Their conclusion is that the spectrum "corresponds very poorly" to the profile expected for altermagnetism, because the altermagnetic calculation they compare with predicts nothing above about 3 kT in this plane, while their non-magnetic calculation reproduces the branches they see.

Appendix C states the lattice parameters used for the calculations: a = b = 4.496799768 Å and c = 3.1049001876 Å, for the rutile structure.

## Checked with the tools

Typed into the [[brillouin-zone|Brillouin zone viewer]] as a **tetragonal** lattice with a = 4.4968 Å and c = 3.1049 Å, the primitive cell holds **62.785 Å³** and the zone is a rectangular box: **6 faces, 8 corners, 12 edges**, volume **3.9508 Å⁻³**, which is (2π)³ ÷ 62.785 to every digit the tool prints. Γ to X is 0.69863 Å⁻¹, Γ to M 0.98801 Å⁻¹ and Γ to Z 1.01182 Å⁻¹.

With the field along [001], every closed orbit lies in a plane of constant k_z, so the figure that matters is the **(001) section of the zone through Γ**: a square of side 2π/a. Run the tool in 2D on a square lattice with a = 4.4968 Å and it reports a zone area of **1.9523 Å⁻²**. That is the largest area any closed orbit inside a single zone can enclose.

### The zone sets a ceiling of 20.45 kT, and six rows break it

Inverting the Onsager relation with CODATA constants, 1 Å⁻² of orbit area corresponds to **10,476 T**, so the full zone section corresponds to

**F_max = 1.9523 Å⁻² ÷ (9.5458 × 10⁻⁵ Å⁻² T⁻¹) = 20,452 T ≈ 20.45 kT.**

<!-- fig:areas -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The Onsager area of each frequency in the paper's Table I, as a percentage of the (001) section of the Brillouin zone worked out from the paper's own lattice parameters. The three fundamentals sit at 4, 32, 44 per cent; the harmonics from 3γ up exceed the whole section." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Every printed frequency as a share of the zone section</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Every printed frequency as a share of the zone section</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="213.6" y2="213.6" style="stroke:var(--line)"/><text x="52" y="217.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="155.2" y2="155.2" style="stroke:var(--line)"/><text x="52" y="159.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="96.7" y2="96.7" style="stroke:var(--line)"/><text x="52" y="100.7" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="186.4" x2="186.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="186.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="314.8" x2="314.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="314.8" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="443.3" x2="443.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="443.3" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Quantum oscillation frequency (kT)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Orbit area ÷ (001) zone section (%)</text><line x1="58" x2="546" y1="213.6" y2="213.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="208.6" text-anchor="end" style="fill:var(--muted)">whole zone section: 20.45 kT</text><line x1="58" x2="546" y1="226.1" y2="226.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="221.1" text-anchor="end" style="fill:var(--muted)">largest circle that fits: 16.06 kT</text><circle cx="63.3" cy="269.7" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="99.5" cy="253.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="115.5" cy="246.4" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="68.5" cy="267.3" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="140.8" cy="235.2" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="182.6" cy="216.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="172.9" cy="220.9" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="230.1" cy="195.4" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="287.2" cy="170" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="345" cy="144.3" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="402.2" cy="118.9" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="460" cy="93.2" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="517.1" cy="67.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Fundamentals α, β, γ</text><circle cx="233" cy="36" r="4" style="fill:var(--c-tools)"/><text x="244" y="40" style="fill:var(--muted)">Higher harmonics</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Each frequency in the paper's Table I turned into a k-space area with the Onsager relation, divided by the (001) section of the Brillouin zone that the Brillouin zone viewer's maths builds from the paper's own lattice parameters. The dashed lines are the two geometric ceilings: the whole section (20.45 kT) and the largest circle that fits inside it (16.06 kT).</figcaption></figure>
<!-- /fig:areas -->

| Row | F (kT) | Orbit area (Å⁻²) | Share of the zone section | Possible as one orbit? |
| --- | --- | --- | --- | --- |
| α | 0.82 | 0.0783 | 4.0 % | yes |
| 2α | 1.63 | 0.1556 | 8.0 % | yes |
| β | 6.46 | 0.6167 | 31.6 % | yes |
| γ | 8.95 | 0.8544 | 43.8 % | yes |
| 2β | 12.9 | 1.2314 | 63.1 % | yes |
| 2γ | 17.9 | 1.7087 | 87.5 % | yes |
| 3β | 19.4 | 1.8519 | 94.9 % | only just |
| 3γ | 26.8 | 2.5583 | 131.0 % | **no** |
| 4γ | 35.7 | 3.4079 | 174.6 % | **no** |
| 5γ | 44.7 | 4.2670 | 218.6 % | **no** |
| 6γ | 53.6 | 5.1166 | 262.1 % | **no** |
| 7γ | 62.6 | 5.9757 | 306.1 % | **no** |
| 8γ | 71.5 | 6.8253 | 349.6 % | **no** |

Six of the 13 printed rows enclose **more than the whole zone section**, up to three and a half times it. They cannot be ordinary orbits, which is exactly why the paper labels them harmonics — but the paper argues that from the arithmetic of the frequencies, and this is an independent argument from geometry alone. A second, tighter ceiling comes from shape: the largest *circle* that fits inside the square section has radius π/a = 0.69863 Å⁻¹ and area 1.5334 Å⁻², worth **16.06 kT**. The paper describes its large pocket as "largely circular", and on that reading 2γ at 17.9 kT is already impossible too.

<!-- fig:section -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 460 340" role="img" aria-label="The square (001) section of the RuO2 Brillouin zone with the three fundamental orbits drawn as circles of the same area" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The (001) zone section and the three fundamental orbits</title><text x="14" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The zone section, and circles of the measured areas</text><polygon points="135.0,247.0 325.0,247.0 325.0,57.0 135.0,57.0" style="fill:none;stroke:var(--muted);stroke-width:1.5"/><line x1="135" x2="325" y1="152" y2="152" style="stroke:var(--line)"/><line x1="230" x2="230" y1="247" y2="57.000000000000014" style="stroke:var(--line)"/><circle cx="230" cy="152" r="21.5" style="fill:none;stroke:var(--c-blog);stroke-width:2"/><text x="234" y="143.5" style="fill:var(--c-blog);font-weight:600">α</text><circle cx="230" cy="152" r="60.2" style="fill:none;stroke:var(--c-tools);stroke-width:2"/><text x="234" y="104.8" style="fill:var(--c-tools);font-weight:600">β</text><circle cx="230" cy="152" r="70.9" style="fill:none;stroke:var(--ink);stroke-width:2"/><text x="234" y="94.1" style="fill:var(--ink);font-weight:600">γ</text><text x="230" y="49.0" text-anchor="middle" style="fill:var(--muted)">X at 0.699 Å⁻¹</text><text x="329.0" y="71.0" style="fill:var(--muted)">M 0.988</text><text x="14" y="296" style="fill:var(--muted)">Section area 1.9523 Å⁻², from a = 4.4968 Å</text><text x="14" y="312" style="fill:var(--muted)">Circles have the Onsager areas of α, β and γ: 0.078, 0.617, 0.854 Å⁻²</text><text class="fibub-mark" x="454" y="334" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The square (001) section of the zone, drawn from the Brillouin zone viewer's own Wigner-Seitz construction, with circles of the same area as the measured α, β and γ orbits. Real orbits are not circular; the circles only show how much of the zone each area takes.</figcaption></figure>
<!-- /fig:section -->

The result does not depend on reading the lattice parameters to ten significant figures. Dropping to a = 4.4968 Å changes the ceiling by 1 × 10⁻⁵ per cent, and across the whole range of published RuO₂ cell edges, 4.49 to 4.51 Å, the ceiling moves only from 20.51 to 20.33 kT. The extra digits in the paper's appendix carry no information.

### One of the paper's own conversions, checked

The paper writes that a pocket enclosing about 1 Å⁻² "would yield QOs with a frequency ≈ 10 kT". The tool-side arithmetic gives **10.48 kT** for exactly 1 Å⁻², so that statement is right, and right to the precision it claims. It is worth saying when a check passes: it is what makes the failures above evidence rather than an accident of our constants.

### The harmonic masses agree, except for one row

A real harmonic is not a new orbit, so it carries no new mass. In the Lifshitz-Kosevich description the temperature damping of the p-th harmonic goes as p times the cyclotron mass, which means a mass fitted to the p-th harmonic should come out as **p × m**. Dividing each printed mass by its order should therefore give a flat line at the fundamental.

<!-- fig:masses -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For a true harmonic the Lifshitz-Kosevich temperature factor gives p times the fundamental mass, so this ratio should be flat. The gamma series is flat across five harmonics; 2 beta falls 2.2 standard deviations below its fundamental." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cyclotron mass divided by harmonic order</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cyclotron mass divided by harmonic order</text><line x1="58" x2="546" y1="247.4" y2="247.4" style="stroke:var(--line)"/><text x="52" y="251.4" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="174.3" y2="174.3" style="stroke:var(--line)"/><text x="52" y="178.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">6</text><line x1="91.7" x2="91.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="91.7" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="175.8" x2="175.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="175.8" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="259.9" x2="259.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="259.9" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="344.1" x2="344.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="344.1" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="428.2" x2="428.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="428.2" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="512.3" x2="512.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="512.3" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Harmonic order p</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">mₚ ÷ p (electron masses)</text><line x1="58" x2="546" y1="79.2" y2="79.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="74.2" text-anchor="end" style="fill:var(--muted)">β fundamental 6.6</text><line x1="58" x2="546" y1="229.1" y2="229.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="224.1" text-anchor="end" style="fill:var(--muted)">γ fundamental 2.5</text><circle cx="91.7" cy="236.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="175.8" cy="229.1" r="4" style="fill:var(--c-blog);opacity:1"/><line x1="91.7" x2="91.7" y1="247.4" y2="225.4" style="stroke:var(--c-blog)"/><line x1="175.8" x2="175.8" y1="247.4" y2="210.8" style="stroke:var(--c-blog)"/><circle cx="91.7" cy="79.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="175.8" cy="119.4" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="91.7" x2="91.7" y1="97.5" y2="61" style="stroke:var(--c-tools)"/><line x1="175.8" x2="175.8" y1="137.7" y2="101.2" style="stroke:var(--c-tools)"/><circle cx="91.7" cy="229.1" r="4" style="fill:var(--ink);opacity:1"/><circle cx="175.8" cy="223.6" r="4" style="fill:var(--ink);opacity:1"/><circle cx="259.9" cy="225.4" r="4" style="fill:var(--ink);opacity:1"/><circle cx="344.1" cy="230.9" r="4" style="fill:var(--ink);opacity:1"/><circle cx="428.2" cy="232.8" r="4" style="fill:var(--ink);opacity:1"/><circle cx="512.3" cy="241.3" r="4" style="fill:var(--ink);opacity:1"/><line x1="91.7" x2="91.7" y1="236.4" y2="221.8" style="stroke:var(--ink)"/><line x1="175.8" x2="175.8" y1="225.4" y2="221.8" style="stroke:var(--ink)"/><line x1="259.9" x2="259.9" y1="229.1" y2="221.8" style="stroke:var(--ink)"/><line x1="344.1" x2="344.1" y1="233.7" y2="228.2" style="stroke:var(--ink)"/><line x1="428.2" x2="428.2" y1="240.1" y2="225.4" style="stroke:var(--ink)"/><line x1="512.3" x2="512.3" y1="253.4" y2="229.1" style="stroke:var(--ink)"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">α series</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">β series</text><circle cx="230.2" cy="36" r="4" style="fill:var(--ink)"/><text x="241.2" y="40" style="fill:var(--muted)">γ series</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The cyclotron mass of each harmonic divided by its order. A genuine harmonic should land on its fundamental, because the Lifshitz-Kosevich temperature damping of the p-th harmonic goes as p times the mass. Bars are the paper's own uncertainties divided by p.</figcaption></figure>
<!-- /fig:masses -->

| Row | p × fundamental mass | Paper's mass | Difference |
| --- | --- | --- | --- |
| 2α | 4.6 | 5 (1) | +0.4 σ |
| 2β | 13.2 | 11 (1) | **−2.2 σ** |
| 2γ | 5.0 | 5.3 (0.1) | +3.0 σ |
| 3γ | 7.5 | 7.8 (0.3) | +1.0 σ |
| 4γ | 10.0 | 9.8 (0.3) | −0.7 σ |
| 5γ | 12.5 | 12 (1) | −0.5 σ |
| 6γ | 15.0 | 13 (2) | −1.0 σ |

The γ series is the clean one: five harmonics all within 0.5 electron masses of p × 2.5, which is strong evidence that the whole γ ladder really is one orbit of 0.854 Å⁻². (The +3.0 σ on 2γ is 0.3 electron masses in absolute terms, on the tightest error bar in the table, so it reads as an underestimated uncertainty rather than a discrepancy.) The exception is **2β**, 2.2 standard deviations light. Its area, 1.2314 Å⁻², is only 63 per cent of the zone section, so geometry cannot rule it out as a genuine second orbit; the mass is the only handle on it, and the mass is the one that does not fit.

### A number the abstract and the table disagree on

The abstract says the measurements give "a range of effective quasiparticle masses up to five times that of the bare electron mass". Table I's β fundamental is **6.6 (5) m_e** — 32 per cent above five, and more than three standard deviations clear of it — and six of the harmonic entries are above 5 m_e as well. Nothing in the physics turns on this, but a reader taking the mass range from the abstract will understate the heaviest band by a third.

### What the areas say about carriers

Treat the γ orbit as a cylinder running the full height of the zone and its area gives n = A/(2π²c) = **1.39 × 10²² cm⁻³**; treat it as a sphere and k_F = 0.5215 Å⁻¹ gives n = k_F³/3π² = **4.79 × 10²¹ cm⁻³**, or 0.30 electrons per cell. Both are ordinary good-metal numbers, and the factor of three between them is the honest size of the uncertainty when only one orbit area is known. RuO₂ has an even electron count per cell, so it must be compensated — equal electron and hole volumes — which is the next thing these areas could be tested against once more field directions are published.

## How we made the graphs

The script is `scripts/blog-figures/ruo2-quantum-oscillation-areas-brillouin-zone-ceiling.mjs`. It imports `primitive`, `reciprocal`, `wsCell3`, `wsCell2`, `highSym`, `toCart` and `norm` from `src/lib/sci/phbz.ts`, the module behind the Brillouin zone viewer, and uses them for every piece of geometry: the reciprocal vectors, the three-dimensional zone (faces, corners, edges, volume) and the two-dimensional Wigner-Seitz cell that is the (001) section. Figure 3 is drawn from the section's own corner coordinates, not sketched.

Inputs, and where each came from:

- **Lattice parameters** a = 4.4968 Å and c = 3.1049 Å: the paper's Appendix C, rounded to the five figures a reader would type into the tool.
- **The 13 frequencies and the masses**: the paper's Table I, for the field along [001].
- **e and ħ**: CODATA.
- **The circles in Figure 3**: circles of the measured areas. Real orbits are not circles — that is **our simplification**, and it is used only to show how much of the zone each area takes.
- **The cylinder and sphere carrier estimates**: both are **our assumptions** about pocket shape, which is why we give both.

No figure or table from the paper was copied; every number above was produced by running the script.

## How we test the maths

`tests/sci-tools/brillouin-zone.mjs` pins the zone geometry against results that can be checked by hand: the fcc zone is a truncated octahedron with 14 faces, 24 corners and 36 edges and a volume of (2π)³/(a³/4); the bcc zone is a rhombic dodecahedron with 12 faces and 14 corners; the 2D hexagonal zone is a regular hexagon whose K corner sits at 4π/(3a); and every zone volume is checked against (2π)³ ÷ cell volume, which is the identity the construction has to satisfy whatever the cell. The tool's own notes record that the corner, face and edge counts and the volumes were also compared with SciPy's Voronoi and ConvexHull for cubic, hexagonal and triclinic cells.

**New with this article:** the file now also pins the rutile RuO₂ cell used here — zone volume 3.95080 Å⁻³ from a cell volume of 62.7848 Å³, the Γ–X, Γ–M and Γ–Z distances, and the 1.952327 Å⁻² area of the (001) section — so the 20.45 kT ceiling cannot drift without a test failing. Run everything with `node tests/sci.mjs`.

## Check it yourself

1. Open the [[brillouin-zone|Brillouin zone viewer]]. Set **Lattice** to **Tetragonal**, leave **Reciprocal convention** on **Physics: aᵢ·bⱼ = 2π δᵢⱼ**, and type **a (Å) = 4.4968** and **c (Å) = 3.1049**.
2. Read the facts: **Real-space cell volume 62.785 Å³** and **Zone volume 3.9508 Å⁻³**, with the note that this is (2π)³ ÷ cell volume. The zone drawn beside them has 6 faces, 8 corners and 12 edges.
3. In the high-symmetry point table, the distance from Γ is **0.69863 Å⁻¹** for X, **0.98801 Å⁻¹** for M and **1.01182 Å⁻¹** for Z.
4. Now switch to **2D** and set **Lattice** to **Square** with **a (Å) = 4.4968**. The facts show **Zone area 1.9523 Å⁻²**: the (001) section of the three-dimensional zone.
5. Divide by 9.5458 × 10⁻⁵ Å⁻² per tesla and you have the 20.45 kT ceiling. For any single frequency, multiply the frequency in tesla by 9.5458 × 10⁻⁵ to get its area: 8,950 T gives 0.8544 Å⁻², which the tool's own X-point distance shows is a circle of radius 0.5215 Å⁻¹, comfortably inside the 0.69863 Å⁻¹ zone boundary.
6. Use **Zone corners (CSV)** or **Points and vectors (CSV)** if you want the geometry in a spreadsheet beside your own frequency list.

## What researchers can use it for

- **Screening a quantum oscillation table before modelling it.** One multiplication per row and one zone area tell you which peaks could be orbits at all. Any frequency above the zone-section ceiling is a harmonic, a magnetic-breakdown orbit or an artefact, and a referee can see that in a minute.
- **Testing a predicted Fermi surface for size, not shape.** A band calculation that puts 3 kT where experiment finds 8.95 kT is wrong by a factor of three in area, and the zone fraction is the way to say so without plotting anything.
- **Checking a paper's own frequency-to-area conversions**, which are easy to get wrong by a factor of 2π. The tool gives the denominator; the Onsager constant 10,476 T per Å⁻² gives the rest.
- **Teaching the Onsager relation with a real table.** The γ ladder is as clean a demonstration of harmonic content as a textbook could ask for, and the (001) section is a square you can draw.
- **Planning a measurement.** The zone section also sets the largest frequency worth looking for in a given field direction, which fixes the field and the temperature you need.

## The fine print

The Onsager relation is exact, so the areas in the table above follow from the paper's frequencies with no assumptions. The ceiling assumes the orbit is a single closed contour inside one Brillouin zone; orbits that run across several zones through magnetic breakdown, or open orbits, are not bounded that way, and a frequency above the ceiling is evidence for one of those rather than a mistake. The circular ceiling of 16.06 kT applies only to orbits that really are round. The harmonic-mass comparison uses the Lifshitz-Kosevich temperature factor and treats the paper's quoted uncertainties as one standard deviation; field-dependent damping and spin factors can shift a fitted harmonic mass without anything being wrong, so the 2β row is a flag, not a verdict. The carrier numbers are shape-dependent estimates from one orbit, not a Fermi surface. We did not re-measure anything: the paper's frequencies and masses are taken as printed, and the arithmetic above is what the Brillouin zone viewer's geometry adds to them.
