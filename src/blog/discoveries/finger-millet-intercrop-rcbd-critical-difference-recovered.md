---
title: "A finger millet trial's missing critical difference, recovered"
summary: "A 2025 finger millet intercropping trial prints standard errors but no critical difference. We recover both, and find its letters separate means it cannot separate."
tools: [field-trial-designer, yield-trial-anova, hypothesis-tests, sample-size]
updated: 2026-11-30
sources:
  - "Shilpa, Lalitha B. S., Nagaraj K. H., Kalyana Murthy K. N., Jayadeva H. M., Sannagoudar M. S., Vasundhara R., Amrutha T. G., Nagangoudar M. B., Raddy G., Salmankhan R. M., Kavyashree C., Thimmaiah H. P. and Hosalli S. B. (2025), Crop diversification strategies for yield enhancement in finger millet-based cropping systems, Frontiers in Agronomy 7: 1644473, doi:10.3389/fagro.2025.1644473. Licence CC BY 4.0, from the Crossref record (checked 2026-11-30) and from the paper's own line, quoted verbatim in the PDF as \"This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY)\". Values used here: randomised complete block design with a factorial concept, 3 intercrops (I1 finger millet + soybean, I2 + green gram, I3 + black gram) x 4 nutrient levels (N1 control, N2 50 % RDF, N3 75 % RDF, N4 100 % RDF), 3 replications, plot size 4.2 m x 3 m, Kharif 2024 at ZARS, GKVK, Bengaluru; Table 3 grain, straw, seed and stover yields in kg/ha with their S.Em.+/- values; Duncan's Multiple Range Test letters; significance at p = 0.05."
  - "Critical difference (least significant difference) and the standard error of a treatment mean: Gomez, K. A. and Gomez, A. A. (1984), Statistical Procedures for Agricultural Research, 2nd edition, Wiley; Cochran, W. G. and Cox, G. M. (1957), Experimental Designs, 2nd edition, Wiley."
  - "Duncan's least significant range for two adjacent means equals the least significant difference, because the Studentized range at p = 2 is t x sqrt(2): Duncan, D. B. (1955), Biometrics 11: 1-42."
paper:
  title: "Crop diversification strategies for yield enhancement in finger millet-based cropping systems"
  authors: "Shilpa, Lalitha BS, Nagaraj KH, Kalyana Murthy KN, Jayadeva HM, Sannagoudar MS, Vasundhara R, Amrutha TG, Nagangoudar MB, Raddy G et al."
  journal: "Frontiers in Agronomy"
  year: 2025
  doi: "10.3389/fagro.2025.1644473"
  url: "https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2025.1644473/full"
  licence: "CC BY 4.0"
  reviewed: true
---

Most field-trial papers print a standard error of the mean and stop there. That one number, if you know the design, carries the whole error term of the experiment inside it: the error mean square, the error degrees of freedom and the critical difference every pairwise claim in the paper rests on. A 2025 paper in *Frontiers in Agronomy* reports a finger millet intercropping and nutrient-management trial in Bengaluru, India, with full yield tables, standard errors and Duncan letters, but no critical difference and no analysis of variance. This article rebuilds all of it from the printed standard errors using the [[field-trial-designer]], which knows how many degrees of freedom a design leaves for error. For the next steps, run the numbers through the [[yield-trial-anova]] and check a pairwise claim with [[hypothesis-tests]].

## The paper in brief

The authors grew finger millet (*Eleusine coracana*) with three legume intercrops and four nutrient levels in the Kharif (monsoon) season of 2024 at the Zonal Agricultural Research Station, GKVK, Bengaluru. The design was a randomised complete block design used factorially: factor A was the intercrop (I1 finger millet + soybean, I2 + green gram, I3 + black gram), factor B was the fertiliser rate given to the intercrop (N1 control, N2 50 % of the recommended dose, N3 75 %, N4 100 %), and the trial was replicated three times in plots of 4.2 m by 3 m.

