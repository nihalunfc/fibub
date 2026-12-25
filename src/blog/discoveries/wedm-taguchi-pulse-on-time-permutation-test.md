---
title: "WEDM of an AZ61-ZrC composite: only pulse-on time survives a permutation test"
summary: "A 2024 Taguchi study of wire EDM reports no statistically significant factor, because its ANOVA has three error degrees of freedom. Re-testing the same sixteen runs by exact permutation finds one effect that is decisive and none that is marginal."
tools: [bootstrap-permutation, yield-trial-anova, hypothesis-tests, experiment-design, effect-size-converter]
updated: 2026-11-30
sources:
  - "Rajendiran, P. and Vinayagam, M. (2024), Optimization of input parameters on WEDM of AZ61-15wt.% ZrC composites via Taguchi technique for sustainability in transportation sectors, E3S Web of Conferences 552: 01040, doi:10.1051/e3sconf/202455201040. Licence CC BY 4.0, from the line printed on the article PDF (\"This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0\") and confirmed on Crossref (licence start 2024-07-23, version of record). Checked 2026-11-30. No Crossref update-to record, so the paper is neither retracted nor corrected."
  - "Values used here: the paper's Table 1 (sixteen runs with current, pulse-on time, wire feed rate, pulse-off time, material removal rate and surface roughness), and its Tables 2 to 7 (signal-to-noise ratios, mean responses and the two ANOVA tables) for the audit. Nothing else from the paper is used as a number."
  - "Taguchi signal-to-noise ratios in the standard forms: larger-the-better -10 log10(mean 1/y^2) and smaller-the-better -10 log10(mean y^2)."
  - "Permutation tests and bootstrap intervals follow scipy.stats.permutation_test and scipy.stats.bootstrap; the tool's values are pinned against SciPy in fibub's tests."
paper:
  title: "Optimization of input parameters on WEDM of AZ61-15wt.% ZrC composites via Taguchi technique for sustainability in transportation sectors"
  authors: "Rajendiran P, Vinayagam M"
  journal: "E3S Web of Conferences"
  year: 2024
  doi: "10.1051/e3sconf/202455201040"
  url: "https://doi.org/10.1051/e3sconf/202455201040"
  licence: "CC BY 4.0"
  reviewed: true
---

A Taguchi experiment is a wonderful way to learn a lot from few runs, and a hard way to learn whether what you found is real. Pack four factors at four levels each into sixteen runs and every degree of freedom is spoken for: twelve go to the factors, three are left for error, and the F-tests that follow have almost no power. A 2024 study of **wire electrical discharge machining** (WEDM) of a magnesium AZ61 composite reinforced with 15 wt.% zirconium carbide is a clean example: its ANOVA tables report p-values of 0.095, 0.487, 0.574, 0.787 and worse, so on the usual reading nothing in the experiment is significant, yet the paper draws conclusions about which factor matters most. This article first checks the paper's arithmetic with fibub's tools — all of it reproduces — and then re-tests the same sixteen runs with the exact permutation tests in the [[bootstrap-permutation]] tool, which need no error degrees of freedom at all. For the classical route, [[yield-trial-anova]] does the full analysis of variance and [[experiment-design]] shows what a design of this size can and cannot detect.

## The paper in brief

The authors machined an AZ61-15 wt.% ZrC composite on a wire EDM machine and varied four settings: **current** (4, 8, 12, 16 A), **pulse-on time** T-ON (100, 110, 120, 130 µs), **wire feed rate** WFR (3, 6, 9, 12 in the units printed) and **pulse-off time** T-OFF (30, 40, 50, 60 µs). Sixteen runs were laid out as a Taguchi L16 array, and two responses were measured: **material removal rate** (MRR) and **surface roughness** Ra. Table 1 prints all sixteen runs with both responses, which is what makes everything below possible.

