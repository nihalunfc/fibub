---
title: "Four large ozone holes erased the Antarctic recovery trend for 2001 to 2023: the numbers checked"
summary: "September ozone was rising by 1.4 units a year until 2019; adding 2020 to 2023 cuts that to 0.1. We check the error bars and when a recovery could be certain."
tools: [regression-workbench, trend-analyser]
updated: 2026-12-24
published: 2026-12-25
sources:
  - "He, H., Chang, S., Chipperfield, M. P., Dhomse, S. S., Feng, W., Heddell, S. G., Li, Y. and Weber, M. (2026), Analysis of Antarctic ozone trends from 1979 to 2023, Atmospheric Chemistry and Physics 26, 9741-9756. Licence CC BY 4.0, checked on the publisher's page, 2026-12-24. Values used: the trends and 2σ errors of Table 3; the regression trend of −0.7 for September; the circulation contribution of up to −45 DU in October 2020 to 2023; the values repeated in the conclusions."
  - "World Meteorological Organization, Unusually large 2026 Antarctic ozone hole closes (read 2026-12-24): closed on 5 December 2026; largest area 27.44 million km², third largest since 1979 in the Copernicus record; average minimum ozone; strong, cold polar vortex."
  - "Press coverage: ScienceDaily, 21 December 2026, from the European Space Agency, on the size of the 2026 ozone hole."
  - "Our assumptions: one value a year, scatter that is independent from year to year and the same size throughout, and a straight-line trend. The simulated records are made up."
paper:
  title: "Analysis of Antarctic ozone trends from 1979 to 2023"
  authors: "He H, Chang S, Chipperfield MP, Dhomse SS, Feng W, Heddell SG, Li Y, Weber M"
  journal: "Atmospheric Chemistry and Physics"
  year: 2026
  doi: "10.5194/acp-26-9741-2026"
  url: "https://acp.copernicus.org/articles/26/9741/2026/"
  licence: "CC BY 4.0"
  reviewed: true
---

The 2026 Antarctic ozone hole closed on 5 December after reaching **27.44 million square kilometres**, the third largest since 1979 in the Copernicus record. Does that mean the ozone layer is not healing? A study published this year shows how hard the question is. Up to 2019, September ozone over Antarctica was rising. Add the large holes of 2020 to 2023, and the rise almost vanishes. We rebuilt that result with the [[regression-workbench]] and the [[trend-analyser]] to see what four bad years can do to a trend. To test for a sudden change at a known date, see [[interrupted-time-series]].

## The paper in brief

- **What was measured.** The total amount of ozone overhead, in **Dobson units (DU)**, from ground stations, two satellite records and a computer model called TOMCAT, for 1979 to 2023. An ozone hole is where it falls below 220 DU.
- **Decline.** Before 2000, September and October ozone fell by about **5 to 6 DU a year**.
- **Recovery, then not.** In the model, September rose by **1.4 DU a year** over 2001 to 2019, but only **0.1** over 2001 to 2023. The yearly mean went from **+0.5** to **−0.4**.
- **The cause.** Mostly weather. The slow circulation that carries ozone to the pole was weak in 2020 to 2023, which took away up to **45 DU** in October.

## Checked with the tools

These are **our calculations** from the paper's printed table, plus made-up ozone records. We did not refit the ozone data.

**Step 1: which trends are certain?** The paper gives each trend with a 2σ error, a range that should hold the true value about 95 % of the time. A trend is significant when it is larger than its error. All nine declines before 2000 pass, by **3 to 6 times** the error. None of the 24 trends after 2001 passes, up or down. The closest is the September rise at ground stations up to 2019: 1.5 ± 1.8. So the paper does not show that ozone recovery has reversed. It shows that neither trend after 2001 is firmly established.

**Step 2: did the bad years make the error bars wrong?** For a straight line through yearly values, the error shrinks as the record grows, by a known amount. Going from 19 to 23 years should multiply it by **0.75**, if the scatter from year to year stays the same. The 12 printed pairs average **0.75**, and every printed error is within 0.1 of the prediction.

