---
title: "AHP groundwater weights: column averages, not the eigenvector"
summary: "A 2026 groundwater-mapping study weights six map layers with AHP. Recomputing its 6 x 6 comparison matrix exactly identifies which textbook shortcut produced the printed weights, shows the printed consistency index is not the eigenvalue one, and shows the consistency test could never have failed."
tools: [matrix-calculator, eigen-visualiser, numerical-methods]
updated: 2026-12-07
sources:
  - "Dapar, R. D. L. and Espina, R. U. (2026), GIS-AHP-Based Mapping of Groundwater Potential Zones and Evaluation of Water Infrastructure Locations: A Case Study in Tagum City, Philippines, Engineering, Technology & Applied Science Research 16(1): 32570-32576, doi:10.48084/etasr.15265. Licence: the article page states 'Licensed under a CC-BY 4.0 license | Copyright (c) by the authors', checked on etasr.com, 2026-12-07. Values used here: the six thematic layers and their 6 x 6 pairwise comparison matrix (Table III), the six criterion weights (Table IV), and the stated CI 0.0477, RI 1.24 and CR 0.038."
  - "Saaty, T. L. (1980), The Analytic Hierarchy Process, McGraw-Hill: the 1 to 9 comparison scale, the principal-eigenvector weights, the approximate column-average and consistency-vector methods, CI = (lambda_max - n)/(n - 1), the random index RI (1.24 for n = 6) and the CR < 0.10 rule. Standard method, not taken from the paper."
paper:
  title: "GIS-AHP-Based Mapping of Groundwater Potential Zones and Evaluation of Water Infrastructure Locations: A Case Study in Tagum City, Philippines"
  authors: "Dapar RDL, Espina RU"
  journal: "Engineering, Technology & Applied Science Research"
  year: 2026
  doi: "10.48084/etasr.15265"
  url: "https://doi.org/10.48084/etasr.15265"
  licence: "CC BY 4.0"
  reviewed: true
---

Thousands of papers a year weight map layers, suppliers, sites or risks with the Analytic Hierarchy Process (AHP). Nearly all of them print the same three things: a square table of pairwise judgements, a list of weights, and a consistency ratio. Almost none say which of the several standard ways of turning the table into the weights they used — and the methods do not agree. A 2026 groundwater study of Tagum City in the Philippines prints all three for six map layers, which is enough to settle the question from the outside. Feeding its table into the [[matrix-calculator]] as exact fractions identifies the method to four decimal places on all six weights, shows that the printed consistency index is not the eigenvalue one, and shows that the consistency test the paper passes could not have failed whatever the authors had judged. For the geometry behind the same calculation see [[eigen-visualiser]], and for the iteration that finds the weights in practice, [[numerical-methods]].

## The paper in brief

The study maps groundwater potential across Tagum City by stacking six thematic layers — slope, rainfall, drainage density, soil, lithology, and land use and land cover — in a GIS and adding them up with weights. The weights come from AHP: the authors compare every pair of layers on Saaty's 1 to 9 scale (1 = equally important, 9 = one overwhelmingly more important), which for six criteria means 15 independent judgements, and the table is filled in reciprocally, so if slope beats soil by 3 then soil loses to slope by 1/3.

The paper then prints the resulting weights — rainfall 0.2723, drainage density 0.2417, slope 0.2259, soil 0.1012, lithology 0.0984, land use 0.0605 — and the usual quality check: a consistency index CI of 0.0477, divided by the published random index RI of 1.24 for six criteria, giving a consistency ratio CR of 0.038, comfortably inside the conventional 0.10 limit. The weighted overlay then feeds the groundwater potential map and the assessment of water-infrastructure sites.

The quantities that matter downstream are the six weights. Everything in this article is about where exactly they came from, because the published table over-determines them.

## Checked with the tools

The [[matrix-calculator]] works in exact fractions: it row-reduces, inverts and takes determinants over the rationals, and it prints the **characteristic polynomial exactly** before solving it numerically for the eigenvalues. That combination is what makes this audit possible — an exact polynomial detects things a floating-point eigenvalue hides.

First, the reciprocals have to be restored. The paper prints them rounded to two decimals (0.33, 0.20, 0.50), and a matrix of two-decimal reciprocals is a different matrix. Typed with exact fractions (1/3, 1/5, 1/2), the tool gives

- **principal eigenvalue λmax = 6.235493**, so CI = (6.235493 − 6)/5 = **0.047099** and CR = **0.0380**;
- principal eigenvector, normalised to add to 1: **0.226557, 0.277412, 0.241887, 0.099498, 0.095592, 0.059054**.

