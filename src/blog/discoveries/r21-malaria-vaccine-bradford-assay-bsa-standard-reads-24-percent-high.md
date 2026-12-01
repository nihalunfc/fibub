---
title: "A BSA standard reads an R21 malaria vaccine 24 % high"
summary: "A 2025 Bradford validation for the R21 malaria vaccine prints recoveries but no slopes. We recover the nominal concentration and the ratio of its two curves."
tools: [protein-assay, calibration-curve, method-validation, beer-lambert-calculator]
updated: 2026-11-30
sources:
  - "Jena, R., Ranade, D., Chaudhari, P., Salunke, A., Mahamuni, A. and Gairola, S. (2025), Systematic Development and Validation of a Bradford-Based Protein Quantification Method for Novel Multi-Dose R21 Malaria Vaccine Formulated with 2-Phenoxy Ethanol (2-PE), Vaccines 14(1): 25, doi:10.3390/vaccines14010025 (published 24 December 2025, 2026 issue). Licence CC BY 4.0, from the Crossref record (checked 2026-11-30); the MDPI page's rights metadata says CC BY 3.0, which is MDPI's generic field and not the article's licence. Values used here: Bradford assay read at about 595 nm; standard curves over 4 to 20 µg/mL with R2 above 0.98 for both BSA and the in-house reference standard, and above 0.99 in three buffer systems; an in-house reference standard (IHRS) calibration giving 13.31 µg/mL and 102.41 % recovery; a BSA calibration giving 16.46 µg/mL and 126.62 % recovery; PBS (buffer A) 19.72 µg/mL and 151.69 % recovery, with 101.23 % and 101.54 % in buffers B and C; accuracy levels at 6.5, 9.75, 13.0 and 16.25 µg/mL with recoveries from 100.18 % to 106.31 %; an acceptance criterion of 80 to 120 % recovery; limit of quantitation 2 µg/mL with recovery 80 to 120 % and CV under 20 %; intermediate precision CV 5.02 % over observed concentrations of 13.20 to 14.59 µg/mL; repeatability CV 0.95 % over 6 independent assays at 13 µg/mL; and a container study giving 22 µg/mL from properly siliconised vials and 18 µg/mL from improperly siliconised ones against an original fill of 26 µg/mL."
  - "Bradford, M. M. (1976), Analytical Biochemistry 72: 248-254 (the dye-binding assay), for the fact that the response depends on the protein's amino-acid composition, which is why the choice of standard matters."
paper:
  title: "Systematic Development and Validation of a Bradford-Based Protein Quantification Method for Novel Multi-Dose R21 Malaria Vaccine Formulated with 2-Phenoxy Ethanol (2-PE)"
  authors: "Jena R, Ranade D, Chaudhari P, Salunke A, Mahamuni A, Gairola S"
  journal: "Vaccines"
  year: 2025
  doi: "10.3390/vaccines14010025"
  url: "https://www.mdpi.com/2076-393X/14/1/25"
  licence: "CC BY 4.0"
  reviewed: true
---

The Bradford assay does not measure protein. It measures how much dye sticks to a protein, and different proteins bind different amounts of it, so the answer you get depends on which protein you built the standard curve from. A 2025 method-validation paper in *Vaccines* makes that concrete: validating a Bradford assay for the R21 malaria vaccine, the authors compared bovine serum albumin — the default standard in almost every laboratory — with their own R21 reference standard, and the two disagreed by a quarter. The paper reports the recoveries but not the calibration slopes behind them. This article recovers them with the [[protein-assay]] tool, which fits standard curves and reads samples back off them. For the next step, use the [[calibration-curve]] and [[method-validation]] tools on your own validation data.

## The paper in brief

R21/Matrix-M is a malaria vaccine; a multi-dose vial needs a preservative, here 2-phenoxyethanol, and a release assay that can measure the antigen in the presence of the preservative and the adjuvant. The authors developed a Bradford (dye-binding) assay read at about 595 nm, with standard curves over **4 to 20 µg/mL**, and validated it for specificity, linearity, accuracy, precision and limit of quantitation. They also tested three buffer systems and the effect of vial siliconisation on how much antigen survives to be measured.

The headline results: the assay works, with accuracy from **100.18 % to 106.31 %** at four levels and a repeatability CV of **0.95 %** over six independent assays — but only when calibrated against an in-house R21 reference standard and run in the right buffer. Calibrated against **BSA** the same sample read **126.62 %** of its nominal value, and in **PBS** it read **151.69 %**. The acceptance window the paper sets itself is 80 to 120 % recovery, so two of those conditions fail it. The limit of quantitation was set at **2 µg/mL**.

