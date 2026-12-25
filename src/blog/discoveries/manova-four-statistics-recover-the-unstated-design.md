---
title: "A smart-city paper's four multivariate tests recover the design it never states"
summary: "Table 2 of a 2025 smart-city study prints Pillai, Wilks, Hotelling-Lawley and Roy with unlabelled degrees of freedom. Those numbers identify 6 outcomes, 36 groups and 102 cases, and three of the four F values reproduce exactly."
tools: [manova-calculator, distribution-explorer, anova-calculator]
updated: 2026-12-08
sources:
  - "Ivaldi, E., Pavanini, T., Filì, T. and Musso, E. (2025), National Models of Smart City Development: A Multivariate Perspective on Urban Innovation and Sustainability, Sustainability 17(16): 7420, doi:10.3390/su17167420. Licence CC BY 4.0 (Crossref licence record, vor; the MDPI page's rights metadata says CC BY 3.0, which is the usual MDPI mismatch, while its footer text links the 4.0 deed), checked 2026-12-08. No retraction or correction (Crossref carries no update-to). Values used here: the four multivariate test statistics and approximate F values of its Table 2, the four unlabelled degree-of-freedom pairs printed beside them, the Wilks' lambda of Table 1's first function, the overall lambda quoted in the running text, the statement that the sample is 102 cities, and that the cities are described by six dimensions of smartness."
  - "Method background: Wilks, S. S. (1932), Biometrika 24: 471-494; Rao, C. R. (1951), Bull. Int. Stat. Inst. 33: 177-180 (the F approximation to Wilks' lambda); Pillai, K. C. S. (1955), Ann. Math. Stat. 26: 117-121; Roy, S. N. (1945), Sankhya 7: 133-158; McKeon, J. J. (1974), Biometrika 61: 381-383 (the F for the Hotelling-Lawley trace used by SAS and by this tool)."
paper:
  title: "National Models of Smart City Development: A Multivariate Perspective on Urban Innovation and Sustainability"
  authors: "Ivaldi E, Pavanini T, Filì T, Musso E"
  journal: "Sustainability"
  year: 2025
  doi: "10.3390/su17167420"
  url: "https://www.mdpi.com/2071-1050/17/16/7420"
  licence: "CC BY 4.0"
  reviewed: true
---

A multivariate test table is one of the most over-determined things a paper can print. Pillai's trace, Wilks' lambda, the Hotelling-Lawley trace and Roy's greatest root are four different summaries of the same list of eigenvalues, each comes with an F value that is a fixed function of that one summary plus the design, and the degrees of freedom beside them are pure arithmetic on three integers: the number of outcomes, the hypothesis degrees of freedom and the error degrees of freedom. So a table like this checks itself, and it also gives away design facts the text may never state. We took the four rows of Table 2 of a 2025 *Sustainability* study of national smart-city models and put them through the arithmetic inside fibub's [[manova-calculator]]; the F tail probabilities come from `fSf` in `src/lib/sci/stats.ts`, the single-outcome version of the same algebra is what [[anova-calculator]] runs, and the F distribution behind every one of these p values is the one [[distribution-explorer]] draws.

## The paper in brief

The study compares cities grouped by the country whose "national model" of smart-city development they belong to. Each of **102 cities** is described by six dimensions of smartness — mobility, environment, government, economy, people and living — and the analysis is a linear discriminant analysis, whose overall test is exactly a one-way MANOVA. The paper reports six discriminant functions, and its Table 2 prints the four classical multivariate statistics with their approximate F values, four degree-of-freedom pairs, and *p* < 0.001 throughout.

Read with decimal commas turned into decimal points, those cells are:

| Statistic | Value as printed | Printed approximate F |
| --- | --- | --- |
| Wilks' lambda | 0.000000205 | 21.94 |
| Pillai's trace | 4.832697 | 7.81 |
| Hotelling-Lawley trace | 392.1472 | 110.99 |
| Roy's greatest root | 316.3226 | 596.49 |

The degree-of-freedom pairs printed beside them are 210/370, 210/396, 210/273.53 and 35/66. The running text separately says "the overall lambda value was 0.011". Nowhere does the paper say how many countries there are, how many error degrees of freedom the test has, or what the six canonical correlations are.