The paper then reports the usual Taguchi analysis: signal-to-noise ratios by level (Tables 2 and 4), mean responses by level (Tables 3 and 5) and two ANOVA tables (Tables 6 and 7). Its conclusions are that **current** has the largest influence on material removal rate (24.79 % of the variation, ranked first) and **pulse-on time** on surface roughness (74.98 %, ranked first), and that the best settings are those with the highest signal-to-noise ratio at each level. Every p-value in both ANOVA tables is above 0.05; the smallest is 0.095, for pulse-on time acting on roughness.

## Checked with the tools

### Step 1: the paper's arithmetic reproduces, nearly to the last digit

Table 1 over-determines Tables 2 to 7: everything in those five tables is a function of the sixteen printed response values. We recomputed all of it.

- **All 32 signal-to-noise level averages** reproduce. With one observation per run, larger-the-better gives 20 log₁₀(y) and smaller-the-better −20 log₁₀(y) for each run, averaged over the four runs at each level. For example the four runs at T-ON = 100 µs have Ra of 1.1487, 1.8545, 1.4414 and 1.5318 µm, whose smaller-the-better S/N values average **−3.362 dB**, the paper's Table 4 value exactly. Every delta and every rank matches.
- **All 32 mean responses** reproduce (Tables 3 and 5), to the four decimals the paper prints.
- **Both ANOVA tables reproduce.** For material removal rate: total sum of squares 0.044470, current 0.011027, pulse-on time 0.003140, wire feed rate 0.014548, pulse-off time 0.001809, error 0.013946 — every entry as printed, with error mean square 0.004649 and F for current 0.79. For roughness: total 5.5010, current 0.2650, pulse-on 4.1249, wire feed 0.2211, pulse-off 0.1581, error 0.7319, and F for pulse-on 5.64.

Two small things come out of the audit. First, the paper **truncates** its percentage contributions rather than rounding them: 24.796 is printed 24.79, 4.8175 as 4.81, 4.0198 as 4.01. Seven of the eight match truncation exactly. The eighth, pulse-off time on material removal rate, is printed **4.04 %** where the data give **4.068 %** — a single slipped cell, worth 0.03 of a percentage point and nothing more. Second, the two tables for roughness disagree on second place: ranked by signal-to-noise delta, current (1.531 dB) comes second and wire feed rate (1.299 dB) third, while ranked by the delta of the raw means, wire feed rate (0.3224 µm) comes second and current (0.3177 µm) third. The paper prints both rankings, in Tables 4 and 5, and they contradict each other because the two quantities are almost tied. Neither difference is large enough to act on, which is really the point of what follows.

So this is a paper whose numbers can be trusted. The question is what they support.

### Step 2: three error degrees of freedom buy almost nothing

With four factors at four levels in sixteen runs and no replication, the error term has 3 degrees of freedom. Its mean square is an average of three numbers, so the F-tests are very noisy. For roughness, pulse-on time takes 74.98 % of the total variation and still only reaches F = 5.64 with 3 and 3 degrees of freedom, p = 0.095. A factor that explains three quarters of everything is declared not significant. That is not a result about machining; it is a result about the design.

### Step 3: the same data, tested by exact permutation

A permutation test asks a different and simpler question. Take the four runs made at one level of one factor. Their mean roughness differs from the mean of the other twelve runs by some amount. Now consider **every** way of choosing four of the sixteen runs — there are exactly C(16,4) = **1,820** — and see how often a gap that large or larger turns up by chance. No error mean square, no degrees of freedom, no normality assumption; just counting. Because 1,820 arrangements fit easily inside the tool's resampling budget, the answer is **exact**, not simulated.

For the four runs at T-ON = 100 µs, mean roughness is **1.494 µm** against **2.604 µm** for the other twelve, a gap of **−1.110 µm**. Only 2 of the 1,820 splits give a gap that extreme in either direction, so the two-sided p is **2/1820 = 0.0011**.