Neither number is quite what the paper prints. Both discrepancies are explainable, and the explanations are the interesting part.

### Which weighting method produced the printed weights

Saaty gives a textbook shortcut as well as the eigenvector: divide every entry by its column total, then average each row. A third method in common use is the row geometric mean. Figure 1 plots how far each of the three sits from the paper's printed weights.

<!-- fig:weights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="For each of the six criteria, the gap between the paper’s printed weight and the weight each standard AHP method gives. The column-average points sit on zero; the eigenvector and geometric-mean points are up to 0.005 and 0.006 away." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Distance from the paper’s printed weights</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Distance from the paper’s printed weights</text><line x1="58" x2="546" y1="206" y2="206" style="stroke:var(--line)"/><text x="52" y="210" text-anchor="end" style="fill:var(--muted)">-0.00500</text><line x1="58" x2="546" y1="146" y2="146" style="stroke:var(--line)"/><text x="52" y="150" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="86" y2="86" style="stroke:var(--line)"/><text x="52" y="90" text-anchor="end" style="fill:var(--muted)">0.00500</text><line x1="91.7" x2="91.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="91.7" y="259" text-anchor="middle" style="fill:var(--muted)">Slope</text><line x1="175.8" x2="175.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="175.8" y="259" text-anchor="middle" style="fill:var(--muted)">Rain</text><line x1="259.9" x2="259.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="259.9" y="259" text-anchor="middle" style="fill:var(--muted)">Drain</text><line x1="344.1" x2="344.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="344.1" y="259" text-anchor="middle" style="fill:var(--muted)">Soil</text><line x1="428.2" x2="428.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="428.2" y="259" text-anchor="middle" style="fill:var(--muted)">Lith</text><line x1="512.3" x2="512.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="512.3" y="259" text-anchor="middle" style="fill:var(--muted)">LU/LC</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Criterion</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Method weight − printed weight</text><line x1="58" x2="546" y1="146" y2="146" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="91.7" cy="146.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="175.8" cy="145.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="259.9" cy="145.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="344.1" cy="146.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="428.2" cy="146.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="512.3" cy="145.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="91.7" cy="138.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="175.8" cy="84.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="259.9" cy="143.8" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="344.1" cy="166.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="428.2" cy="179.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="512.3" cy="163.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="91.7" cy="89.5" r="5" style="fill:var(--ink);opacity:1"/><circle cx="175.8" cy="132.6" r="5" style="fill:var(--ink);opacity:1"/><circle cx="259.9" cy="85.7" r="5" style="fill:var(--ink);opacity:1"/><circle cx="344.1" cy="218.5" r="5" style="fill:var(--ink);opacity:1"/><circle cx="428.2" cy="197.1" r="5" style="fill:var(--ink);opacity:1"/><circle cx="512.3" cy="152.6" r="5" style="fill:var(--ink);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Column average</text><circle cx="189.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="200.8" y="40" style="fill:var(--muted)">Eigenvector</text><circle cx="295" cy="36" r="4" style="fill:var(--ink)"/><text x="306" y="40" style="fill:var(--muted)">Geometric mean</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. For each criterion, the gap between the paper’s printed weight and the weight each standard AHP method gives. The column-average points lie on zero (worst gap 0.00004, which is rounding); the exact eigenvector is up to 0.0051 away and the row geometric mean up to 0.0060.</figcaption></figure>
<!-- /fig:weights -->

| Criterion | Paper | Column average | Eigenvector | Geometric mean |
| --- | --- | --- | --- | --- |
| Slope | 0.2259 | 0.225859 | 0.226557 | 0.230605 |
| Rainfall | 0.2723 | 0.272334 | 0.277412 | 0.273413 |
| Drainage density | 0.2417 | 0.241732 | 0.241887 | 0.246727 |
| Soil | 0.1012 | 0.101169 | 0.099498 | 0.095162 |
| Lithology | 0.0984 | 0.098373 | 0.095592 | 0.094144 |
| Land use / land cover | 0.0605 | 0.060533 | 0.059054 | 0.059948 |

The column-average method reproduces **every one of the six printed weights to all four printed decimals**; its largest disagreement is 4.1 × 10⁻⁵, which is rounding. The exact eigenvector is up to 0.0051 away (2.9 % of the rainfall weight) and the geometric mean up to 0.0060 away (6.0 % of the soil weight). So the paper's weights are the column-average approximation, and the match is tight enough to be certain.