<!-- fig:errors -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The twelve printed 2-sigma errors for 2001 to 2023 plotted against those for 2001 to 2019. All lie close to a line of slope 0.75, the ratio expected from four more years alone." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Error bars shrink just as a longer record should</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Error bars shrink just as a longer record should</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="224.1" y2="224.1" style="stroke:var(--line)"/><text x="52" y="228.1" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="186.3" y2="186.3" style="stroke:var(--line)"/><text x="52" y="190.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="148.4" y2="148.4" style="stroke:var(--line)"/><text x="52" y="152.4" text-anchor="end" style="fill:var(--muted)">1.5</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="72.7" y2="72.7" style="stroke:var(--line)"/><text x="52" y="76.7" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="197.4" x2="197.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="197.4" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="336.9" x2="336.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="336.9" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="476.3" x2="476.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="476.3" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Printed error, 2001–2019 (DU a year)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Printed error, 2001–2023</text><path d="M58 262L546 63.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="211.4" cy="193.9" r="4" style="fill:var(--ink);opacity:1"/><circle cx="141.7" cy="224.1" r="4" style="fill:var(--ink);opacity:1"/><circle cx="183.5" cy="209" r="4" style="fill:var(--ink);opacity:1"/><circle cx="211.4" cy="201.4" r="4" style="fill:var(--ink);opacity:1"/><circle cx="392.6" cy="125.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="309" cy="163.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="378.7" cy="133.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="110.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="504.2" cy="80.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="392.6" cy="133.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="476.3" cy="95.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="490.2" cy="87.9" r="4" style="fill:var(--c-blog);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">length alone (× 0.75)</text><circle cx="240.2" cy="36" r="4" style="fill:var(--ink)"/><text x="251.2" y="40" style="fill:var(--muted)">Annual</text><circle cx="309.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="320.4" y="40" style="fill:var(--muted)">September</text><circle cx="400.2" cy="36" r="4" style="fill:var(--c-blog)"/><text x="411.2" y="40" style="fill:var(--muted)">October</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The 12 pairs of 2σ errors printed in the paper (four data sets; annual, September and October means) against the line expected from record length alone. Adding 2020 to 2023 changed the trends but not the year-to-year scatter.</figcaption></figure>
<!-- /fig:errors -->

This has a useful side effect. The paper's conclusions repeat some trends with different errors, and the rule shows which to trust:

| Trend, 2001–2023 | Table 3 | Conclusions | Predicted from 2001–2019 |
|---|---|---|---|
| Model, annual | ±0.9 | ±1.1 | **±0.83** |
| Stations, September | ±1.3 | ±2.4 | **±1.35** |
| Stations, October | ±1.7 | ±2.4 | **±1.80** |

The table's values fit. The ±1.1 and the October ±2.4 equal the errors printed for 2001 to 2019, so they may have been carried over from the shorter period. It is a small slip and does not change the result.

**Step 3: how low were the four years?** We can work backwards. In a 23-year line, the last four points have the most pull. To drag the model's September trend from 1.4 to 0.1, 2020 to 2023 must sit on average **35 DU below** the earlier line. For October the answer is **48 DU**, and **40** and **45 DU** in the two satellite records. The paper puts the effect of weak circulation in October at up to **45 DU**. So weather alone is about large enough to explain the lost trend. Ground stations, which sample fewer places, need only 21 DU.

**Step 4: would a sturdier method have helped?** Least squares, the usual fit, is sensitive to odd years at the end of a record. **Sen's slope**, in the Trend analyser, takes the middle value of all pairwise slopes and shrugs off a few outliers. We made 2,000 artificial records with a true rise of 1.4 DU a year, a year-to-year scatter of 28.6 DU (worked back from the paper's ±2.4 for 19 years), and four low years at the end:

| Method | 2001–2019 | 2001–2023, four low years |
|---|---|---|
| Least squares | 1.39 | **0.08** |
| Sen's slope | 1.38 | **0.12** |

It hardly helps. With this much scatter, four low years in a row look like a real change to both methods. In **46 %** of the records the 23-year trend came out negative, though the true rise never stopped.

**Step 5: when could we be sure?** A rise of 1.5 DU a year with this scatter needs **26 years** of data to equal its own 2σ error, which means about 2026. Even then the chance of a significant result is only **50 %**. For an 80 % chance it takes **33 years**, to 2033. After 19 years the chance was 23 %. The decline before 2000 was four times steeper and the scatter half as large, so **7 years** were enough.

**Step 6: how long do the low years last in the trend?** Suppose every year after 2023 returned to the rising line. The fitted trend would be 0.6 by 2026, and pass **1.0 in 2030**. In real life 2026 brought another large hole, though its lowest ozone was about average, so the return will probably be slower.