The headline result is a clear one. Finger millet intercropped with green gram and given 75 % of the recommended dose returned the highest finger millet grain yield, **3372.49 kg/ha**, against **1233.95 kg/ha** for soybean intercropping with no fertiliser. Averaged over nutrient levels, green gram intercropping gave **2513.10 kg/ha** against 1668.91 for soybean; averaged over intercrops, 75 % of the recommended dose gave **2688.98 kg/ha**, more than the full dose at 2270.72. A second, residual-effect experiment followed with cowpea in the Rabi season.

The statistics section says the critical difference was worked out wherever the F test was significant, and the yield table carries Duncan's Multiple Range Test letters. But the paper prints no F values, no degrees of freedom, no critical difference and no mean squares: only a standard error of the mean, written S.Em.±, under each block of the table.

## Checked with the tools

Everything below is a **recomputation from the numbers the paper prints**. No data were simulated and no values were digitised from figures.

**Step 1: the design, and how many degrees of freedom it leaves.** Three intercrops times four nutrient levels is 12 treatment combinations; three replications makes 36 plots. At 4.2 m by 3 m, each plot is 12.6 m², so the plots alone cover 453.6 m², before bunds and alleys. Feeding the 12 combinations into the Field trial designer as a randomised complete block design with 3 blocks gives a valid 3-row by 12-column layout and this analysis-of-variance outline:

| Source | Degrees of freedom |
|---|---|
| Blocks | 2 |
| Treatments | 11 |
| Error | 22 |
| Total | 35 |

The 11 treatment degrees of freedom split, in the factorial reading, into 2 for intercrops, 3 for nutrient level and 6 for their interaction. **Error has 22 degrees of freedom**, and that is the number everything else needs.

**Step 2: the standard errors are internally consistent, which tells us they share one error term.** In this design, a mean of an intercrop level averages 4 nutrient levels times 3 blocks, so 12 plots; a nutrient-level mean averages 9 plots; an interaction cell mean averages the 3 blocks only. So the three standard errors printed under each column must stand in the fixed ratios √(12/3) = 2 and √(9/3) = 1.7321. They do, for all four response variables:

| Response | S.Em.± intercrop | S.Em.± nutrient | S.Em.± interaction | ratio interaction : intercrop | ratio interaction : nutrient |
|---|---|---|---|---|---|
| Grain yield | 56.34 | 65.06 | 112.68 | 2.0000 | 1.7319 |
| Straw yield | 109.55 | 126.50 | 219.10 | 2.0000 | 1.7320 |
| Seed yield | 8.57 | 9.90 | 17.14 | 2.0000 | 1.7313 |
| Stover yield | 12.12 | 14.00 | 24.24 | 2.0000 | 1.7314 |

Ratios of 2.0000 and 1.7319 against the required 2 and 1.73205 is as close as two-decimal printing allows. The table also reproduces itself: averaging the four printed interaction cells of I1 gives 1668.91, exactly the printed intercrop mean, and averaging the three cells of N3 gives 2688.98, exactly the printed nutrient mean. The yield table is arithmetically sound.

**Step 3: the error mean square, which the paper never prints.** For an interaction cell mean of r = 3 plots, S.Em.± = √(MSE/3), so MSE = 3 × S.Em.±². That gives, for finger millet grain yield, **38,090 (kg/ha)²**, a root mean square error of **195.2 kg/ha** on a grand mean of 2093.4 kg/ha, a coefficient of variation of **9.3 %** — a normal, healthy figure for a cereal grain-yield trial.

| Response | Error mean square | Root MSE | CV |
|---|---|---|---|
| Finger millet grain | 38,090 (kg/ha)² | 195.2 kg/ha | 9.3 % |
| Finger millet straw | 144,014 (kg/ha)² | 379.5 kg/ha | 5.6 % |
| Intercrop seed | 881.3 (kg/ha)² | 29.7 kg/ha | 3.6 % |
| Intercrop stover | 1762.7 (kg/ha)² | 42.0 kg/ha | 2.1 % |

**Step 4: the critical difference.** With 22 error degrees of freedom, Student's t at the two-sided 5 % point is 2.07387. The critical difference between two means is t × √2 × S.Em.±, which gives, for finger millet grain yield:

| Comparison | S.Em.± | Critical difference at 5 % |
|---|---|---|
| Two intercrop means | 56.34 | **165.2 kg/ha** |
| Two nutrient-level means | 65.06 | **190.8 kg/ha** |
| Two interaction cell means | 112.68 | **330.5 kg/ha** |

Those are the numbers the paper says it calculated. Figure 1 puts the interaction critical difference against the 12 cell means.

<!-- fig:cells -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The 12 interaction cell means of finger millet grain yield in rank order, from 1233.95 to 3372.49 kg per hectare, each with a standard error bar of 112.68, and a dashed line one critical difference (330 kg per hectare) above the lowest mean." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Grain yield of the 12 treatment combinations (kg/ha)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Grain yield of the 12 treatment combinations (kg/ha)</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="187.6" y2="187.6" style="stroke:var(--line)"/><text x="52" y="191.6" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="143.2" y2="143.2" style="stroke:var(--line)"/><text x="52" y="147.2" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="58" x2="546" y1="98.8" y2="98.8" style="stroke:var(--line)"/><text x="52" y="102.8" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="54.4" y2="54.4" style="stroke:var(--line)"/><text x="52" y="58.4" text-anchor="end" style="fill:var(--muted)">3.5e+3</text><line x1="78.3" x2="78.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="78.3" y="289" text-anchor="middle" style="fill:var(--muted)">I1N1</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">I1N2</text><line x1="159.7" x2="159.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="159.7" y="289" text-anchor="middle" style="fill:var(--muted)">I3N1</text><line x1="200.3" x2="200.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="200.3" y="289" text-anchor="middle" style="fill:var(--muted)">I2N1</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">I1N4</text><line x1="281.7" x2="281.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="281.7" y="289" text-anchor="middle" style="fill:var(--muted)">I3N2</text><line x1="322.3" x2="322.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="322.3" y="289" text-anchor="middle" style="fill:var(--muted)">I1N3</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">I3N4</text><line x1="403.7" x2="403.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="403.7" y="289" text-anchor="middle" style="fill:var(--muted)">I2N2</text><line x1="444.3" x2="444.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="444.3" y="289" text-anchor="middle" style="fill:var(--muted)">I3N3</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">I2N4</text><line x1="525.7" x2="525.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="525.7" y="289" text-anchor="middle" style="fill:var(--muted)">I2N3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Treatment combination, lowest to highest yield</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Finger millet grain yield (kg/ha)</text><circle cx="78.3" cy="255.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="231.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="159.7" cy="227.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="200.3" cy="215.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="200.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="281.7" cy="189" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="322.3" cy="180.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="165.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="403.7" cy="162.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="444.3" cy="133.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="124.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="525.7" cy="65.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><line x1="78.3" x2="78.3" y1="265.7" y2="245.7" style="stroke:var(--c-blog)"/><line x1="119" x2="119" y1="241.4" y2="221.3" style="stroke:var(--c-blog)"/><line x1="159.7" x2="159.7" y1="237.8" y2="217.8" style="stroke:var(--c-blog)"/><line x1="200.3" x2="200.3" y1="225.5" y2="205.5" style="stroke:var(--c-blog)"/><line x1="241" x2="241" y1="210.8" y2="190.8" style="stroke:var(--c-blog)"/><line x1="281.7" x2="281.7" y1="199.1" y2="179" style="stroke:var(--c-blog)"/><line x1="322.3" x2="322.3" y1="190.4" y2="170.4" style="stroke:var(--c-blog)"/><line x1="363" x2="363" y1="175.6" y2="155.6" style="stroke:var(--c-blog)"/><line x1="403.7" x2="403.7" y1="172.6" y2="152.6" style="stroke:var(--c-blog)"/><line x1="444.3" x2="444.3" y1="143.3" y2="123.3" style="stroke:var(--c-blog)"/><line x1="485" x2="485" y1="134.5" y2="114.4" style="stroke:var(--c-blog)"/><line x1="525.7" x2="525.7" y1="75.8" y2="55.8" style="stroke:var(--c-blog)"/><path d="M78.3 226.3L119 226.3L159.7 226.3L200.3 226.3L241 226.3L281.7 226.3L322.3 226.3L363 226.3L403.7 226.3L444.3 226.3L485 226.3L525.7 226.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Cell mean ± S.Em.</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="222.4" y="40" style="fill:var(--muted)">Lowest mean + critical difference (330)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The 12 treatment-combination means of finger millet grain yield printed in the paper's Table 3, in rank order, with the paper's own standard error of a cell mean (112.68 kg/ha) as bars. The dashed line sits one 5 % critical difference (330 kg/ha, recomputed here) above the lowest mean: everything below it is statistically indistinguishable from the worst treatment.</figcaption></figure>
<!-- /fig:cells -->