## Checked with the tools

**Step 1: the degrees of freedom identify the design.** For *p* outcomes and *q* hypothesis degrees of freedom, Pillai, Wilks and Hotelling-Lawley all have first degrees of freedom *pq*, and the printed 210 gives *pq* = 210. Roy's first degrees of freedom are max(*p*, *q*) = 35, so the pair is {6, 35}. Wilks' second degrees of freedom are not an integer function but Rao's expression, and feeding *p* = 6, *q* = 35 into the MANOVA tool's `multivariateStats` returns **370.02**, against the printed 370. Pillai's returns **396**, printed 396. Roy's returns **66**, printed 66, and Roy's second degrees of freedom are *v* − max(*p*, *q*) + *q*, which fixes the error degrees of freedom at *v* = 66.

With 6 outcomes, 35 hypothesis degrees of freedom and 66 error degrees of freedom, the sample size is *v* + *q* + 1 = **102** — exactly the 102 cities the paper states. So the table says there are **36 country groups**, a number the paper never prints, with about 2.8 cities each.

The mirror reading is worth stating because it cannot be ruled out from the df alone: 35 outcomes, 6 hypothesis degrees of freedom and 95 error degrees of freedom give *identical* values for all four df pairs, and also *n* = 102, this time as 7 groups of about 15. Every F check below is unchanged under either reading, because each F depends only on its own statistic and on *p*, *q* and *v*, and those are symmetric here in *p* and *q*. The paper's own description — six dimensions of smartness, six discriminant functions — points to the first reading.

**Step 2: three of the four F values reproduce exactly.** Each statistic's F is a function of that statistic alone, so each row can be checked on its own. Running the tool's `multivariateStats` on a spectrum forced to each printed value in turn:

| Row | Paper's F | Tool's F | Agreement |
| --- | --- | --- | --- |
| Pillai's trace, 4.832697 | 7.81 | 7.8070 | exact to the printed figures |
| Wilks' lambda, 2.05 x 10-7 | 21.94 | 21.9397 | exact to the printed figures |
| Hotelling-Lawley, 392.1472 | 110.99 | 110.7971 | 0.17 % apart |
| Roy's root, 316.3226 | 596.49 | 596.4940 | exact to the printed figures |

Three rows agreeing to four significant figures is what makes the fourth row evidence rather than nit-picking — and the fourth row is not an error. The tool uses McKeon's F for the Hotelling-Lawley trace, as SAS does, which gives second degrees of freedom of 356; the paper prints 273.53, a fractional value from a different approximation to the same null distribution. Two conventions that disagree by 0.17 % in F, at a *p* value already below 10-200, change nothing. Saying which convention a number comes from is more useful than reporting a disagreement.

**Step 3: the lambda in the text cannot be the lambda in the table.** Rao's F falls steeply as Wilks' lambda rises, and for this design it is a one-to-one curve, so the printed F picks out the lambda that produced it.

