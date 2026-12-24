---
title: "Dustier quasars have faster-moving black holes, a possible sign of recoil: the 0.13 correlation checked"
summary: "In about 100,000 quasars, dust and black hole speed rise together (r = 0.13). The link is real, but line width could explain it, and the 50 % merger share is loose."
tools: [correlation-matrix, regression-workbench]
updated: 2026-12-24
published: 2026-12-25
sources:
  - "Bécsy, B., Raffai, P., Haiman, Z., Budai, A. and Frei, Z. (2026), Statistical evidence for massive black hole recoils in active galactic nuclei, Monthly Notices of the Royal Astronomical Society 550 (4), stag1367. Licence CC BY, checked on the publisher's page (rights link marked CC BY), 2026-12-24. Values used: sample sizes 104,688 (Hβ), 58,090 ([O III]), 62,978 ([O II]) and 41,937 (Ca II); correlations of redness with speed 0.118 (Spearman) and 0.133 (Pearson); null tests −0.0028, −0.0035 and −0.107; correlations of speed with line width 0.327 and 0.334; predicted Pearson values 0.28, 0.13 and 0.03 from Raffai et al. (2016); cuts at 45 and 2,700 km/s; the share of about 50 % and the merger rate."
  - "Press coverage: ScienceDaily, 22 December 2026, on supermassive black holes moving through galaxies."
  - "Not from the paper: the Hβ line's vacuum wavelength of 4,862.7 ångström, the Julian year and the parsec."
  - "Our assumptions: the partial correlation is a straight-line adjustment; the made-up quasar populations have bell-shaped speeds and redness. The table in Check it yourself is made up."
paper:
  title: "Statistical evidence for massive black hole recoils in active galactic nuclei"
  authors: "Bécsy B, Raffai P, Haiman Z, Budai A, Frei Z"
  journal: "Monthly Notices of the Royal Astronomical Society"
  year: 2026
  doi: "10.1093/mnras/stag1367"
  url: "https://academic.oup.com/mnras/article/550/4/stag1367/8739452"
  licence: "CC BY 4.0"
  reviewed: true
---

When two giant black holes merge, gravitational waves can carry off more momentum on one side than the other, and the merged black hole **recoils**. It can leave its galaxy's centre at hundreds or thousands of kilometres per second. A new study looks for this in about 100,000 **quasars** (galaxies whose central black hole is feeding and shining), and finds that dustier quasars tend to have faster-moving black holes. The correlation is small, **r = 0.13**. We asked what a number that size can and cannot say, using the [[correlation-matrix]] and the [[regression-workbench]]. For the waves from the merger itself, see [[gw-chirp]].

## The paper in brief

- **The idea.** A recently merged galaxy is still dusty, and its black hole is still moving. So dust and speed should go together.
- **The speed.** Gas close to the black hole moves with it and gives broad spectral lines. Gas further out gives narrow lines at the galaxy's own speed. The shift between the two is the black hole's speed along our line of sight.
- **The dust.** Dust reddens light, so the team compares each quasar's colour with others at the same redshift.
- **The result.** For 104,688 quasars with a broad Hβ line, redness rises with speed: **0.133** (Pearson) or **0.118** (Spearman, which uses ranks).
- **The reading.** An earlier model by some of the same authors predicts 0.28 if every quasar is recoiling. The ratio suggests that **roughly 50 %** may have had a recent merger. The authors call this highly uncertain, and list other possible causes such as winds and viewing angle.

## Checked with the tools

These are **our calculations** from the paper's printed values, plus made-up quasar samples. We did not use the survey data.

**Step 1: is the link real?** Yes, as a pattern. With 104,688 quasars, chance alone would give a correlation of 0.02 or more only about once in ten billion tries. The measured 0.133 has a 95 % range of **0.127 to 0.139**. It is still a weak link: speed accounts for only **1.8 %** of the variation in redness.

**Step 2: do the control tests hold up?** The team repeated the test with lines that should show nothing. We get the same p-values:

| Line | Quasars | Correlation | p, paper | p, tool |
|---|---|---|---|---|
| Hβ (the signal) | 104,688 | 0.133 | far below 10⁻¹⁰ | below 10⁻³⁰⁰ |
| [O III] | 58,090 | −0.0028 | 0.50 | **0.50** |
| [O II] | 62,978 | −0.0035 | 0.38 | **0.38** |
| Ca II | 41,937 | −0.107 | far below 10⁻¹⁰ | **5 × 10⁻¹⁰⁷** |