<!-- fig:perm -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The exact permutation distribution of the difference in mean surface roughness between any four of the sixteen runs and the other twelve. The observed value for the four runs at 100 microseconds pulse-on time, minus 1.110 micrometres, sits in the far tail." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>All 1,820 ways to split the runs: the roughness gap</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">All 1,820 ways to split the runs: the roughness gap</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="193" y2="193" style="stroke:var(--line)"/><text x="52" y="197" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="152" y2="152" style="stroke:var(--line)"/><text x="52" y="156" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="111" y2="111" style="stroke:var(--line)"/><text x="52" y="115" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="70" y2="70" style="stroke:var(--line)"/><text x="52" y="74" text-anchor="end" style="fill:var(--muted)">100</text><line x1="127.7" x2="127.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="127.7" y="251" text-anchor="middle" style="fill:var(--muted)">-1</text><line x1="214.9" x2="214.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="214.9" y="251" text-anchor="middle" style="fill:var(--muted)">-0.5</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="389.1" x2="389.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="389.1" y="251" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="476.3" x2="476.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="476.3" y="251" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Mean Ra of four runs − mean Ra of the other twelve (µm)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Number of splits</text><line x1="108.5" x2="108.5" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="112.5" y="44" text-anchor="start" style="fill:var(--muted)">the four 100 µs runs: −1.110</text><path d="M58 234L66.7 234L66.7 234L75.4 234L75.4 234L84.1 234L84.1 234L92.9 234L92.9 234L101.6 234L101.6 232.4L110.3 232.4L110.3 232.4L119 232.4L119 234L127.7 234L127.7 229.1L136.4 229.1L136.4 229.1L145.1 229.1L145.1 230.7L153.9 230.7L153.9 217.6L162.6 217.6L162.6 219.2L171.3 219.2L171.3 217.6L180 217.6L180 194.6L188.7 194.6L188.7 206.1L197.4 206.1L197.4 186.5L206.1 186.5L206.1 161.9L214.9 161.9L214.9 178.3L223.6 178.3L223.6 135.6L232.3 135.6L232.3 135.6L241 135.6L241 145.5L249.7 145.5L249.7 91.4L258.4 91.4L258.4 114.3L267.1 114.3L267.1 93L275.9 93L275.9 55.3L284.6 55.3L284.6 101.2L293.3 101.2L293.3 60.2L302 60.2L302 60.2L310.7 60.2L310.7 104.5L319.4 104.5L319.4 53.6L328.1 53.6L328.1 102.8L336.9 102.8L336.9 109.4L345.6 109.4L345.6 75L354.3 75L354.3 134L363 134L363 125.8L371.7 125.8L371.7 127.4L380.4 127.4L380.4 176.6L389.1 176.6L389.1 173.3L397.9 173.3L397.9 188.1L406.6 188.1L406.6 196.3L415.3 196.3L415.3 194.6L424 194.6L424 212.7L432.7 212.7L432.7 219.2L441.4 219.2L441.4 222.5L450.1 222.5L450.1 232.4L458.9 232.4L458.9 234L467.6 234L467.6 234L476.3 234L476.3 234L485 234L485 234L493.7 234L493.7 234L502.4 234L502.4 234L511.1 234L511.1 234L519.9 234L519.9 234L528.6 234L528.6 234L537.3 234L537.3 234L546 234" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The exact permutation distribution: the difference in mean surface roughness between four of the paper’s sixteen runs and the other twelve, over all 1,820 ways of choosing the four. The observed gap for the four runs machined at 100 µs pulse-on time is far out in the tail, giving a two-sided p of 0.0011.</figcaption></figure>
<!-- /fig:perm -->

That contrast was chosen because it looked the largest, so it must be corrected for having looked. There are sixteen such contrasts per response (four levels of each of four factors). Multiplying by sixteen, the Bonferroni-adjusted p is **0.018**, still comfortably below 0.05. Short pulses give smoother surfaces, and the data say so decisively.

Nothing else does. Figure 2 shows the exact p-value of all sixteen contrasts for each response:

<!-- fig:pvals -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Exact two-sided p-values for all sixteen factor-level contrasts on each response. Only the pulse-on-time contrasts on surface roughness fall below the Bonferroni line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Exact p-value of every factor-level contrast</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Exact p-value of every factor-level contrast</text><line x1="58" x2="546" y1="255.4" y2="255.4" style="stroke:var(--line)"/><text x="52" y="259.4" text-anchor="end" style="fill:var(--muted)">0.001</text><line x1="58" x2="546" y1="189.1" y2="189.1" style="stroke:var(--line)"/><text x="52" y="193.1" text-anchor="end" style="fill:var(--muted)">0.01</text><line x1="58" x2="546" y1="122.9" y2="122.9" style="stroke:var(--line)"/><text x="52" y="126.9" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="56.6" y2="56.6" style="stroke:var(--line)"/><text x="52" y="60.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="73.3" x2="73.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="73.3" y="279" text-anchor="middle" style="fill:var(--muted)">I</text><line x1="195.3" x2="195.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="195.3" y="279" text-anchor="middle" style="fill:var(--muted)">T-ON</text><line x1="317.3" x2="317.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="317.3" y="279" text-anchor="middle" style="fill:var(--muted)">WFR</text><line x1="439.3" x2="439.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="439.3" y="279" text-anchor="middle" style="fill:var(--muted)">T-OFF</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Contrast (four levels of I, T-ON, WFR, T-OFF in turn)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Two-sided p (log scale)</text><line x1="58" x2="546" y1="142.8" y2="142.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="137.8" text-anchor="end" style="fill:var(--muted)">p = 0.05</text><line x1="58" x2="546" y1="222.6" y2="222.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="217.6" text-anchor="end" style="fill:var(--muted)">Bonferroni, 16 tests</text><circle cx="73.3" cy="81.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="103.8" cy="66.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="134.3" cy="66.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="164.8" cy="56.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="195.3" cy="252.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="225.8" cy="148" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="256.3" cy="88.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="286.8" cy="60.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="317.3" cy="71.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="347.8" cy="61.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="378.3" cy="75.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="408.8" cy="57" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="439.3" cy="72.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="469.8" cy="64.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="500.3" cy="57.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="530.8" cy="64.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="73.3" cy="95.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="103.8" cy="59" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="134.3" cy="133" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="164.8" cy="71.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="195.3" cy="77" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="225.8" cy="84.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="256.3" cy="60.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="286.8" cy="58.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="317.3" cy="120.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="347.8" cy="100.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="378.3" cy="80.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="408.8" cy="99.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="439.3" cy="68.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="469.8" cy="77" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="500.3" cy="61.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="530.8" cy="57" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Surface roughness Ra</text><circle cx="233" cy="36" r="4" style="fill:var(--c-tools)"/><text x="244" y="40" style="fill:var(--muted)">Material removal rate</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Exact two-sided p-values for all sixteen factor-level contrasts, for each response. Only pulse-on time acting on surface roughness clears the Bonferroni line for sixteen tests; nothing acting on material removal rate even reaches p = 0.05.</figcaption></figure>
<!-- /fig:pvals -->

| Response | Strongest contrast | Difference | Exact p | p × 16 |
|---|---|---|---|---|
| Roughness Ra | T-ON = 100 µs vs the rest | −1.110 µm | 0.0011 | 0.018 |
| Roughness Ra | T-ON = 110 µs vs the rest | +0.683 µm | 0.042 | 0.67 |
| Material removal | current = 12 A vs the rest | +0.0569 | 0.070 | 1.0 |
| Material removal | WFR = 3 vs the rest | −0.0524 | 0.109 | 1.0 |

The bootstrap says the same thing with an interval instead of a p-value. Resampling the four short-pulse runs and the twelve others 9,999 times gives a 95 % BCa interval for the roughness gap of **−1.43 to −0.80 µm**: large, and nowhere near zero.

For material removal rate, the strongest signal in the whole experiment is current at 12 A, worth +0.057 in the paper's units with an exact p of **0.070** — suggestive, not established, and gone after any correction for the fifteen other contrasts that were looked at. This agrees with the ANOVA (F = 0.79, p = 0.574 for current), but it is a more useful agreement, because the permutation test is not relying on 3 error degrees of freedom to get there. **Sixteen unreplicated runs are not enough to pin down what drives material removal rate in this system**, and that is worth stating plainly rather than reporting a rank order.

### Step 4: is there a trade-off between the two responses?