<!-- fig:wilks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Rao’s F rises as Wilks’ lambda falls. The printed F of 21.94 meets the curve at lambda 2.05e-7, the table value, not at 0.011, the value in the running text." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rao’s F for Wilks’ lambda, 6 outcomes and 35 hypothesis df</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rao’s F for Wilks’ lambda, 6 outcomes and 35 hypothesis df</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="190.6" y2="190.6" style="stroke:var(--line)"/><text x="52" y="194.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="127.1" y2="127.1" style="stroke:var(--line)"/><text x="52" y="131.1" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="63.7" y2="63.7" style="stroke:var(--line)"/><text x="52" y="67.7" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">1e-8</text><line x1="180" x2="180" y1="254" y2="258" style="stroke:var(--muted)"/><text x="180" y="271" text-anchor="middle" style="fill:var(--muted)">1e-6</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">1e-4</text><line x1="424" x2="424" y1="254" y2="258" style="stroke:var(--muted)"/><text x="424" y="271" text-anchor="middle" style="fill:var(--muted)">1e-2</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Wilks’ lambda (log scale)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rao’s approximate F</text><line x1="58" x2="546" y1="184.4" y2="184.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="179.4" text-anchor="end" style="fill:var(--muted)">F = 21.94, as printed</text><line x1="138" x2="138" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="142" y="44" text-anchor="start" style="fill:var(--muted)">table: 2.05e-7</text><line x1="426.5" x2="426.5" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="422.5" y="60" text-anchor="end" style="fill:var(--muted)">text: 0.011</text><path d="M58 134.4L60 136.1L62.1 137.6L64.1 139.2L66.1 140.8L68.2 142.3L70.2 143.8L72.2 145.3L74.3 146.8L76.3 148.2L78.3 149.6L80.4 151.1L82.4 152.5L84.4 153.8L86.5 155.2L88.5 156.5L90.5 157.9L92.6 159.2L94.6 160.5L96.6 161.7L98.7 163L100.7 164.2L102.7 165.5L104.8 166.7L106.8 167.9L108.8 169.1L110.9 170.2L112.9 171.4L114.9 172.5L117 173.6L119 174.7L121 175.8L123.1 176.9L125.1 178L127.1 179L129.2 180.1L131.2 181.1L133.2 182.1L135.3 183.1L137.3 184.1L139.3 185L141.4 186L143.4 187L145.4 187.9L147.5 188.8L149.5 189.7L151.5 190.6L153.6 191.5L155.6 192.4L157.6 193.3L159.7 194.1L161.7 194.9L163.7 195.8L165.8 196.6L167.8 197.4L169.8 198.2L171.9 199L173.9 199.8L175.9 200.6L178 201.3L180 202.1L182 202.8L184.1 203.5L186.1 204.3L188.1 205L190.2 205.7L192.2 206.4L194.2 207L196.3 207.7L198.3 208.4L200.3 209L202.4 209.7L204.4 210.3L206.4 211L208.5 211.6L210.5 212.2L212.5 212.8L214.6 213.4L216.6 214L218.6 214.6L220.7 215.2L222.7 215.8L224.7 216.3L226.8 216.9L228.8 217.4L230.8 218L232.9 218.5L234.9 219L236.9 219.6L239 220.1L241 220.6L243 221.1L245.1 221.6L247.1 222.1L249.1 222.6L251.2 223L253.2 223.5L255.2 224L257.3 224.4L259.3 224.9L261.3 225.3L263.4 225.8L265.4 226.2L267.4 226.6L269.5 227.1L271.5 227.5L273.5 227.9L275.6 228.3L277.6 228.7L279.6 229.1L281.7 229.5L283.7 229.9L285.7 230.3L287.8 230.6L289.8 231L291.8 231.4L293.9 231.7L295.9 232.1L297.9 232.4L300 232.8L302 233.1L304 233.5L306.1 233.8L308.1 234.2L310.1 234.5L312.2 234.8L314.2 235.1L316.2 235.4L318.3 235.7L320.3 236.1L322.3 236.4L324.4 236.7L326.4 237L328.4 237.2L330.5 237.5L332.5 237.8L334.5 238.1L336.6 238.4L338.6 238.6L340.6 238.9L342.7 239.2L344.7 239.4L346.7 239.7L348.8 240L350.8 240.2L352.8 240.5L354.9 240.7L356.9 240.9L358.9 241.2L361 241.4L363 241.7L365 241.9L367.1 242.1L369.1 242.3L371.1 242.6L373.2 242.8L375.2 243L377.2 243.2L379.3 243.4L381.3 243.6L383.3 243.8L385.4 244L387.4 244.2L389.4 244.4L391.5 244.6L393.5 244.8L395.5 245L397.6 245.2L399.6 245.4L401.6 245.6L403.7 245.8L405.7 245.9L407.7 246.1L409.8 246.3L411.8 246.4L413.8 246.6L415.9 246.8L417.9 247L419.9 247.1L422 247.3L424 247.4L426 247.6L428.1 247.7L430.1 247.9L432.1 248L434.2 248.2L436.2 248.3L438.2 248.5L440.3 248.6L442.3 248.8L444.3 248.9L446.4 249L448.4 249.2L450.4 249.3L452.5 249.4L454.5 249.6L456.5 249.7L458.6 249.8L460.6 250L462.6 250.1L464.7 250.2L466.7 250.3L468.7 250.4L470.8 250.6L472.8 250.7L474.8 250.8L476.9 250.9L478.9 251L480.9 251.1L483 251.2L485 251.3L487 251.5L489.1 251.6L491.1 251.7L493.1 251.8L495.2 251.9L497.2 252L499.2 252.1L501.3 252.2L503.3 252.3L505.3 252.3L507.4 252.4L509.4 252.5L511.4 252.6L513.5 252.7L515.5 252.8L517.5 252.9L519.6 253L521.6 253.1L523.6 253.1L525.7 253.2L527.7 253.3L529.7 253.4L531.8 253.5L533.8 253.5L535.8 253.6L537.9 253.7L539.9 253.8L541.9 253.9L544 253.9L546 254" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Rao’s F against Wilks’ lambda for this design (6 outcomes, 35 hypothesis degrees of freedom, 66 error degrees of freedom), from the MANOVA tool’s own multivariateStats. The printed F of 21.94 is met at the table’s lambda of 2.05 x 10-7. The 0.011 quoted in the running text would give F = 2.01.</figcaption></figure>
<!-- /fig:wilks -->