The two oxygen lines pass cleanly. Calcium does not. Its correlation has the opposite sign, but it is **about 80 to 90 % as large as the signal**. The authors say so, and trace it to slow, blue quasars rather than dusty ones. It shows that an effect other than recoil can produce a correlation of this size.

**Step 3: could line width explain it?** Speed also goes with the *width* of the broad line, and more strongly: **0.334**. The paper expects that, because gas can only stay bound to a moving black hole if it orbits faster than the black hole moves. But it matters for the dust link too. If redder quasars also have broader lines for some other reason, such as the angle we see them from, then speed and redness would rise together with no recoil at all.

A **partial correlation** asks what is left once a third quantity is held fixed. It needs the correlation of redness with width, and the paper does not report that. So we worked it out for every possible value:

| Redness with width | 0 | 0.1 | 0.2 | 0.3 | 0.4 |
|---|---|---|---|---|---|
| Speed–redness link left (Pearson) | 0.141 | 0.106 | 0.072 | 0.036 | −0.001 |

At **0.40** (or 0.36 with the rank version) the signal is gone. This does not show that width is the cause. It shows that one extra number, which the team could work out from data it already has, would test the idea.

<!-- fig:partial -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Partial correlation between speed and redness after holding line width fixed, for every possible correlation between redness and width. It starts at 0.14 and 0.12 and reaches zero at 0.40 and 0.36." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What is left once line width is held fixed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What is left once line width is held fixed</text><line x1="58" x2="546" y1="252.4" y2="252.4" style="stroke:var(--line)"/><text x="52" y="256.4" text-anchor="end" style="fill:var(--muted)">-0.05</text><line x1="58" x2="546" y1="204.2" y2="204.2" style="stroke:var(--line)"/><text x="52" y="208.2" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">0.05</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="59.6" y2="59.6" style="stroke:var(--line)"/><text x="52" y="63.6" text-anchor="end" style="fill:var(--muted)">0.15</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">0.3</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Correlation of redness with line width (not reported)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Speed–redness correlation left</text><line x1="58" x2="546" y1="204.2" y2="204.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 68.2L67.8 71.6L77.5 75L87.3 78.4L97 81.8L106.8 85.1L116.6 88.5L126.3 91.8L136.1 95.2L145.8 98.5L155.6 101.8L165.4 105.2L175.1 108.5L184.9 111.8L194.6 115.1L204.4 118.5L214.2 121.8L223.9 125.1L233.7 128.4L243.4 131.8L253.2 135.1L263 138.5L272.7 141.8L282.5 145.2L292.2 148.5L302 151.9L311.8 155.3L321.5 158.7L331.3 162.1L341 165.6L350.8 169L360.6 172.5L370.3 176L380.1 179.5L389.8 183L399.6 186.6L409.4 190.2L419.1 193.8L428.9 197.5L438.6 201.1L448.4 204.9L458.2 208.6L467.9 212.4L477.7 216.2L487.4 220.1L497.2 224L507 227.9L516.7 232L526.5 236L536.2 240.1L546 244.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 83.9L67.8 87.2L77.5 90.5L87.3 93.8L97 97.1L106.8 100.4L116.6 103.7L126.3 107L136.1 110.2L145.8 113.5L155.6 116.8L165.4 120L175.1 123.3L184.9 126.5L194.6 129.8L204.4 133.1L214.2 136.3L223.9 139.6L233.7 142.9L243.4 146.2L253.2 149.4L263 152.7L272.7 156L282.5 159.3L292.2 162.7L302 166L311.8 169.4L321.5 172.7L331.3 176.1L341 179.5L350.8 182.9L360.6 186.3L370.3 189.8L380.1 193.3L389.8 196.8L399.6 200.3L409.4 203.9L419.1 207.5L428.9 211.1L438.6 214.7L448.4 218.4L458.2 222.1L467.9 225.9L477.7 229.7L487.4 233.6L497.2 237.5L507 241.4L516.7 245.4L526.5 249.5L536.2 253.6L546 257.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">from Pearson 0.133</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="229.6" y="40" style="fill:var(--muted)">from Spearman 0.118</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Our calculation from the paper’s correlations. If redder quasars also had broader lines, with a correlation near 0.36 to 0.40, line width alone would account for the whole signal. The paper does not report that number.</figcaption></figure>
<!-- /fig:partial -->