<!-- fig:pull -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Fitted September ozone trend for a record starting in 2001 whose true slope is 1.4 DU a year, with 2020 to 2023 set 34.6 DU low. The trend falls to 0.1 in 2023 and climbs back to 1.0 by 2030. The 2-sigma error falls from 2.4 in 2019 to 0.8 by 2040." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Four low years, and how long they pull on the trend</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Four low years, and how long they pull on the trend</text><rect x="171.3" y="50" width="69.7" height="222" style="fill:var(--accent-soft)"/><text x="206.1" y="64" text-anchor="middle" style="fill:var(--muted)">low years</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="208.6" y2="208.6" style="stroke:var(--line)"/><text x="52" y="212.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="145.1" y2="145.1" style="stroke:var(--line)"/><text x="52" y="149.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">3</text><line x1="92.9" x2="92.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="92.9" y="289" text-anchor="middle" style="fill:var(--muted)">2015</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2020</text><line x1="267.1" x2="267.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="267.1" y="289" text-anchor="middle" style="fill:var(--muted)">2025</text><line x1="354.3" x2="354.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="354.3" y="289" text-anchor="middle" style="fill:var(--muted)">2030</text><line x1="441.4" x2="441.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="441.4" y="289" text-anchor="middle" style="fill:var(--muted)">2035</text><line x1="528.6" x2="528.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="528.6" y="289" text-anchor="middle" style="fill:var(--muted)">2040</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Last year of the record (starting in 2001)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">DU a year</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="178.2" text-anchor="end" style="fill:var(--muted)">true slope 1.4</text><path d="M58 183.2L75.4 183.2L92.9 183.2L110.3 183.2L127.7 183.2L145.1 183.2L162.6 183.2L180 214.6L197.4 237.4L214.9 253.8L232.3 265.6L249.7 251.9L267.1 240.6L284.6 231.2L302 223.4L319.4 216.8L336.9 211.3L354.3 206.6L371.7 202.7L389.1 199.3L406.6 196.4L424 193.9L441.4 191.8L458.9 190L476.3 188.4L493.7 187L511.1 185.9L528.6 184.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M92.9 55.2L110.3 75.2L127.7 92.4L145.1 107.2L162.6 120L180 131.3L197.4 141.3L214.9 150.1L232.3 158L249.7 165L267.1 171.4L284.6 177.1L302 182.4L319.4 187.1L336.9 191.5L354.3 195.5L371.7 199.1L389.1 202.5L406.6 205.7L424 208.6L441.4 211.3L458.9 213.8L476.3 216.1L493.7 218.3L511.1 220.4L528.6 222.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">fitted trend</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="186.4" y="40" style="fill:var(--muted)">2σ error</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Our what-if, not a forecast. September ozone rises by 1.4 DU a year, 2020 to 2023 sit 34.6 DU low, and every later year is back on the line. The 2σ error uses a scatter of 28.6 DU, worked back from the paper’s error.</figcaption></figure>
<!-- /fig:pull -->

## How we made the graphs

The script `scripts/blog-figures/antarctic-ozone-recovery-trend-erased-by-2020-2023-ozone-holes-error-bars-and-detection-year-checked.mjs` fits every line with `ols` from `src/lib/sci/regression.ts` (the Regression workbench) and `senSlope` from `src/lib/sci/trend.ts` (the Trend analyser). The trends and errors in Figure 1 are the paper's. The predicted ratio comes from the textbook formula for the error of a slope, where the spread of n equally spaced years is n(n² − 1) ÷ 12. That is 570 for 19 years and 1,012 for 23. Figure 2 is our what-if.

## How we test the maths

`tests/sci-tools/regression-workbench.mjs` compares the tool's slopes, errors and p-values with statsmodels, to about 9 digits. The Trend analyser's results are checked against the pyMannKendall package. This article adds two checks. Four years 35 DU low at the end of a flat 23-year record must give a slope of exactly **−1330 ÷ 1012 = −1.314**. And the same scatter must give slope errors in the ratio √(570 ÷ 1012) = **0.7505**. All of them run with the site's test suite.

## Check it yourself

See what four low years do to a record with no trend at all:

1. Open the [[regression-workbench]] and set *Example* to **My own data**. Tick *My numbers have no header row*.
2. Paste one column: **0** on each of the first 19 lines, then **−35** on each of the last four.
3. Keep *Type* at **Linear (one or more x)**. The slope of x is **−1.314**, with p = **0.0007**. A flat record has become a "significant" decline.
4. Change the −35 to **−48**. The slope becomes **−1.802**, the shift the paper found in October (from 0.3 to −1.5).
5. Now paste the first column into the [[trend-analyser]]. **Sen's slope** is **0**, because most pairs of years show no change. Real records have scatter, and Step 4 shows that this protection then fades.

## What researchers can use it for

- **Check a table of trends** by comparing the errors for two overlapping periods.
- **Turn a change in trend into a size**: how unusual the added years had to be.
- **Plan a monitoring record** by asking how many years are needed before a trend of a given size can show.
- **Teach end-point effects** in climate, river flow or air quality records.

## The fine print

- The model, satellites and stations describe the same sky, so their 12 pairs are not 12 independent tests.
- Our sums treat the printed trends as straight-line fits to yearly values. The paper also uses a fuller regression with weather and solar terms, which gives −0.7 DU a year for the model's September trend instead of 0.1. The two should not be mixed.
- Low ozone years can cluster, as 2020 to 2023 did. Clustering makes real errors larger than the simple formula, so our detection dates are on the early side.
- These numbers are about total ozone in September and October. They do not measure the amount of ozone-destroying chlorine, which is a separate line of evidence for recovery.
- The size of a hole and its depth are different things. The 2026 hole was very large but not unusually deep.