At the table's lambda of 2.05 x 10-7 the tool gives F = 21.9397, which is the printed 21.94. At the 0.011 quoted in the running text it gives **F = 2.01**, which would not be significant at all. The two numbers differ by nearly five orders of magnitude and only one of them is consistent with the rest of the table. Table 1's first function also carries lambda 0.000000205, so two tables agree with each other and the sentence disagrees with both. Nor is 0.011 a residual lambda for the later functions: with the spectrum recovered below, the lambda for functions 2 to 6 is 6.5 x 10-5 and for functions 3 to 6 it is 4.0 x 10-3, so 0.011 is not any of the sequential tests either.

**Step 4: the four statistics recover the six canonical correlations.** The four statistics are four functions of the six eigenvalues of E-1H: Roy's root *is* the largest eigenvalue, the Hotelling-Lawley trace is their sum, Pillai's trace is the sum of λ/(1 + λ), and Wilks' lambda is the product of 1/(1 + λ). Four equations for six unknowns is short by two, so we closed the system with the smallest assumption we could: that the three smallest eigenvalues are equal. A Newton solve then matches all four printed statistics to machine precision and gives

**316.32, 60.37, 9.94, 1.84, 1.84, 1.84**

which are canonical correlations of **0.9984, 0.9918, 0.9532, 0.8049, 0.8049, 0.8049**. The assumption only affects the last three; the first two are forced. Figure 2 shows why: matching Pillai and Hotelling-Lawley exactly for each assumed second eigenvalue, and then comparing Wilks, leaves a single steep crossing.

<!-- fig:spectrum -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Fitting Pillai and Hotelling-Lawley exactly for each assumed second eigenvalue leaves Wilks as a test. It is matched at one value, 60.37." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The second eigenvalue is pinned by the fourth statistic</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The second eigenvalue is pinned by the fourth statistic</text><line x1="58" x2="546" y1="206.6" y2="206.6" style="stroke:var(--line)"/><text x="52" y="210.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="135" y2="135" style="stroke:var(--line)"/><text x="52" y="139" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--line)"/><text x="52" y="67.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="166.4" x2="166.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="166.4" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="274.9" x2="274.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="274.9" y="251" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="491.8" x2="491.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="491.8" y="251" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">assumed second eigenvalue</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">log10 (fitted Wilks ÷ printed Wilks)</text><line x1="58" x2="546" y1="206.6" y2="206.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="201.6" text-anchor="end" style="fill:var(--muted)">printed Wilks’ lambda</text><line x1="276.9" x2="276.9" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="280.9" y="44" text-anchor="start" style="fill:var(--muted)">60.37</text><path d="M58 218L66.1 219L74.3 219.9L82.4 220.7L90.5 221.4L98.7 221.9L106.8 222.4L114.9 222.7L123.1 223L131.2 223.1L139.3 223.2L147.5 223.2L155.6 223L163.7 222.8L171.9 222.5L180 222.1L188.1 221.6L196.3 221L204.4 220.3L212.5 219.4L220.7 218.5L228.8 217.4L236.9 216.1L245.1 214.6L253.2 213L261.3 211.1L269.5 208.9L277.6 206.4L285.7 203.5L293.9 200L302 195.8L310.1 182.9L318.3 164.1L326.4 150.2L334.5 132.5L342.7 99.1L350.8 87.2L358.9 51.2L367.1 42.8L375.2 43.4L383.3 43.9L391.5 44.4L399.6 45L407.7 45.6L415.9 46.2L424 46.5L432.1 47.1L440.3 47.7L448.4 48.5L456.5 48.6L464.7 49.2L472.8 50L480.9 50.1L489.1 51.2L497.2 51.1L505.3 51.4L513.5 52.1L521.6 52.5L529.7 53L537.9 53.3L546 54" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Three of the four printed statistics are matched exactly for any assumed second eigenvalue; the fourth is not. Forcing Pillai’s trace and the Hotelling-Lawley trace to their printed values and then comparing Wilks’ lambda leaves a single crossing, at a second eigenvalue of 60.37 (canonical correlation 0.9918). The curve is steep, so the spectrum is identified, not merely fitted.</figcaption></figure>
<!-- /fig:spectrum -->

