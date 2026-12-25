---
title: "Valence electron counts find a high-entropy alloy table's missing titanium"
summary: "A 2024 conference paper designs nine AlxCrMn5MoTi high-entropy alloys and prints their design parameters. Using the electron configurations behind fibub's periodic table, we reproduce its VEC, mixing entropy and Omega columns exactly, show that its first composition is one atomic per cent short, and find that its density column uses the wrong mixing rule."
tools: [periodic-table, molar-mass-calculator, unit-converter, phase-fraction]
updated: 2026-12-07
sources:
  - "Ben, F., Phahlane, T. A., Ukpong, A. M. and Olubambi, P. A. (2024), Thermodynamic stability analysis of AlxCrMn5MoTi high-entropy alloys for high-temperature applications: A CALPHAD-assisted approach, MATEC Web of Conferences 406: 06003, doi:10.1051/matecconf/202440606003. Licence CC BY 4.0 (\"open access article distributed under the terms of the Creative Commons Attribution License 4.0\", with the licence link), read on the publisher's own PDF, 2026-12-07. Values used here: Table 1 atomic radii Al 143, Cr 128, Mn 126, Mo 140, Ti 146 pm; Table 2 melting point, mixing entropy, mixing enthalpy, VEC, Omega and delta for aluminium contents of 6 to 14 at. % (caption printed as \"6 <= x >= 14\"); Table 3 nominal compositions with density and Young's modulus."
  - "Electron configurations, noble-gas cores, Pauling electronegativities and standard atomic weights: fibub's periodic table (src/lib/sci/ptable.ts), which follows IUPAC/CIAAW weights and the NIST Atomic Spectra Database ground states."
  - "Elemental densities and Young's moduli used for comparison are standard handbook values, not taken from the paper: Al 2.70, Cr 7.19, Mn 7.21, Mo 10.22, Ti 4.506 (and the older 4.54) g/cm3; Al 70, Cr 279, Mn 198, Mo 329, Ti 116 GPa."
  - "The solid-solution criteria (delta below about 6.6 %, Omega above 1.1, VEC below about 6.87 for a body-centred cubic solid solution) are the standard published rules of high-entropy alloy design; general facts."
paper:
  title: "Thermodynamic stability analysis of AlxCrMn5MoTi high-entropy alloys for high-temperature applications: A CALPHAD-assisted approach"
  authors: "Ben F, Phahlane TA, Ukpong AM, Olubambi PA"
  journal: "MATEC Web of Conferences"
  year: 2024
  doi: "10.1051/matecconf/202440606003"
  url: "https://www.matec-conferences.org/articles/matecconf/abs/2024/18/matecconf_rapdasa2024_06003/matecconf_rapdasa2024_06003.html"
  licence: "CC BY 4.0"
  reviewed: true
---

A **high-entropy alloy** is a metal mixed from five or more elements in near-equal amounts, and before anyone melts one, it is screened on paper with half a dozen numbers: the mixing entropy, the mixing enthalpy, the spread in atomic size, and the **valence electron concentration**, which decides whether the solid solution comes out face-centred or body-centred cubic. All but one of those numbers can be worked out from the periodic table alone. A 2024 paper in *MATEC Web of Conferences* screens nine aluminium-titanium-rich alloys this way and prints the whole table, which makes it checkable line by line. We used the electron configurations behind fibub's [[periodic-table]] to do that. For the atomic weights and the composition bookkeeping, see the [[molar-mass-calculator]]; for the unit conversions on its stiffness column, the [[unit-converter]].

## The paper in brief

The alloys are Al*x*Cr₂₀Mn₅Mo₂₀Ti(balance), in atomic per cent, with the aluminium stepped from **6 to 14 at. %** and titanium making up the rest. The authors use CALPHAD together with the standard empirical design rules and report, for each composition, a melting point, a mixing entropy ΔS<sub>mix</sub>, a mixing enthalpy ΔH<sub>mix</sub>, the valence electron concentration **VEC**, the parameter **Ω = T<sub>m</sub>ΔS<sub>mix</sub>/|ΔH<sub>mix</sub>|** and the atomic size difference **δ**. A second table gives each alloy's nominal composition with its density and Young's modulus.