## Checked with the tools

Everything below is a **recomputation from the values printed in the paper's text**. The paper's calibration graphs are published as images, so no slopes, intercepts or absorbances were available; we recover what we can from the recoveries and concentrations, and clearly label the one value we assume.

**Step 1: recover the nominal concentration, which the paper never states.** A recovery is the measured concentration divided by the nominal one. Three of the paper's results give both numbers, so each one pins the nominal down:

| Condition | Measured | Recovery | Nominal implied |
|---|---|---|---|
| R21 reference standard | 13.31 µg/mL | 102.41 % | **12.997 µg/mL** |
| BSA standard | 16.46 µg/mL | 126.62 % | **12.999 µg/mL** |
| PBS (buffer A) | 19.72 µg/mL | 151.69 % | **13.000 µg/mL** |

All three agree on **13.0 µg/mL**, which is also the target the accuracy and repeatability sections use. The reported figures are internally consistent to three decimal places, which is a good sign about the arithmetic behind the whole validation. From the same relation, buffer B's 101.23 % means **13.16 µg/mL** and buffer C's 101.54 % means **13.20 µg/mL**.

**Step 2: recover the ratio of the two calibration slopes.** On a straight calibration line through the origin, the concentration a sample reads is its absorbance divided by the slope. The same sample read 13.31 against the R21 standard and 16.46 against BSA, so

> slope(R21) / slope(BSA) = 16.46 / 13.31 = **1.2367**

The BSA curve rises only **80.86 %** as steeply as the R21 curve, which is the same as saying a BSA-calibrated Bradford assay reads this antigen **23.7 % high**. The recoveries agree: 126.62 ÷ 102.41 = 1.2364. Neither the ratio nor either slope appears in the paper; both fall straight out of the numbers it does print.

**Step 3: run it through the tool.** We built two five-point standard curves over the paper's 4 to 20 µg/mL range: an R21 curve at **0.0300 absorbance units per µg/mL** (**our assumption** — any slope gives the same answer, because only the ratio matters) and a BSA curve at 80.86 % of that. We then read a sample whose blank-subtracted absorbance is 0.3993, which is 13.31 µg/mL on the R21 curve, off both. The tool's straight-line fit gives:

| Read against | Slope fitted (A per µg/mL) | R² | Sample reads |
|---|---|---|---|
| R21 reference standard | 0.030000 | 1.0000 | **13.31 µg/mL** |
| BSA | 0.024259 | 1.0000 | **16.46 µg/mL** |

<!-- fig:curves -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Two straight Bradford calibration lines over the paper's 4 to 20 microgram per millilitre range. The BSA line rises only 80.9 per cent as steeply, so one absorbance of 0.3993 reads 13.31 micrograms per millilitre against the R21 standard and 16.46 against BSA." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same absorbance on two Bradford curves</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same absorbance on two Bradford curves</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206.7" y2="206.7" style="stroke:var(--line)"/><text x="52" y="210.7" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="141.4" y2="141.4" style="stroke:var(--line)"/><text x="52" y="145.4" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="76.1" y2="76.1" style="stroke:var(--line)"/><text x="52" y="80.1" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="168.9" x2="168.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="168.9" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="279.8" x2="279.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="279.8" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="390.7" x2="390.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="390.7" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="501.6" x2="501.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="501.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Protein concentration (µg/mL)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">A595, blank subtracted</text><line x1="58" x2="546" y1="141.6" y2="141.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="136.6" text-anchor="end" style="fill:var(--muted)">the vaccine lot reads A 0.3993</text><line x1="353.2" x2="353.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="349.2" y="212" text-anchor="end" style="fill:var(--muted)">13.31</text><line x1="423.1" x2="423.1" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="427.1" y="212" text-anchor="start" style="fill:var(--muted)">16.46 µg/mL</text><path d="M58 272L67.8 267.7L77.5 263.4L87.3 259.1L97 254.8L106.8 250.5L116.6 246.1L126.3 241.8L136.1 237.5L145.8 233.2L155.6 228.9L165.4 224.6L175.1 220.3L184.9 216L194.6 211.7L204.4 207.4L214.2 203L223.9 198.7L233.7 194.4L243.4 190.1L253.2 185.8L263 181.5L272.7 177.2L282.5 172.9L292.2 168.6L302 164.3L311.8 160L321.5 155.6L331.3 151.3L341 147L350.8 142.7L360.6 138.4L370.3 134.1L380.1 129.8L389.8 125.5L399.6 121.2L409.4 116.9L419.1 112.6L428.9 108.2L438.6 103.9L448.4 99.6L458.2 95.3L467.9 91L477.7 86.7L487.4 82.4L497.2 78.1L507 73.8L516.7 69.5L526.5 65.1L536.2 60.8L546 56.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L67.8 268.5L77.5 265L87.3 261.5L97 258.1L106.8 254.6L116.6 251.1L126.3 247.6L136.1 244.1L145.8 240.6L155.6 237.2L165.4 233.7L175.1 230.2L184.9 226.7L194.6 223.2L204.4 219.7L214.2 216.2L223.9 212.8L233.7 209.3L243.4 205.8L253.2 202.3L263 198.8L272.7 195.3L282.5 191.9L292.2 188.4L302 184.9L311.8 181.4L321.5 177.9L331.3 174.4L341 170.9L350.8 167.5L360.6 164L370.3 160.5L380.1 157L389.8 153.5L399.6 150L409.4 146.6L419.1 143.1L428.9 139.6L438.6 136.1L448.4 132.6L458.2 129.1L467.9 125.6L477.7 122.2L487.4 118.7L497.2 115.2L507 111.7L516.7 108.2L526.5 104.7L536.2 101.2L546 97.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="146.7" cy="232.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="235.5" cy="193.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="324.2" cy="154.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="412.9" cy="115.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="501.6" cy="76.1" r="3" style="fill:var(--c-blog);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">R21 reference standard</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="258.4" y="40" style="fill:var(--muted)">BSA standard</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The two calibration lines, fitted by the Protein assay tool's own least-squares fit over the paper's 4 to 20 µg/mL range. The absolute slope is our assumption; the ratio between the lines (80.86 %) comes from the paper's two printed read-backs. One absorbance, two answers: 13.31 against the R21 standard, 16.46 against BSA.</figcaption></figure>
<!-- /fig:curves -->