That match is also a transcription check. A single mis-read cell in a 6 × 6 matrix would break the agreement on at least one weight, so six-for-six at four decimals says the table used here is the table the paper printed.

### Where the printed consistency index comes from

The printed CI of 0.0477 is not CI from the eigenvalue, which is 0.0471. It is the other textbook route: multiply the matrix by the weight vector, divide each entry of the result by its own weight, and average. Doing that with the paper's own four-decimal weights gives a consistency vector of 6.2939, 6.4091, 6.2896, 6.2186, 6.0942, 6.1261, averaging **6.238589**, so CI = 0.047718 — **0.0477**, and CR = 0.0385, which rounds to the printed 0.038.

So both printed quality numbers are internally consistent once you know which shortcut was used, and the real eigenvalue version (CI 0.0471, CR 0.0380) leads to the same verdict. This is an audit that passes. The useful part is that an outside reader can now say which arithmetic was done, and that the gap between methods here is about 1.3 % on CI and under 3 % on any weight.

### An exact test for whether the printed table is reciprocal

Run the same matrix with the two-decimal reciprocals exactly as printed and λmax becomes 6.226938, CI 0.045388, CR 0.0366 — about 3.6 % below the exact-fraction value. Rounding reciprocals in a table is harmless for reading and not harmless for recomputation.

The exact characteristic polynomial says precisely how much rounding is in the table. For the exact-fraction matrix the tool prints

**λ⁶ − 6λ⁵ − (136/15)λ³ − (1/4)λ² − (173/90)λ − 1/45**

and the λ⁴ term is **missing**. That is not luck. The coefficient of λ^(n−2) in det(λI − A) is the sum of the 2 × 2 principal minors, which for a matrix with 1s on the diagonal is the sum over all pairs of (1 − aᵢⱼaⱼᵢ) — exactly zero when every pair is reciprocal. With the printed decimals the same term appears as **+1/20**, and 1/20 is 5 × 0.01: one hundredth for each of the five cells where 1/3 was printed as 0.33, since 1 − 3 × 0.33 = 0.01, while 0.20 against 5 and 0.50 against 2 are exact. The polynomial both detects the rounding and counts the cells it is in.

This is a cheap, general check for anyone reading an AHP table: if the λ^(n−2) coefficient is not zero, the table is not reciprocal, and its size tells you how badly.

### The consistency test could not have failed

The three top layers are judged **equally important to each other** (slope, rainfall and drainage density all compare 1 to 1), yet they are compared to soil as 3, 5 and 3, and to land use as 3, 5 and 3. If the three really are equal, those triples have to be equal too, so the 5s are where the inconsistency lives. The weights agree: the worst-fitting judgements are soil against lithology, judged 2 where the weights imply 1.04 (a factor of 1.92), and rainfall against soil, judged 5 where the weights imply 2.79 (a factor of 1.79).

Figure 2 sweeps those rainfall judgements across Saaty's whole scale and recomputes CR each time.

<!-- fig:crscan -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The consistency ratio of the published matrix as the rainfall judgements are moved across Saaty’s whole 1 to 9 scale. Every value stays below 0.0705, well under the 0.10 limit, so the consistency test could not have failed." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The consistency ratio never reaches its own limit</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The consistency ratio never reaches its own limit</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206.1" y2="206.1" style="stroke:var(--line)"/><text x="52" y="210.1" text-anchor="end" style="fill:var(--muted)">0.025</text><line x1="58" x2="546" y1="160.2" y2="160.2" style="stroke:var(--line)"/><text x="52" y="164.2" text-anchor="end" style="fill:var(--muted)">0.05</text><line x1="58" x2="546" y1="114.3" y2="114.3" style="stroke:var(--line)"/><text x="52" y="118.3" text-anchor="end" style="fill:var(--muted)">0.075</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--line)"/><text x="52" y="72.4" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="119" x2="119" y1="252" y2="256" style="stroke:var(--muted)"/><text x="119" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="241" x2="241" y1="252" y2="256" style="stroke:var(--muted)"/><text x="241" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="485" x2="485" y1="252" y2="256" style="stroke:var(--muted)"/><text x="485" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rainfall judgement on Saaty’s 1–9 scale</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Consistency ratio, CR</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="63.400000000000006" text-anchor="end" style="fill:var(--muted)">CR = 0.10, the usual limit</text><line x1="302" x2="302" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="298" y="62" text-anchor="end" style="fill:var(--muted)">as published</text><path d="M58 156.9L119 200.7L180 203.2L241 194.7L302 182.3L363 168L424 153.1L485 137.9L546 122.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 186.1L119 206.4L180 203L241 193.7L302 182.3L363 170L424 157.4L485 144.7L546 132.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Both rainfall 5s changed</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">Only rainfall vs soil</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The consistency ratio of the published matrix as the two rainfall judgements are moved across Saaty’s whole 1 to 9 scale. The highest value reached is 0.0704, so no choice of that judgement could have failed the CR &lt; 0.10 test.</figcaption></figure>
<!-- /fig:crscan -->