Their conclusion is that all nine compositions should form a single body-centred cubic solid solution, with the stability measure Ω falling from 1.97 to 1.32 as aluminium rises, because aluminium makes the mixing enthalpy more negative. (The table's caption prints the aluminium range as "6 ≤ x ≥ 14", which cannot be what was meant; the rows make it clear.)

## Checked with the tools

### The valence electron count comes straight off the table

The valence electron concentration of an alloy is the mole-fraction average of each element's own count, and an element's count is simply **the number of electrons outside its noble-gas core** — the superscripts in the noble-gas notation the periodic table prints. Ask the tool for the five elements and it gives:

| Element | Noble-gas configuration | Valence electrons |
|---|---|---|
| Al | [Ne] 3s² 3p¹ | 3 |
| Ti | [Ar] 3d² 4s² | 4 |
| Cr | [Ar] 3d⁵ 4s¹ | 6 |
| Mn | [Ar] 3d⁵ 4s² | 7 |
| Mo | [Kr] 4d⁵ 5s¹ | 6 |

Two of these, chromium and molybdenum, are **exceptions to the Aufbau rule**: their real ground states are d⁵s¹, not d⁴s². The tool flags both (it stores the measured NIST ground states rather than filling blindly). For VEC it makes no difference at all, because only the *total* outside the core matters, and that total is fixed by the atomic number. This is worth knowing, because it means a VEC calculation cannot be got wrong by picking the wrong configuration — only by getting the composition wrong.

With Cr 20, Mn 5 and Mo 20 fixed and titanium taking up the balance, the average collapses to a straight line:

> **VEC = (3x + 6·20 + 7·5 + 6·20 + 4·(55 − x)) / 100 = (495 − x) / 100**

So VEC must fall by exactly 0.01 for every extra atomic per cent of aluminium. The paper's nine printed values are 4.89, 4.88, 4.87 … 4.81. They match the formula **exactly**, to every digit printed, at every row.

<!-- fig:vec -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Every printed valence electron concentration lies exactly on the straight line (495 minus the aluminium at. per cent) over 100, which the periodic table’s electron counts give for a titanium balance of 55 minus x. The first row of Table 3, read as printed with 48 at. per cent titanium, sits off the line at 4.899." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The paper’s VEC column against the periodic table’s electron counts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The paper’s VEC column against the periodic table’s electron counts</text><line x1="58" x2="546" y1="261.9" y2="261.9" style="stroke:var(--line)"/><text x="52" y="265.9" text-anchor="end" style="fill:var(--muted)">4.80</text><line x1="58" x2="546" y1="211.5" y2="211.5" style="stroke:var(--line)"/><text x="52" y="215.5" text-anchor="end" style="fill:var(--muted)">4.83</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">4.85</text><line x1="58" x2="546" y1="110.5" y2="110.5" style="stroke:var(--line)"/><text x="52" y="114.5" text-anchor="end" style="fill:var(--muted)">4.88</text><line x1="58" x2="546" y1="60.1" y2="60.1" style="stroke:var(--line)"/><text x="52" y="64.1" text-anchor="end" style="fill:var(--muted)">4.90</text><line x1="85.1" x2="85.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="85.1" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="193.6" x2="193.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="193.6" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="247.8" x2="247.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="247.8" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="356.2" x2="356.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="356.2" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="410.4" x2="410.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="410.4" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">13</text><line x1="518.9" x2="518.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="518.9" y="289" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Aluminium content (at. %)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Valence electron concentration</text><path d="M58 70.2L63.4 72.2L68.8 74.2L74.3 76.2L79.7 78.3L85.1 80.3L90.5 82.3L96 84.3L101.4 86.3L106.8 88.3L112.2 90.4L117.6 92.4L123.1 94.4L128.5 96.4L133.9 98.4L139.3 100.5L144.8 102.5L150.2 104.5L155.6 106.5L161 108.5L166.4 110.5L171.9 112.6L177.3 114.6L182.7 116.6L188.1 118.6L193.6 120.6L199 122.7L204.4 124.7L209.8 126.7L215.2 128.7L220.7 130.7L226.1 132.7L231.5 134.8L236.9 136.8L242.4 138.8L247.8 140.8L253.2 142.8L258.6 144.9L264 146.9L269.5 148.9L274.9 150.9L280.3 152.9L285.7 154.9L291.2 157L296.6 159L302 161L307.4 163L312.8 165L318.3 167.1L323.7 169.1L329.1 171.1L334.5 173.1L340 175.1L345.4 177.1L350.8 179.2L356.2 181.2L361.6 183.2L367.1 185.2L372.5 187.2L377.9 189.3L383.3 191.3L388.8 193.3L394.2 195.3L399.6 197.3L405 199.3L410.4 201.4L415.9 203.4L421.3 205.4L426.7 207.4L432.1 209.4L437.6 211.5L443 213.5L448.4 215.5L453.8 217.5L459.2 219.5L464.7 221.5L470.1 223.6L475.5 225.6L480.9 227.6L486.4 229.6L491.8 231.6L497.2 233.7L502.6 235.7L508 237.7L513.5 239.7L518.9 241.7L524.3 243.7L529.7 245.8L535.2 247.8L540.6 249.8L546 251.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="85.1" cy="80.3" r="4" style="fill:var(--ink);opacity:1"/><circle cx="139.3" cy="100.5" r="4" style="fill:var(--ink);opacity:1"/><circle cx="193.6" cy="120.6" r="4" style="fill:var(--ink);opacity:1"/><circle cx="247.8" cy="140.8" r="4" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="161" r="4" style="fill:var(--ink);opacity:1"/><circle cx="356.2" cy="181.2" r="4" style="fill:var(--ink);opacity:1"/><circle cx="410.4" cy="201.4" r="4" style="fill:var(--ink);opacity:1"/><circle cx="464.7" cy="221.5" r="4" style="fill:var(--ink);opacity:1"/><circle cx="518.9" cy="241.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="85.1" cy="62.1" r="5" style="fill:var(--muted);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Al + 20Cr + 5Mn + 20Mo + (55−x)Ti</text><circle cx="326.6" cy="36" r="4" style="fill:var(--ink)"/><text x="337.6" y="40" style="fill:var(--muted)">printed (Table 2)</text><circle cx="475" cy="36" r="4" style="fill:var(--muted)"/><text x="486" y="40" style="fill:var(--muted)">Table 3’s Al6 row as printed (99 at. %)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The nine printed VEC values against the line the periodic table’s electron counts give (Al 3, Cr 6, Mn 7, Mo 6, Ti 4) for a titanium balance of 55 − x at. %. All nine sit on it exactly. Read Table 3’s first row as printed, with 48 at. % titanium, and it moves to 4.899, which would print as 4.90.</figcaption></figure>
<!-- /fig:vec -->

### Which is how we know Table 3's first row is one per cent short

That line only works if titanium is **55 − x** at. %. For the first alloy, x = 6, titanium must be **49 at. %**. The paper's second table prints that composition as **Al₆Cr₂₀Mn₅Mo₂₀Ti₄₈**, which adds up to **99 at. %**, not 100. Every other row in that table adds to exactly 100.

Taken as printed and renormalised over 99 %, that composition gives VEC = **4.8990**, which would print as 4.90, not the 4.89 in the table. And the same row's Young's modulus gives the same verdict: a mole-fraction average of the elemental moduli reproduces the printed **192.54 GPa** to three decimals with titanium at 49 at. %, and gives **193.31 GPa** with titanium at 48. So two independent columns, one electronic and one mechanical, both say the missing atomic per cent is titanium. It is a typesetting slip, not a different alloy, and anyone weighing out that charge should use Ti 49.

### Three more columns that check out

The mixing entropy is the ideal configurational one, ΔS<sub>mix</sub> = −R Σ c<sub>i</sub> ln c<sub>i</sub>. Computed for the nine compositions with titanium at 55 − x, it reproduces every printed value to within **0.0011 J K⁻¹ mol⁻¹**, which is rounding. Ω, recomputed as T<sub>m</sub>ΔS<sub>mix</sub>/|ΔH<sub>mix</sub>| from the table's own three columns, reproduces all nine printed values to within **0.0009**. And the melting point column is a perfectly straight line in aluminium content: fitting it gives a slope of −10.1247 K per at. % with a worst residual of **0.015 K**, so it is the plain rule-of-mixtures melting point, as the design rules intend.

### The size-difference column cannot be reproduced from the paper's own radii

δ is the root-mean-square spread of the atomic radii about their average, as a percentage. The paper prints the radii it used in its Table 1: Al 143, Cr 128, Mn 126, Mo 140, Ti 146 pm. Put those into the standard formula and the nine compositions give **5.38 down to 5.28 %**. The paper prints **6.058 down to 5.888 %** — about **12 % higher**, in a consistent ratio that drifts only slowly (1.126 at x = 6, 1.114 at x = 14), so this is systematic rather than a slip in one row.

A different radius set is the likely cause. Goldschmidt metallic radii (Al 143, Cr 125, Mn 137, Mo 136, Ti 147 pm) give **6.12 to 5.99 %**, which is much closer, and manganese is the element where the two sets differ most: 126 pm against 137. Whichever set is right, the paper's conclusion survives: the solid-solution criterion is δ below about 6.6 %, and both readings pass comfortably at every composition. What does not survive is the ability to repeat the calculation from the paper as printed.

### The density column averages densities, which is not a density

Density is mass per volume, so a rule of mixtures for it has to conserve volume: ρ = Σ c<sub>i</sub>M<sub>i</sub> / Σ (c<sub>i</sub>M<sub>i</sub>/ρ<sub>i</sub>). Taking the mole-fraction average of the five elemental densities instead is a different and incorrect quantity, and the two differ whenever the light elements are also the bulky ones — which is exactly the case here, with aluminium and titanium.

The printed column is the straight average. Using standard handbook densities with titanium at the older 4.54 g/cm³, that average reproduces eight of the nine printed values to the 0.01 g/cm³ they are printed to, the ninth being one unit out. The volume-conserving rule gives **6.037 g/cm³** at x = 6 against the printed **6.23** — **3.2 % lower**, and about the same at every row.

<!-- fig:rho -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The printed density column follows a plain mole-fraction average of the five elemental densities. The rule of mixtures that conserves volume, total mass over total volume, runs about 3 per cent lower at every composition." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Density: a straight average of densities, not mass over volume</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Density: a straight average of densities, not mass over volume</text><line x1="58" x2="546" y1="243" y2="243" style="stroke:var(--line)"/><text x="52" y="247" text-anchor="end" style="fill:var(--muted)">5.90</text><line x1="58" x2="546" y1="194.8" y2="194.8" style="stroke:var(--line)"/><text x="52" y="198.8" text-anchor="end" style="fill:var(--muted)">6.00</text><line x1="58" x2="546" y1="146.5" y2="146.5" style="stroke:var(--line)"/><text x="52" y="150.5" text-anchor="end" style="fill:var(--muted)">6.10</text><line x1="58" x2="546" y1="98.3" y2="98.3" style="stroke:var(--line)"/><text x="52" y="102.3" text-anchor="end" style="fill:var(--muted)">6.20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6.30</text><line x1="85.1" x2="85.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="85.1" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="193.6" x2="193.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="193.6" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="247.8" x2="247.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="247.8" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="356.2" x2="356.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="356.2" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="410.4" x2="410.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="410.4" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">13</text><line x1="518.9" x2="518.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="518.9" y="289" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Aluminium content (at. %)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Density (g/cm³)</text><circle cx="85.1" cy="83.8" r="4" style="fill:var(--ink);opacity:1"/><circle cx="139.3" cy="93.4" r="4" style="fill:var(--ink);opacity:1"/><circle cx="193.6" cy="103.1" r="4" style="fill:var(--ink);opacity:1"/><circle cx="247.8" cy="112.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="122.4" r="4" style="fill:var(--ink);opacity:1"/><circle cx="356.2" cy="127.2" r="4" style="fill:var(--ink);opacity:1"/><circle cx="410.4" cy="136.9" r="4" style="fill:var(--ink);opacity:1"/><circle cx="464.7" cy="146.5" r="4" style="fill:var(--ink);opacity:1"/><circle cx="518.9" cy="156.2" r="4" style="fill:var(--ink);opacity:1"/><path d="M85.1 84.2L139.3 93.1L193.6 102L247.8 110.9L302 119.7L356.2 128.6L410.4 137.5L464.7 146.4L518.9 155.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M85.1 177L139.3 185.7L193.6 194.3L247.8 203L302 211.8L356.2 220.5L410.4 229.2L464.7 238L518.9 246.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><circle cx="63" cy="36" r="4" style="fill:var(--ink)"/><text x="74" y="40" style="fill:var(--muted)">printed (Table 3)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">average of the densities</text><line x1="405.2" x2="417.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="421.2" y="40" style="fill:var(--muted)">mass over volume</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The printed density column (dots) against two mixing rules. A mole-fraction average of the elemental densities (upper line) tracks it; the rule that conserves volume, total mass over total volume (lower line), is about 3 % lower throughout.</figcaption></figure>
<!-- /fig:rho -->

For a paper screening a light high-temperature alloy, that is the wrong direction: it makes the alloy look 3 % heavier than the same model predicts, and the specific stiffness it implies rises from the printed **30.91** to **31.89 GPa cm³/g**. Neither number is a measurement, but if density is the reason to prefer one composition over another, the rule matters more than the third decimal.

| Check | Paper | Our tool result |
|---|---|---|
| Valence electrons: Al, Ti, Cr, Mn, Mo | not stated | 3, 4, 6, 7, 6 from the noble-gas configurations |
| VEC, all nine rows | 4.89 to 4.81 | identical, and equal to (495 − x)/100 |
| Ti in the x = 6 alloy | 48 at. % (sum 99) | 49 at. %, forced by both VEC and Young's modulus |
| ΔS<sub>mix</sub>, all nine rows | 10.907 to 11.925 | −R Σ c ln c, worst difference 0.0011 J K⁻¹ mol⁻¹ |
| Ω, all nine rows | 1.968 to 1.322 | T<sub>m</sub>ΔS over the enthalpy magnitude, worst difference 0.0009 |
| T<sub>m</sub> against Al content | 2091.15 to 2010.15 K | a straight line, worst residual 0.015 K |
| δ from the paper's own radii | 6.058 to 5.888 % | 5.38 to 5.28 % (Goldschmidt radii: 6.12 to 5.99 %) |
| Density at x = 6 | 6.23 g/cm³ | 6.037 by mass over volume; 6.229 as an average of densities |
| Electronegativity spread ΔX | not reported | 0.2382 down to 0.2354 |

## How we made the graphs

Both figures and every number come from `scripts/blog-figures/al-cr-mn-mo-ti-high-entropy-alloy-vec-recovers-titanium-content.mjs` in fibub's public code. It imports `findElement`, `coreOf`, `nobleGas`, `configText` and the Pauling and atomic-weight tables from `src/lib/sci/ptable.ts`, the module the [[periodic-table]] page runs, so the electron counts, the configurations and the weights are the tool's own output. The mixing entropy, Ω, δ and the two density rules are written out in the script from their standard definitions; the melting-point and density straight-line fits are ordinary least squares.

The printed tables, the radii in Table 1 and the compositions in Table 3 are the paper's. The elemental densities and Young's moduli used to test those two columns are **standard handbook values and our choice**, since the paper does not list them; the test is that one consistent set reproduces a whole column, and for the moduli it does so exactly. Because both columns are linear in x, that pins the slope and the intercept rather than five independent values — which is still enough to settle the titanium question, because the two candidate compositions differ in the intercept.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/periodic-table.mjs`, which pins the table against the `mendeleev` and `pymatgen` Python packages for all 118 elements: configurations, noble-gas cores, unpaired electrons, group and period, block, electronegativity, first ionisation energy and the common oxidation states.

New with this article, four checks on the quantity this paper turns on:

- The electrons outside the noble-gas core must be **3 for aluminium, 4 for titanium, 6 for chromium, 7 for manganese and 6 for molybdenum**, and chromium and molybdenum must still be flagged as Aufbau exceptions.
- The noble-gas notation for chromium must read **[Ar] 3d5 4s1** and for molybdenum **[Kr] 4d5 5s1**.
- For Al 6, Cr 20, Mn 5, Mo 20, Ti 49 at. %, the mole-fraction average of those counts must be **4.8900**; with titanium at 48 at. % and the fractions renormalised, **4.8990**.
- The same two compositions must give Young's moduli of **192.540** and **193.313 GPa** on a mole-fraction average of the handbook values.

## Check it yourself

On the [[periodic-table]]:

1. Type **Cr** into the search box. The card shows the full configuration **1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹**, the noble-gas form **[Ar] 3d⁵ 4s¹**, and a note that chromium is one of the elements whose measured ground state differs from the Aufbau rule. Add the superscripts outside [Ar]: 5 + 1 = **6**.
2. Do the same for **Mo** ([Kr] 4d⁵ 5s¹ → 6), **Mn** ([Ar] 3d⁵ 4s² → 7), **Ti** ([Ar] 3d² 4s² → 4) and **Al** ([Ne] 3s² 3p¹ → 3).
3. Now the alloy: (3×6 + 6×20 + 7×5 + 6×20 + 4×49)/100 = **4.89**, the paper's first row. Replace 49 with 48 and divide by 99 instead of 100 and you get **4.899**.
4. Set *Colour by* to **Electronegativity (Pauling)** and the table shades by it; the five elements read Al 1.61, Ti 1.54, Cr 1.66, Mn 1.55 and Mo 2.16, so molybdenum is the outlier that sets this alloy's electronegativity spread.
5. Switch *Colour by* to **Atomic weight** and press the trend chart to see why the density rule matters: molybdenum is nearly four times heavier than aluminium, and a mole-fraction average does not know that.

## What researchers can use it for

- **Check any VEC in one line.** Because the valence count is the atomic number minus the previous noble gas, VEC is immune to configuration arguments, and a published VEC column that is linear in one composition variable is fully determined. That makes it the cheapest possible proof-reader for an alloy table.
- **Use the design columns to repair a composition.** A nominal composition that does not add to 100 % is ambiguous — is an element missing, or is one of the printed numbers wrong? Any derived column that is linear in composition answers it, and two columns agreeing make the answer safe.
- **Say which radius set you used.** δ moves by 12 % between two perfectly respectable radius sets, which is bigger than the differences between most of the compositions anyone screens. The threshold is far enough away here that nothing changes, but another alloy will sit on the line.
- **Keep the density rule straight.** Average the volumes, not the densities; the error runs the same way as the spread in atomic volume, and 3 % is enough to reorder a specific-strength ranking.
- **Audit Ω from the printed table.** Ω needs only three other printed columns, so it never needs to be taken on trust.

## The fine print

- Everything here is a check of the paper's **printed numbers**. We have not run CALPHAD, and we make no claim about whether these alloys really form single-phase solid solutions.
- The mixing enthalpies are the one column we cannot test: they need the full set of binary mixing enthalpies, and the paper's Table 1 gives only some of them.
- The elemental densities and Young's moduli are handbook values of ours. They reproduce the printed columns, which is evidence about the rule used, not proof of which numbers the authors typed.
- δ is reported to three decimals in the paper. Our Goldschmidt-radii figures are close but not equal, so we have identified the *kind* of discrepancy, not the exact source.
- The melting point rule of mixtures is itself only an approximation; a real multicomponent liquidus is not linear. That is a limitation of the design rules, not of this paper.