So the table silently reports a first discriminant function that reproduces the country grouping almost perfectly, and a second one that is nearly as good. The largest eigenvalue carries 80.7 % of the Hotelling-Lawley trace and the first two carry 96.1 %, which is why Roy's F (596) and Pillai's F (7.81) are so far apart: Roy reads the dominant direction only, Pillai averages all six.

**What the recovered design means for reading the result.** Pillai's trace is 4.8327 out of a maximum of *s* = min(*p*, *q*) = 6, so the tool's partial eta-squared for the multivariate effect is 4.8327/6 = **0.805**. That is a very large effect, but with 35 hypothesis degrees of freedom fitted to 102 cases and 66 left over, near-perfect separation is close to automatic: the model has one free group contrast for every three cities. The honest reading of this table is not that national models explain 80 % of urban smartness; it is that 36 groups will separate 102 points on six measures almost whatever the numbers are. The *p* value is not the quantity to look at here, and the recovered canonical correlations are what tell you so.

## How we made the graphs

`scripts/blog-figures/manova-four-statistics-recover-the-unstated-design.mjs` imports `multivariateStats` from `src/lib/sci/manova-calculator.ts` — the function the MANOVA tool uses to turn eigenvalues into Pillai, Wilks, Hotelling-Lawley and Roy with their F values, degrees of freedom, *p* values and partial eta-squared. The script never hand-codes a formula.

Figure 1 sweeps Wilks' lambda from 10-8 to 1, building for each value a spectrum of six equal eigenvalues whose product of 1/(1 + λ) is that lambda, and reads the F the tool returns; because Rao's F depends on lambda alone, the equal-eigenvalue construction is a device for reaching a chosen lambda and not an assumption about the data. Figure 2 fixes the largest eigenvalue at Roy's printed root, fixes a trial second eigenvalue, solves the remaining two unknowns (the third eigenvalue and a common value for the last three) so that Pillai's trace and the Hotelling-Lawley trace hit their printed values exactly, and plots how far the resulting Wilks' lambda is from the printed one. The Newton solve, the eigenvalue set and all four F values are printed to the console when the script runs.

Inputs: the four statistics, the four F values, the four degree-of-freedom pairs, the sample size and the number of dimensions all come from the paper. The design (*p* = 6, *q* = 35, *v* = 66) is **recovered** from the printed degrees of freedom, not stated by the paper. The equality of the three smallest eigenvalues is **our assumption**, needed only because four printed numbers cannot fix six.

## How we test the maths

`tests/sci-tools/manova-calculator.mjs` is new with this article and pins the tool's multivariate statistics to closed forms rather than to printed decimals:

- With one hypothesis degree of freedom there is a single non-zero eigenvalue, so Pillai's trace must equal 1 − Wilks' lambda exactly, the Hotelling-Lawley trace must equal Roy's root exactly, and all four F values must be identical. The check builds a random-looking spectrum with *q* = 1 and asserts all four identities to one part in 1012.
- Hotelling's two-sample T2 is the *q* = 1 case: for *p* outcomes and error degrees of freedom *v*, F = λ (*v* − *p* + 1)/*p* with degrees of freedom *p* and *v* − *p* + 1. The check asserts the tool returns that closed form.
- Wilks' lambda for *p* = 2: Rao's *t* exponent is exactly 2, so F = (1 − √λ)/√λ x (*v* − 1)/2 on 2*q* and 2(*v* − 1) degrees of freedom. The check pins the tool to that algebraic form, which is the standard exact result.
- The paper's own four rows: the checks assert the tool returns 7.8070, 21.9397 and 596.4940 for the printed Pillai, Wilks and Roy values at *p* = 6, *q* = 35, *v* = 66, and that the Wilks degrees of freedom come out as 210 and 370.02.

`node tests/sci.mjs` runs every per-tool file on every change.

## Check it yourself

The MANOVA tool takes data, not statistics, so here is a small table that shows the identities the audit above rests on. Paste it into the tool and you can watch all four tests collapse onto one number when there are two groups.

1. Open the MANOVA calculator and choose **My own data**.
2. Paste these 12 rows (tab or comma separated):

```
group,maths,reading
A,52,61
A,55,58
A,49,63
A,58,66
A,51,57
A,54,62
B,63,70
B,66,67
B,61,74
B,69,72
B,64,66
B,67,71
```

3. Set **Factor A (group)** to `group`, leave **Factor B (optional)** as none, and tick `maths` and `reading` as the outcomes.
4. Read the **Multivariate tests** table. With two groups there is one hypothesis degree of freedom, so you will see Pillai's trace **0.8570**, Wilks' lambda **0.1430**, Hotelling-Lawley **5.9937** and Roy's greatest root **5.9937** — and one F, **26.9715** on 2 and 9 degrees of freedom, *p* = 0.000158, in all four rows. Pillai is exactly 1 − Wilks, and Hotelling-Lawley is exactly Roy, because there is only one eigenvalue to summarise.
5. Open **Show the method** to see the formulas, including Rao's F for Wilks' lambda and McKeon's F for the Hotelling-Lawley trace — the two that matter in the audit above.
6. Note what the tool will *not* do: it refuses a grouping column with more than 12 levels, so the paper's 36-country design cannot be entered as data. The statistics behind it still can be checked, as we did, because `multivariateStats` takes any *p*, *q* and *v*.

## What researchers can use it for

- **Audit a multivariate table before citing it.** If a paper prints a statistic, an F and a pair of degrees of freedom, all three must agree. [[manova-calculator]] gives you the formulas and the F tail probability for the design, and a mismatch tells you which cell was retyped.
- **Recover a design from degrees of freedom.** *pq*, max(*p*, *q*) and Rao's second degrees of freedom between them fix the number of outcomes, the number of groups and the sample size. That is how to read a table whose method section is thin.
- **Decide whether an effect size is informative.** Partial eta-squared from Pillai's trace is V/*s*, and comparing the hypothesis degrees of freedom with the sample size tells you how much of that is capacity rather than signal. [[anova-calculator]] does the same for a single outcome.
- **Convert a reported statistic into the other three.** With one hypothesis degree of freedom they are one number four ways; with more, a published pair constrains the rest, which is useful when a reviewer asks for a statistic the authors did not print.
- **Check an F tail probability independently.** [[distribution-explorer]] gives the F distribution for any pair of degrees of freedom, including fractional ones, which is what Rao's and McKeon's approximations need.

## The fine print

This is a recomputation from numbers printed in the paper, not a reanalysis of the cities: we do not have the data, and nothing here is a claim about any city, country or policy. Everything about the design (6 outcomes, 36 groups, 66 error degrees of freedom, 102 cases) is **inferred** from the printed degrees of freedom; the paper states only the 102 cities and the six dimensions. The eigenvalue spectrum is recovered under the stated assumption that the three smallest eigenvalues are equal, which affects only those three. The decimal commas on the published page are read as decimal points throughout. The Hotelling-Lawley difference is a difference of approximation, not an error. For the paper's own conclusions, read the paper.