**Step 4: what the wrong standard would do to a dose.** Suppose a release test demanded 13 µg/mL and the operator used a BSA curve. A vial reading 13.0 against BSA really holds 13.0 × 0.8086 = **10.51 µg/mL**, so it would pass while being **19.1 % under strength**. That is why the paper's conclusion — use a homologous reference standard, not BSA — is the practical point of the whole study, and the slope ratio is the number that makes it concrete.

**Step 5: check the paper's results against its own acceptance window.** The paper sets 80 to 120 % recovery as its criterion. Lining all the reported recoveries up against that band:

| Result | Recovery | Inside 80-120 %? |
|---|---|---|
| R21 standard | 102.41 % | yes |
| Buffer B | 101.23 % | yes |
| Buffer C | 101.54 % | yes |
| Accuracy, four levels | 100.18 % to 106.31 % | yes |
| BSA standard | 126.62 % | **no** |
| PBS (buffer A) | 151.69 % | **no** |
| Properly siliconised vial (22 of 26) | 84.62 % | yes |
| Improperly siliconised vial (18 of 26) | 69.23 % | **no** |

<!-- fig:recovery -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 330" role="img" aria-label="The nine recoveries the paper reports, or that follow from its printed concentrations, against its own 80 to 120 per cent acceptance band. The BSA standard at 126.62 per cent, PBS at 151.69 per cent and the improperly siliconised vial at 69.23 per cent fall outside it." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Every reported recovery against the 80-120 % window</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Every reported recovery against the 80-120 % window</text><rect x="155.6" y="32" width="195.2" height="252" style="fill:var(--accent-soft)"/><text x="253.2" y="46" text-anchor="middle" style="fill:var(--muted)">accepted</text><line x1="58" x2="546" y1="48.4" y2="48.4" style="stroke:var(--line)"/><text x="52" y="52.4" text-anchor="end" style="fill:var(--muted)">R21 reference</text><line x1="58" x2="546" y1="75.8" y2="75.8" style="stroke:var(--line)"/><text x="52" y="79.8" text-anchor="end" style="fill:var(--muted)">BSA</text><line x1="58" x2="546" y1="103.2" y2="103.2" style="stroke:var(--line)"/><text x="52" y="107.2" text-anchor="end" style="fill:var(--muted)">PBS (buffer A)</text><line x1="58" x2="546" y1="130.6" y2="130.6" style="stroke:var(--line)"/><text x="52" y="134.6" text-anchor="end" style="fill:var(--muted)">Buffer B</text><line x1="58" x2="546" y1="158" y2="158" style="stroke:var(--line)"/><text x="52" y="162" text-anchor="end" style="fill:var(--muted)">Buffer C</text><line x1="58" x2="546" y1="185.4" y2="185.4" style="stroke:var(--line)"/><text x="52" y="189.4" text-anchor="end" style="fill:var(--muted)">Accuracy lowest level</text><line x1="58" x2="546" y1="212.8" y2="212.8" style="stroke:var(--line)"/><text x="52" y="216.8" text-anchor="end" style="fill:var(--muted)">Accuracy highest level</text><line x1="58" x2="546" y1="240.2" y2="240.2" style="stroke:var(--line)"/><text x="52" y="244.2" text-anchor="end" style="fill:var(--muted)">Properly vial</text><line x1="58" x2="546" y1="267.6" y2="267.6" style="stroke:var(--line)"/><text x="52" y="271.6" text-anchor="end" style="fill:var(--muted)">Improperly vial</text><line x1="58" x2="58" y1="284" y2="288" style="stroke:var(--muted)"/><text x="58" y="301" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="155.6" x2="155.6" y1="284" y2="288" style="stroke:var(--muted)"/><text x="155.6" y="301" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="253.2" x2="253.2" y1="284" y2="288" style="stroke:var(--muted)"/><text x="253.2" y="301" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="350.8" x2="350.8" y1="284" y2="288" style="stroke:var(--muted)"/><text x="350.8" y="301" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="448.4" x2="448.4" y1="284" y2="288" style="stroke:var(--muted)"/><text x="448.4" y="301" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="546" x2="546" y1="284" y2="288" style="stroke:var(--muted)"/><text x="546" y="301" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="58" x2="546" y1="284" y2="284" style="stroke:var(--muted)"/><text x="302" y="322" text-anchor="middle" style="fill:var(--ink)">Recovery (%)</text><text transform="translate(14 158) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Condition</text><circle cx="265" cy="48.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="383.1" cy="75.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="505.4" cy="103.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="259.2" cy="130.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="260.7" cy="158" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="254.1" cy="185.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="284" cy="212.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="178.1" cy="240.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="103" cy="267.6" r="4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="322" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Every recovery the paper reports, plus the three we worked out from its printed concentrations, against the 80 to 120 % window the paper sets itself. The three outside it are the study's own warnings: do not calibrate with BSA, do not run in plain PBS, and silicone-coat the vials properly.</figcaption></figure>
<!-- /fig:recovery -->