CR is lowest (0.0266) at 3, the value transitivity asks for, and the published 5 costs 0.0380. But the highest value anywhere on the scale is **0.0704, at 9** — still under the 0.10 limit. For a matrix built mostly of 1s and 3s, the consistency ratio has no teeth: passing it is not evidence that the 5s were right. That is worth knowing in any field where CR < 0.10 is quoted as validation.

### How the weights are found in practice

A 6 × 6 characteristic polynomial has no formula for its roots, so tools find the principal eigenvector by repeated multiplication — the power method, which is what [[eigen-visualiser]] animates. The eigenvalue moduli of this matrix are 6.2355, 1.0988, 1.0988, 0.5051, 0.5051 and 0.0116, so each pass shrinks the error by about 1.0988/6.2355 = 0.176.

<!-- fig:power -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The largest error in the six weights after each multiplication by the comparison matrix, on a logarithmic scale. It falls by the ratio of the second to the first eigenvalue, 0.176, every pass, so six passes already settle all four printed decimals." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Power method: error falls by a factor of 5.7 each pass</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Power method: error falls by a factor of 5.7 each pass</text><line x1="58" x2="546" y1="231.8" y2="231.8" style="stroke:var(--line)"/><text x="52" y="235.8" text-anchor="end" style="fill:var(--muted)">1e-10</text><line x1="58" x2="546" y1="191.4" y2="191.4" style="stroke:var(--line)"/><text x="52" y="195.4" text-anchor="end" style="fill:var(--muted)">1e-8</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">1e-6</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">1e-4</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">1e-2</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Multiplications by the matrix</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Largest weight error</text><circle cx="58" cy="67.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="102.4" cy="79.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="146.7" cy="98.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="191.1" cy="109.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="235.5" cy="130.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="279.8" cy="140.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="324.2" cy="161.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="368.5" cy="172" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="412.9" cy="189.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="457.3" cy="203.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="501.6" cy="218.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="234.4" r="4" style="fill:var(--c-blog);opacity:1"/><path d="M58 67.1L546 234.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Power method</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:4 4"/><text x="186.4" y="40" style="fill:var(--muted)">Predicted, |λ₂|/λ₁ per pass</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. How a tool actually finds these weights: repeated multiplication by the comparison matrix. The error falls by |λ₂|/λ₁ = 0.176 per pass, so six passes fix all four printed decimals.</figcaption></figure>
<!-- /fig:power -->

Six passes already settle all four printed decimals, which is why hand-rolled AHP spreadsheets converge so fast and why the differences between weighting methods, not the arithmetic, are what moves the answer.

| What the paper prints | What the tools give | Verdict |
| --- | --- | --- |
| Six weights (Table IV) | column averages of the exact-fraction matrix, to 4.1 × 10⁻⁵ | method identified |
| CI = 0.0477 | consistency-vector mean 6.238589 → 0.047718 | method identified |
| CR = 0.038 | 0.0385 by that route, 0.0380 from λmax = 6.235493 | agrees |
| Ranking of the six layers | identical under all three methods | robust |
| Matrix reciprocal? | λ⁴ coefficient 0 exactly (1/20 as printed) | reciprocal, five cells rounded |

## How we made the graphs

The script is `scripts/blog-figures/ahp-groundwater-weights-are-column-averages-not-the-eigenvector.mjs`, and every number above comes from running it.