**Step 5: the Duncan letters separate more than the trial can.** In the printed table every one of the 12 interaction cells carries a different letter, a to l, which asserts that all 12 grain yields differ significantly from one another. The trial's own standard error says otherwise. Duncan's least significant range for two **adjacent** means is the most liberal 5 % comparison the method makes, and at p = 2 the Studentized range equals t × √2, so it is the same 330.5 kg/ha. Of the 11 adjacent pairs in rank order, **9 differ by less than that**:

| Adjacent pair | Means (kg/ha) | Difference | Letters given |
|---|---|---|---|
| I3N4 and I2N2 | 2248.68, 2281.75 | 33.07 | e, d |
| I1N2 and I3N1 | 1507.83, 1547.56 | 39.73 | k, j |
| I3N3 and I2N4 | 2612.43, 2711.64 | 99.21 | c, b |
| I3N2 and I1N3 | 1984.13, 2082.01 | 97.88 | g, f |
| I3N1 and I2N1 | 1547.56, 1686.51 | 138.95 | j, i |
| I1N4 and I3N2 | 1851.85, 1984.13 | 132.28 | h, g |
| I2N1 and I1N4 | 1686.51, 1851.85 | 165.34 | i, h |
| I1N3 and I3N4 | 2082.01, 2248.68 | 166.67 | f, e |
| I1N1 and I1N2 | 1233.95, 1507.83 | 273.88 | l, k |

Over all 66 pairs of the 12 cells, **17 are closer together than the critical difference**. Figure 2 shows which. A 33 kg/ha gap between two means whose standard error is 112.68 kg/ha cannot carry a letter of its own.