The three failures are the paper's findings, not its faults: they are exactly the conditions it warns against. The vial numbers are ours — the paper gives 22 and 18 µg/mL against a 26 µg/mL fill and we turned those into recoveries, which shows that a badly siliconised vial loses nearly a third of the antigen to the glass.

**Step 6: the limit of quantitation sits below the calibration range, and the tool says so.** The validated LOQ is 2 µg/mL, while the standard curve runs from 4 to 20 µg/mL. Feeding a 2 µg/mL sample into the tool with those standards returns the flag **"Below the lowest standard: less reliable; use less dilution if you can"**. That is correct behaviour and worth knowing: a quantitation limit outside the calibrated range is an extrapolation, and anyone reproducing this method should add a standard at or below 2 µg/mL.

**Step 7: the precision figures reconcile.** An intermediate-precision CV of 5.02 % over observed concentrations of 13.20 to 14.59 µg/mL implies a standard deviation of about **0.70 µg/mL** at the midpoint 13.90, and the printed range spans **1.99 standard deviations** — about what a handful of runs gives, so the two statements fit together. The repeatability CV of 0.95 % at 13 µg/mL is a standard deviation of **0.1235 µg/mL**, or ± 0.25 µg/mL for a 95 % spread: tight for a dye-binding assay.

| Check | Paper | Tool result |
|---|---|---|
| Nominal concentration | not stated | 13.0 µg/mL, from three independent recoveries |
| BSA against R21 slope | not stated | BSA 80.86 % as steep; reads 23.7 % high |
| Sample read off both curves | 13.31 and 16.46 µg/mL | 13.31 and 16.46 µg/mL |
| Under-strength a BSA curve would hide | not stated | 19.1 % (13.0 read, 10.51 real) |
| 2 µg/mL LOQ on a 4-20 µg/mL curve | reported as validated | flagged below the lowest standard |
| Intermediate precision | CV 5.02 %, 13.20 to 14.59 | SD 0.70 µg/mL, range 1.99 SD |

## How we made the graphs

The charts and every number come from `scripts/blog-figures/r21-malaria-vaccine-bradford-assay-bsa-standard-reads-24-percent-high.mjs` in fibub's public code. It calls `parseStandards`, `parseUnknowns`, `assay`, `fitCurve` and `meanSd` from `src/lib/sci/protassay.ts`, the maths behind the [[protein-assay]] tool, building the two standard curves as text in exactly the format the tool's boxes take.