- `parseMatrix`, `charPoly`, `eigen`, `eigenvalues` and `toFloat` from `src/lib/sci/matrix.ts` are the maths behind the [[matrix-calculator]]'s "Eigenvalues and eigenvectors", "Determinant" and "Rank and row reduction" modes. `parseMatrix` is what reads `1/3` as an exact third; `charPoly` works over the rationals, which is why the missing λ⁴ term is exact rather than 10⁻¹⁶.
- The column-average, geometric-mean, consistency-vector and power-method routines are a few lines each in the script, written from Saaty's definitions, not from the paper.
- Inputs: the 6 × 6 table and the six weights come from the paper, with the reciprocals restored to 1/3, 1/5 and 1/2. **Our assumption**, stated plainly: that restoring them is what the authors did. The evidence is that it reproduces their weights and their CI, and that the printed decimals reproduce neither.
- RI = 1.24 for six criteria is Saaty's published random index, not the paper's.
- Nothing is fitted and nothing is simulated. Every value is an exact rational computation or an eigenvalue of a stated matrix.

## How we test the maths

`tests/sci-tools/matrix-calculator.mjs` pins this tool against numpy, scipy and sympy on eleven matrices: exact ranks, RREFs, null spaces, determinants and characteristic polynomials from sympy, and eigenvalues, eigenvectors, QR, Cholesky and singular values from numpy, each to 10⁻⁹ or better. It also checks the reconstructions, so QR gives back A and U Σ Vᵀ gives back A to 10⁻¹¹.

New with this article, in the same file:

- the exact-fraction matrix of this paper has λmax = 6.235493 (so CI = 0.047099), and its characteristic polynomial's λ⁴ coefficient is **exactly zero**, while the two-decimal version's is exactly **1/20**;
- the normalised principal eigenvector is 0.226557, 0.277412, 0.241887, 0.099498, 0.095592, 0.059054, and the column-average weights match the paper's printed weights to better than 5 × 10⁻⁵.

`node tests/sci.mjs` runs every one of these on every change.

## Check it yourself

1. Open the [[matrix-calculator|matrix calculator]].
2. In **Matrix A, one row per line**, type the table with exact reciprocals:
   `1 1 1 3 2 3`, `1 1 1 5 2 5`, `1 1 1 3 3 3`, `1/3 1/5 1/3 1 2 2`, `1/2 1/2 1/3 1/2 1 2`, `1/3 1/5 1/3 1/2 1/2 1`.
3. Set **Work out** to **Eigenvalues and eigenvectors**. The largest eigenvalue shown is **6.23549**, with unit eigenvector 0.495191, 0.606345, 0.528698, 0.217475, 0.208937, 0.129075. Divide each by their total (2.185721) to get the weights above; CI is (6.23549 − 6)/5 = 0.0471 and CR is that over 1.24, or 0.0380.
4. Set **Show numbers as** to **Fractions** and read the characteristic polynomial: λ⁶ − 6λ⁵ − (136/15)λ³ − (1/4)λ² − (173/90)λ − 1/45. There is no λ⁴ term, which is the proof that the matrix is exactly reciprocal.
5. Now retype row 4 as `0.33 0.20 0.33 1 2 2` and rows 5 and 6 with 0.50 and 0.33 as the paper prints them. The λ⁴ term appears as **(1/20)λ⁴** and the largest eigenvalue drops to **6.22694**.
6. For the weights without any eigenvalue work, set **Work out** to **Product A × B** with B a column of six 1s to get the column totals, or step through the power method in [[eigen-visualiser]].

## What researchers can use it for

- **Say which AHP method you used, or let a reader find out.** Any paper printing a comparison matrix and its weights can be checked this way in a couple of minutes, and the three standard methods differ by a few per cent — enough to matter when two criteria are close.
- **Check that a published comparison table is reciprocal** before building on it: type it into the [[matrix-calculator]] and look for a missing λ^(n−2) term.
- **Test whether a consistency ratio means anything** for your own matrix: vary your least certain judgement over the whole 1 to 9 scale and see whether CR ever approaches 0.10. If it cannot, say so rather than quoting it as validation.
- **Teach the power method on a real matrix.** This one converges at 0.176 per pass, visibly, in [[eigen-visualiser]].
- **Propagate the weight uncertainty into the map.** Three methods, three weight vectors; re-running a weighted overlay with each shows whether a zoning boundary is a property of the data or of an arithmetic choice.

## The fine print

The paper is open access under CC BY 4.0; its licence line was read on the article's own page. The comparison matrix, the six weights and the printed CI, RI and CR are facts taken from its text; everything else here is our own recomputation. We have not seen the GIS layers, so nothing in this article says whether the groundwater map is right — only what the weights behind it are and how they were worked out. The claim that the authors used exact reciprocals internally is an inference from their published numbers, not a statement they make. Saaty's scale, the random index and the CR < 0.10 convention are standard AHP, and the 0.10 limit is itself a rule of thumb rather than a statistical test.