<!-- fig:pairs -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 290" role="img" aria-label="The gap between each pair of neighbouring means in rank order. Nine of the eleven gaps fall below the 5 per cent critical difference of 330 kg per hectare, although the paper gives every mean its own significance letter." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gap between neighbouring means, against the 5 % critical difference</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gap between neighbouring means, against the 5 % critical difference</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--line)"/><text x="52" y="248" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.1" y2="185.1" style="stroke:var(--line)"/><text x="52" y="189.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="126.2" y2="126.2" style="stroke:var(--line)"/><text x="52" y="130.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="67.3" y2="67.3" style="stroke:var(--line)"/><text x="52" y="71.3" text-anchor="end" style="fill:var(--muted)">600</text><line x1="80.2" x2="80.2" y1="244" y2="248" style="stroke:var(--muted)"/><text x="80.2" y="261" text-anchor="middle" style="fill:var(--muted)">I1N2</text><line x1="124.5" x2="124.5" y1="244" y2="248" style="stroke:var(--muted)"/><text x="124.5" y="261" text-anchor="middle" style="fill:var(--muted)">I3N1</text><line x1="168.9" x2="168.9" y1="244" y2="248" style="stroke:var(--muted)"/><text x="168.9" y="261" text-anchor="middle" style="fill:var(--muted)">I2N1</text><line x1="213.3" x2="213.3" y1="244" y2="248" style="stroke:var(--muted)"/><text x="213.3" y="261" text-anchor="middle" style="fill:var(--muted)">I1N4</text><line x1="257.6" x2="257.6" y1="244" y2="248" style="stroke:var(--muted)"/><text x="257.6" y="261" text-anchor="middle" style="fill:var(--muted)">I3N2</text><line x1="302" x2="302" y1="244" y2="248" style="stroke:var(--muted)"/><text x="302" y="261" text-anchor="middle" style="fill:var(--muted)">I1N3</text><line x1="346.4" x2="346.4" y1="244" y2="248" style="stroke:var(--muted)"/><text x="346.4" y="261" text-anchor="middle" style="fill:var(--muted)">I3N4</text><line x1="390.7" x2="390.7" y1="244" y2="248" style="stroke:var(--muted)"/><text x="390.7" y="261" text-anchor="middle" style="fill:var(--muted)">I2N2</text><line x1="435.1" x2="435.1" y1="244" y2="248" style="stroke:var(--muted)"/><text x="435.1" y="261" text-anchor="middle" style="fill:var(--muted)">I3N3</text><line x1="479.5" x2="479.5" y1="244" y2="248" style="stroke:var(--muted)"/><text x="479.5" y="261" text-anchor="middle" style="fill:var(--muted)">I2N4</text><line x1="523.8" x2="523.8" y1="244" y2="248" style="stroke:var(--muted)"/><text x="523.8" y="261" text-anchor="middle" style="fill:var(--muted)">I2N3</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--muted)"/><text x="302" y="282" text-anchor="middle" style="fill:var(--ink)">Neighbouring pair, in rank order</text><text transform="translate(14 138) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Difference in grain yield (kg/ha)</text><line x1="58" x2="546" y1="146.7" y2="146.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="141.7" text-anchor="end" style="fill:var(--muted)">critical difference 330 kg/ha</text><circle cx="80.2" cy="163.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="124.5" cy="232.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="168.9" cy="203.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="213.3" cy="195.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="257.6" cy="205.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="215.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="346.4" cy="194.9" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="390.7" cy="234.3" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="435.1" cy="146.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="479.5" cy="214.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="523.8" cy="49.4" r="3.4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="282" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. How far apart neighbouring means are, in rank order. Nine of the eleven gaps are smaller than the recomputed critical difference, yet the paper's table gives all 12 means separate letters.</figcaption></figure>
<!-- /fig:pairs -->

**Step 6: the headline claim survives anyway.** The best treatment, I2N3 at 3372.49 kg/ha, beats the runner-up I2N4 at 2711.64 by 660.85 kg/ha — exactly **2.00 times the critical difference**. The main effects are safe too: green gram beats black gram by 414.9 kg/ha against a critical difference of 165.2, and 75 % of the recommended dose beats the full dose by 418.3 kg/ha against 190.8. So the paper's conclusion is well supported; it is only the fine lettering of the middle of the table that overstates what three replications can resolve.

| Check | Paper | Tool result |
|---|---|---|
| Error degrees of freedom | not printed | 22 (Field trial designer, RCBD, 12 treatments, 3 blocks) |
| Error mean square, grain | not printed | 38,090 (kg/ha)², CV 9.3 % |
| Critical difference, interaction, 5 % | "calculated wherever F was significant", value not printed | 330.5 kg/ha |
| S.Em.± ratios across the three levels | 112.68 / 56.34 / 65.06 | 2.0000 and 1.7319, as the design requires |
| 12 interaction cells all lettered differently | a to l | 17 of 66 pairs are inside the critical difference |
| Best treatment beats the runner-up | 3372.49 against 2711.64 | difference 660.85 kg/ha = 2.00 x CD, significant |

## How we made the graphs

The charts and every number come from `scripts/blog-figures/finger-millet-intercrop-rcbd-critical-difference-recovered.mjs` in fibub's public code. It calls `design`, `validate` and `dfTable` from `src/lib/sci/fieldtrial.ts`, the maths behind the [[field-trial-designer]], to build the real 3 × 12 randomised complete block layout, confirm it is a valid design and read off the error degrees of freedom; and `tInv` from `src/lib/sci/stats.ts`, which [[hypothesis-tests]] uses, for the 5 % t point on 22 degrees of freedom.