**Step 4: how firm is "50 %"?** The estimate is 0.133 ÷ 0.28 = **47.5 %**. We made artificial samples of 104,688 quasars to see when that division works:

- **If the other quasars are just as fast and just as red on average**, the division is right and the share is **47.5 %**.
- **If the others are slower and bluer**, by half a standard deviation each, mixing the two groups adds correlation of its own. Then only **31 %** need to be recoiling.
- **If the measured speeds are noisy**, the link is diluted. With noise as large as the true spread, **67 %** are needed.

So 0.13 could mean anything from about a third to two thirds, before asking whether recoil is the cause. The paper also quotes the earlier model's warning that speed errors of 100 km/s would cut a predicted 0.13 to 0.03.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Correlation of a made-up quasar sample against the share that is recoiling, in three cases. The measured 0.133 (dashed grey line) needs 47.5 percent if the other quasars are alike, fewer if they are slower and bluer, more if the speeds are noisy." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many recoiling quasars does 0.13 need?</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many recoiling quasars does 0.13 need?</text><line x1="58" x2="546" y1="264.8" y2="264.8" style="stroke:var(--line)"/><text x="52" y="268.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="229" y2="229" style="stroke:var(--line)"/><text x="52" y="233" text-anchor="end" style="fill:var(--muted)">0.05</text><line x1="58" x2="546" y1="193.2" y2="193.2" style="stroke:var(--line)"/><text x="52" y="197.2" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="157.4" y2="157.4" style="stroke:var(--line)"/><text x="52" y="161.4" text-anchor="end" style="fill:var(--muted)">0.15</text><line x1="58" x2="546" y1="121.6" y2="121.6" style="stroke:var(--line)"/><text x="52" y="125.6" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="85.8" y2="85.8" style="stroke:var(--line)"/><text x="52" y="89.8" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Share of quasars that are recoiling (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Correlation of the whole sample</text><line x1="58" x2="546" y1="169.6" y2="169.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 264.8L82.4 246.5L106.8 229.5L131.2 213.6L155.6 198.7L180 184.9L204.4 172L228.8 159.9L253.2 148.6L277.6 138.1L302 128.4L326.4 119.3L350.8 110.8L375.2 103L399.6 95.8L424 89.1L448.4 83.1L472.8 77.5L497.2 72.6L521.6 68.2L546 64.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><circle cx="58" cy="269.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="231.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="196" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="169" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="149.7" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="131.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="110" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="92.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="84.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="72.1" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="62.7" r="3" style="fill:var(--c-blog);opacity:1"/><path d="M58 264.8L82.4 254.8L106.8 244.8L131.2 234.8L155.6 224.7L180 214.7L204.4 204.7L228.8 194.7L253.2 184.6L277.6 174.6L302 164.6L326.4 154.6L350.8 144.5L375.2 134.5L399.6 124.5L424 114.5L448.4 104.4L472.8 94.4L497.2 84.4L521.6 74.3L546 64.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="264.5" r="3" style="fill:var(--ink);opacity:1"/><circle cx="106.8" cy="243.4" r="3" style="fill:var(--ink);opacity:1"/><circle cx="155.6" cy="223.7" r="3" style="fill:var(--ink);opacity:1"/><circle cx="204.4" cy="202.4" r="3" style="fill:var(--ink);opacity:1"/><circle cx="253.2" cy="183" r="3" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="165.9" r="3" style="fill:var(--ink);opacity:1"/><circle cx="350.8" cy="145.1" r="3" style="fill:var(--ink);opacity:1"/><circle cx="399.6" cy="123.7" r="3" style="fill:var(--ink);opacity:1"/><circle cx="448.4" cy="105.9" r="3" style="fill:var(--ink);opacity:1"/><circle cx="497.2" cy="86" r="3" style="fill:var(--ink);opacity:1"/><circle cx="546" cy="64.5" r="3" style="fill:var(--ink);opacity:1"/><path d="M58 264.8L82.4 257.7L106.8 250.7L131.2 243.6L155.6 236.5L180 229.4L204.4 222.3L228.8 215.2L253.2 208.1L277.6 201L302 193.9L326.4 186.9L350.8 179.8L375.2 172.7L399.6 165.6L424 158.5L448.4 151.4L472.8 144.3L497.2 137.2L521.6 130.1L546 123.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="58" cy="265.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="252.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="235.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="224.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="206.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="195" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="180.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="168.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="149.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="141" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="122.2" r="3" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:2 3"/><text x="74" y="40" style="fill:var(--muted)">others slower, bluer</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">others alike</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="356.4" y="40" style="fill:var(--muted)">noisy speeds</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Made-up samples of 104,688 quasars (dots) and the formula (lines). The grey dashed line is the measured 0.133. The share it implies depends on what the quasars that are not recoiling look like.</figcaption></figure>
<!-- /fig:share -->