Every input is a value printed in the paper, except one: the **absolute** slope of the R21 curve, 0.0300 absorbance units per µg/mL, is **our assumption**, because the paper's calibration graphs are images and no slope is given in its text. Nothing depends on it — change it and both read-back concentrations move together, leaving their ratio, and therefore every conclusion above, exactly as it is. The vial recoveries in Step 5 are our arithmetic on the paper's 22, 18 and 26 µg/mL. No data were simulated.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/protein-assay.mjs`, which pins the standard-curve maths against NumPy and SciPy:

- On the tool's own made-up Bradford example, the straight line must come out as intercept 0.0599504 and slope 0.000534163 with R² 0.982638, matching `numpy.polyfit`, and the quadratic as R² 0.999559.
- The cell lysate must read 5900.0 µg/mL on the quadratic curve after its 10-fold dilution, and the four samples must carry the flags "in range", "high CV", "above the top standard" and "below the lowest standard".
- A quadratic that turns over inside the standards must be refused outright, because a reading would then have two answers.
- New with this article: the R21 and BSA curves of this paper, over the 4 to 20 µg/mL range, must read the same absorbance back as 13.3100 and 13.3100 ÷ 0.80862 = 16.4600 µg/mL; the three printed recoveries must all give a nominal of 13.00 µg/mL to two decimal places; and a 2 µg/mL sample on that curve must be flagged below the lowest standard.

## Check it yourself

On the [[protein-assay]] page, in the *Standards* card:

1. Clear the standards box and paste the R21 curve (concentration, then three absorbances):

```
R21 (µg/mL), A595 1, A595 2, A595 3
0, 0.000, 0.000, 0.000
4, 0.120, 0.120, 0.120
8, 0.240, 0.240, 0.240
12, 0.360, 0.360, 0.360
16, 0.480, 0.480, 0.480
20, 0.600, 0.600, 0.600
```

2. Set *Concentration unit* to **µg/mL**, *Curve* to **Straight line** and *Blank* to **Use the 0 standard**.
3. In the *Samples* card, clear the box and paste:

```
Sample, Dilution, A595 1, A595 2, A595 3
Vaccine lot, 1, 0.3993, 0.3993, 0.3993
At the LOQ, 1, 0.0600, 0.0600, 0.0600
```

4. Under *Samples* you should read **13.31 µg/mL** for the vaccine lot, flagged *In range*, and **2.00 µg/mL** for the LOQ sample, flagged **Below the lowest standard**.
5. Now swap the standards for the BSA curve — the same concentrations, each absorbance multiplied by 0.80863: **0.09704** at 4, **0.19407** at 8, **0.29111** at 12, **0.38814** at 16 and **0.48518** at 20 µg/mL. Leave the samples alone. The vaccine lot now reads **16.46 µg/mL**: the same vial, the wrong standard, a quarter more protein.
6. Press **Download results (CSV)** to keep both runs side by side.

## What researchers can use it for

- **Compare two standards head to head.** Fit each curve in the browser, read the same sample off both, and report the slope ratio: one number that tells a reader how much a change of standard would move their results.
- **Recover a nominal concentration, or a slope, from a paper that prints only recoveries**, as we did here, before trying to reproduce a published assay.
- **Check that a limit of quantitation lies inside the calibration range**; the tool's "below the lowest standard" flag catches the case automatically.
- **Decide whether to fit a line or a curve.** A Bradford curve bends at the top; the tool refuses a quadratic that turns over and shows how far each standard reads back from its own value.
- **Work out a loading volume** for a gel lane or a dose straight from the fitted concentration, with the *Protein to load* field, and carry the calibration uncertainty through with the [[method-validation]] tool.

## The fine print

- The absolute slope of 0.0300 A per µg/mL is ours, not the paper's. Only the ratio of the two slopes is recovered from published numbers.
- Our two curves are exactly straight with no scatter, which is why R² comes out as 1.0000. The paper reports R² above 0.98 and 0.99; its real curves have real noise, and the standard error of a read-back concentration will be larger than ours.
- We treat both calibration lines as passing through the blank-subtracted origin. If either has a real intercept, the slope ratio changes a little, though not the direction or rough size of the bias.
- A Bradford response depends on the protein's composition, so the 23.7 % figure belongs to R21 against BSA in this assay and should not be carried to any other antigen.
- The vial recoveries are our arithmetic on three printed values and may not be how the authors would express them.
- This is general method information, not advice about any vaccine or its release testing.