Every input is a value printed in the paper: the 12 interaction cell means, the three standard errors per response, the design, the number of replications and the plot size. The error mean square, the root mean square error, the coefficient of variation and all critical differences are **our recomputations**, not values the paper gives. Nothing was simulated.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/field-trial-designer.mjs`, which pins the designer against an independent Python implementation of the same generator:

- A randomised complete block design with 5 treatments in 4 blocks from seed 12345 must come out as the exact cell-by-cell layout `T1 T3 T4 T2 T5 / T5 T4 T1 T2 T3 / T1 T3 T2 T4 T5 / T3 T1 T2 T4 T5`, and a 5 × 5 Latin square from seed 42 as its own fixed square.
- 900 random layouts across the three designs must all pass `validate`: every treatment once per block, once per Latin-square row and column, no two plots sharing a number or a place.
- A 5 × 5 Latin square must give degrees of freedom 4, 4, 4, 12, 24 for rows, columns, treatments, error and total.
- New with this article: the 12-treatment, 3-block layout of this paper must give error 22 degrees of freedom and 36 plots; `tInv(0.975, 22)` must be 2.073873; and the paper's three printed grain-yield standard errors must reproduce one error mean square of 38,090 (kg/ha)² whichever of the three you start from, with a 5 % critical difference of 330.5 kg/ha for interaction cells.

## Check it yourself

On the [[field-trial-designer]] page, in the *Treatments and design* card:

1. Clear the treatments box and paste the 12 combinations, one per line: **I1N1**, **I1N2**, **I1N3**, **I1N4**, **I2N1**, **I2N2**, **I2N3**, **I2N4**, **I3N1**, **I3N2**, **I3N3**, **I3N4**.
2. Set *Design* to **Randomised complete block (RCBD)** and *Blocks (replicates)* to **3**.
3. Under *Analysis of variance outline* you should read **Blocks 2, Treatments 11, Error 22, Total 35**, and the *Layout* map should show 3 rows of 12 plots, 36 in all.
4. Press **New random layout** a few times: the outline never changes, because degrees of freedom depend on the design, not the randomisation. Press **Download plot list (CSV)** to get a field book you could take to the field.

Then turn the error degrees of freedom into a critical difference. On the [[hypothesis-tests]] page the two-sided 5 % t value for 22 degrees of freedom is **2.0739**; multiply by √2 × 112.68 to get **330.5 kg/ha**. Or paste any two of the paper's interaction cells into the [[yield-trial-anova]] with the error mean square 38090 and 22 degrees of freedom to see the same comparison done for you.

## What researchers can use it for

- **Plan the replication before the season.** Set the design in the Field trial designer, read the error degrees of freedom, and with an expected coefficient of variation work out the critical difference you will be able to claim. Use [[sample-size]] to see how many blocks a 300 kg/ha difference really needs.
- **Audit a paper that prints only a standard error.** Multiply by the right root to get the error mean square, then t × √2 × S.Em.± for the critical difference, and check that every letter in the table is earned.
- **Check that a printed table of means is self-consistent**, as we did here: factorial main effects must be the averages of the interaction cells, and the three standard errors must stand in the ratios the design fixes.
- **Generate a defensible randomisation and field book** for a block, Latin-square or completely randomised layout, with a seed you can publish so anyone can rebuild the plan.
- **Teach the link between design and error** by changing the number of blocks and watching the error degrees of freedom, and therefore the critical difference, move.

## The fine print

- The critical difference we recover is the least significant difference. Duncan's Multiple Range Test uses wider ranges for means further apart in rank, so some of the 17 close pairs would be judged non-significant by Duncan too; our point is the other way round, that **adjacent** pairs separated by as little as 33 kg/ha cannot be significant under any 5 % rule given a standard error of 112.68.
- The paper does not state the number of replications for the second, Rabi-season cowpea experiment, so we did not analyse it.
- Recovering the error mean square from S.Em.± assumes the printed standard error is the standard error of a mean with the usual divisor, which the exact 2.0000 and 1.7319 ratios strongly support.
- The paper gives no F values, so we cannot check whether the interaction F was significant at all; the critical differences above are what would apply if it was.
- No plot-level data are published, so our error mean square cannot be confirmed against the authors' own analysis of variance; it is the value their printed standard errors imply.
- One season at one site. Everything here is about the arithmetic of this trial, not about whether 75 % of the recommended dose is the right rate anywhere else.