**Step 5: the merger rate.** If half of quasars merged recently, and the glow lasts 10 to 100 million years, the rate is 0.5 divided by that time: **5 × 10⁻⁹ to 5 × 10⁻⁸ a year** for each black hole. This matches the paper. In 10 million years, a black hole moving at 1,000 km/s (2.2 million miles an hour) travels **10 kiloparsecs**, about 33,000 light-years. That is far enough to leave the bright centre of a galaxy.

**Step 6: how small is the shift?** For Hβ, a speed of 45 km/s, the paper's lower limit, moves the line by **0.7 ångström**. The upper limit of 2,700 km/s moves it by **44 ångström**. The slow end is a delicate measurement on a line that is itself tens of ångström wide, so noise matters.

## How we made the graphs

The script `scripts/blog-figures/runaway-black-holes-quasars-dust-velocity-correlation-0-13-line-width-and-half-merged-estimate-checked.mjs` uses `pearsonR`, `pT` and `corrMatrix` from `src/lib/sci/correlation-matrix.ts` (the Correlation matrix tool) and `ols` from `src/lib/sci/regression.ts` (the Regression workbench). The sample sizes and correlations are the paper's. The partial correlation is the standard formula from three correlations. The quasar samples in Figure 2 are made up with a fixed random seed, so the script gives the same dots every time.

## How we test the maths

`tests/sci-tools/correlation-matrix.mjs` checks that partial correlations behave as they must, for example that holding an unrelated column fixed changes nothing. It also pins the size of correlation needed for a given p-value. This article adds the two oxygen-line p-values, **0.4998** and **0.3798**, and the table below, whose link disappears exactly. `tests/sci-tools/regression-workbench.mjs` compares the regression with statsmodels. All of them run with the site's test suite.

## Check it yourself

This made-up table has 12 "quasars" whose line width drives both speed and redness:

```
width,speed,redness
20,200,-0.12
25,80,0.12
30,180,-0.21
35,210,-0.19
40,280,-0.09
45,160,-0.22
50,220,-0.17
55,240,0.25
60,270,0.23
65,320,0.36
70,250,0.31
75,270,0.09
```

1. Paste it into the [[correlation-matrix]] and choose **Pearson r (straight-line)**. Speed and redness correlate at **0.444**. Width gives **0.693** with speed and **0.640** with redness.
2. Multiply the last two: 0.693 × 0.640 = **0.444**. Width explains the whole link.
3. Paste the same table into the [[regression-workbench]]. Set *Type* to **Linear (one or more x)** and *Response (y)* to **redness**, with only **speed** as a predictor. The slope is **0.00153**.
4. Add **width** as a second predictor. The slope for speed drops to **zero** (a rounding-size number near 10⁻¹⁸).

With the real survey table, the same steps would settle Step 3.

## What researchers can use it for

- **Test a claimed link against a lurking third quantity**, using only three printed correlations.
- **Work out which missing number would decide a question**, before asking authors for it.
- **Recompute p-values** from a correlation and a sample size, to check a results table.
- **Teach why a tiny p-value and a weak effect can go together** in very large samples.

## The fine print

- Holding width fixed may remove part of a true recoil signal, because recoil itself limits which widths are possible. A smaller partial correlation would weaken the case, not disprove it.
- The authors also ran the test without their width cut and found a slightly stronger link (0.138), so that cut does not create the signal.
- Partial correlations assume straight-line relations. Real quasar data are more complicated.
- Our half and two-thirds figures come from simple bell-shaped samples with offsets we chose. They show the direction and rough size of each effect, not a new estimate.
- No single quasar in the sample is shown to be recoiling. The evidence is statistical.