Papers of this kind usually assume you must trade material removal against surface finish. Over these sixteen runs the Pearson correlation between MRR and Ra is **+0.293** — the wrong sign for a trade-off, and not distinguishable from zero: a permutation test on the pairing gives p = **0.27**, Spearman's correlation is +0.206 with p = 0.44, and the bootstrap BCa interval for the Pearson value runs from **−0.25 to +0.74**. Sixteen points simply cannot resolve a correlation. So the paper's two optimum settings are allowed to be independent, which is good news for it: the settings that machine fastest need not be the ones that finish worst.

| Check | Paper says | Tool gives |
|---|---|---|
| S/N for Ra, T-ON level 1 | −3.362 dB | −3.362 dB |
| Mean Ra, T-ON level 1 | 1.494 µm | 1.4941 µm |
| ANOVA, Ra: T-ON sum of squares | 4.1249 | 4.124879 |
| ANOVA, Ra: T-ON F and p | 5.64, 0.095 | 5.636 (3, 3 df) |
| ANOVA, MRR: T-OFF contribution | 4.04 % | 4.068 % |
| Ra: effect of T-ON = 100 µs | not significant (p = 0.095) | exact p = 0.0011; 0.018 after Bonferroni |
| MRR: effect of current | ranked first, 24.79 % | strongest contrast exact p = 0.070 |
| MRR against Ra | no correlation reported | r = +0.293, p = 0.27, BCa −0.25 to +0.74 |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/wedm-taguchi-pulse-on-time-permutation-test.mjs` in fibub's public code. It calls four functions from `src/lib/sci/resample.ts`, the maths behind the [[bootstrap-permutation]] tool: `statistic()` for the difference in means and the two correlations, `permutation()` for the tests (which switches to exact enumeration when every arrangement fits, as it does here), `bootstrap()` for the percentile and BCa intervals, and `histogram()` for the null distribution drawn in Figure 1.

Where every input came from:

- **The sixteen runs** are the paper's Table 1, transcribed as printed, including the factor levels. They are the only data used.
- **The S/N, mean-response and ANOVA checks** are recomputed from those sixteen rows and compared with the paper's Tables 2 to 7.
- **The permutation and bootstrap results** use a fixed seed (20261130), so they are reproducible; the permutation tests on group means are exact, so the seed does not affect them at all.
- **The Bonferroni factor of 16** is **our choice**: four levels of four factors per response. The paper does no multiplicity correction, and a different family of tests would give a different factor.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/bootstrap-permutation.mjs` on every change to fibub, pinning the resampling code against SciPy rather than against our own arithmetic:

- a two-group permutation test on small samples must be recognised as exact and must give the p-value `scipy.stats.permutation_test` gives with `permutation_type='independent'`;
- bootstrap percentile and BCa limits must match `scipy.stats.bootstrap` with the same resamples, including the bias-correction z₀ and the jackknife acceleration;
- the seeded generator must give the same resamples every run, and a Monte Carlo p-value must use the (count + 1)/(B + 1) rule.

New with this article, in the same file:

- the paper's four short-pulse roughness values against the other twelve must give a difference of −1.1099833 µm, an **exact** test over 1,820 arrangements, and a two-sided p of exactly 2/1820 = 0.00109890;
- the same split's bootstrap BCa interval, with seed 20261130 and 9,999 resamples, must be −1.43196 to −0.79803 µm;
- the strongest material-removal contrast (current at 12 A) must give +0.05691667 with exact p = 128/1820 = 0.07032967;
- the Pearson correlation between the sixteen MRR and Ra values must be 0.2933471 and Spearman's 0.2060339, with a bootstrap BCa interval of −0.24528 to 0.73887;
- the smaller-the-better signal-to-noise average for the four runs at T-ON = 100 µs must be −3.36210 dB, and the roughness sums of squares must be 4.124879 for pulse-on time against a total of 5.500985, reproducing the paper's Table 7.

## Check it yourself

On the [[bootstrap-permutation]] tool page:

1. In *Estimate*, choose **Difference in means**. The hint under the box changes to say the tool wants two columns: one per group, or a column of group names next to the values. We use the second form.
2. In the data box, paste a header line `group,Ra` and then the sixteen roughness values with the pulse-on-time group they came from: `short,1.1487`, `short,1.8545`, `short,1.4414`, `short,1.5318`, then `rest,2.2438`, `rest,2.6914`, `rest,2.3756`, `rest,2.8315`, `rest,2.6155`, `rest,2.4287`, `rest,2.8059`, `rest,2.7642`, `rest,2.6984`, `rest,3.4754`, `rest,2.3159`, `rest,2.0027`.
3. Leave *Resamples* on **9999**, set *Seed* to **20261130**, *Confidence level* to **95 %** and *Permutation test* to **Two-sided**.
4. The headline line reads **−1.1100, 95 % BCa CI −1.4320 to −0.7980**. The *Bootstrap standard error* is **0.1620** and the percentile interval **−1.4248 to −0.7893**.
5. The permutation block reports **p-value 0.0011**, *Arrangements* **1,820 (all of them: exact)** and *What is shuffled* **group labels shuffled**. That is Figure 1 of this article.
6. To see the negative result, replace the numbers with the material removal rates, `high,0.184`, `high,0.224`, `high,0.153`, `high,0.189` for the four runs at 12 A and `rest,…` for the other twelve (0.053, 0.184, 0.062, 0.170, 0.185, 0.088, 0.213, 0.085, 0.089, 0.171, 0.139, 0.128). The difference is **+0.0569** and the exact p is **0.0703**.
7. For the correlation, switch *Estimate* to **Pearson correlation r** and paste two columns, MRR and Ra, one row per run: r is **0.2933** with a BCa interval of **−0.2453 to 0.7389** and a permutation p of about **0.27**.
8. For the classical analysis of the same table, [[yield-trial-anova]] takes the sixteen runs as a factorial layout and prints the sums of squares and F-tests the paper reports.

## What researchers can use it for

- **Re-test a small factorial design without trusting its error term.** Any Taguchi or fractional-factorial table with the raw runs printed can be re-analysed contrast by contrast with exact permutation tests, which is the honest way to read a design that leaves 3 error degrees of freedom.
- **Decide before you machine how many runs you need.** [[experiment-design]] turns an expected effect size into a run count; for a difference of a tenth of the roughness range, sixteen unreplicated runs are nowhere near enough.
- **Put an interval on an effect, not a rank.** A rank order of factors hides how close second and third place are. Here two rankings in the same paper disagree because two deltas differ by 1.5 %.
- **Check a published S/N table in minutes.** With one observation per run the signal-to-noise ratio is just ±20 log₁₀ of the response, so the whole table follows from the raw data, and so do the ANOVA sums of squares.
- **Test a claimed trade-off between two responses** with a permutation test on the correlation, and report the bootstrap interval. With sixteen runs the interval will usually include zero, which is itself the finding. [[effect-size-converter]] helps put such a correlation on the same footing as a reported F or t.

## The fine print

- The permutation tests here compare **one level against the other three combined**. That is not the same hypothesis as the ANOVA's omnibus F-test, which asks whether all four level means are equal. Both are legitimate; the contrast test has more power when one level stands out, which is the case for pulse-on time.
- The strongest contrast was identified after looking at the data, so its p-value needs the multiplicity correction we applied. The Bonferroni factor of 16 is a choice, not a rule.
- An L16 array confounds interactions with main effects. If current and pulse-on time interact, part of what we attribute to pulse-on time may belong to the interaction, and sixteen runs cannot separate them.
- We assume one observation per run, as the paper's tables imply. If each printed value is a mean of replicates, the signal-to-noise formulas and the error term would both change, and the paper does not say.
- The wire feed rate units are printed as m/min in one place and the values are 3 to 12, which is unusually high for wire EDM; we treat the levels as labels and never use them as physical quantities.
- None of this contradicts the paper's engineering conclusion that short pulses give a smoother surface. It strengthens it, and it withdraws support from the ordering of the factors on material removal rate.
