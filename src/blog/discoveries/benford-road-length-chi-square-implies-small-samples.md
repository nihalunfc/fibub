---
title: "Benford's law on EU road lengths: the published chi-square values imply samples of a few hundred"
summary: "A 2025 study finds all 27 EU countries' road-segment lengths fit Benford's law. Recomputing with fibub's Benford tool shows the chi-square column cannot be a count test, and the scale-free statistic agrees for 25 of them."
tools: [benford-law, descriptive-stats, stats-auditor]
updated: 2026-12-08
sources:
  - "Ivanova, M., Feckova Skrabulakova, E., Jandera, A., Sarosiova, Z. and Skovranek, T. (2025), Benford's Law and Transport Infrastructure: The Analysis of the Main Road Network's Higher-Level Segments in the EU, ISPRS International Journal of Geo-Information 14(11), 450, doi:10.3390/ijgi14110450. Licence CC BY 4.0, taken from Crossref (the MDPI page's own rights metadata reports CC BY 3.0, which for this journal is wrong; Crossref records creativecommons.org/licenses/by/4.0/, version of record, from 2025-11-15). Checked 2026-12-08; the Crossref record carries no update-to, only MDPI's standard crossmark policy, so there is no correction or retraction. Values used: Table 1's expected Benford percentages 30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1 and 4.6; the chi-square values 0.0449 (Belgium), 0.0511 (Poland), 0.0685 (Germany), 0.0918 (Austria), 0.0927 (Cyprus), 0.0952 (Netherlands), 1.1101 (Portugal) and 1.5100 (Malta), with the stated overall range 0.0449 to 1.5100 across 27 countries; Austria's p of 1.0000 and the stated p range 0.9829 to 1.0000; the Kolmogorov-Smirnov values 0.0071 (Cyprus), 0.0074 (Belgium), 0.0082 (Netherlands), 0.0097 (Poland), 0.0112 (Austria), 0.0319 (Portugal), 0.0333 (Malta) and 0.0349 (Slovenia), with the stated range 0.0071 to 0.0349; the statement that the most frequent length class holds several thousand to tens of thousands of segments except in Cyprus and Malta; and the statement that mean absolute deviation was considered but not computed. Table 2 was truncated on the page and only its Austria and Belgium rows were readable."
  - "Nigrini, M. J. (2012), Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection, Wiley (the first-digit mean absolute deviation conformity thresholds 0.006, 0.012 and 0.015 used by the fibub tool)."
  - "Kossovsky, A. E. (2021), On the Mistaken Use of the Chi-Square Test in Benford's Law, Stats 4(2), 419-453, doi:10.3390/stats4020027 (the sample-size dependence of the chi-square test in this setting was already set out here)."
paper:
  title: "Benford's Law and Transport Infrastructure: The Analysis of the Main Road Network's Higher-Level Segments in the EU"
  authors: "Ivanova M, Feckova Skrabulakova E, Jandera A, Sarosiova Z, Skovranek T"
  journal: "ISPRS International Journal of Geo-Information"
  year: 2025
  doi: "10.3390/ijgi14110450"
  url: "https://www.mdpi.com/2220-9964/14/11/450"
  licence: "CC BY 4.0"
  reviewed: true
---

**Benford's law** says that in many real collections of numbers the leading digit is 1 about 30 % of the time and 9 only about 4.6 %, because the share for digit d is log₁₀(1 + 1/d). It is used as a data-quality screen: if a set of measurements that ought to follow it does not, something has been rounded, capped, invented or merged. A 2025 study in the *ISPRS International Journal of Geo-Information* applies the screen to the lengths of the higher-level segments of the main road network in all 27 EU countries, and reports that every one of them conforms. This article recomputes the screen with the [[benford-law]] tool, which gives first-digit shares, a chi-square test with its p-value, and the scale-free mean absolute deviation alongside. The expected shares check out exactly; the chi-square column does not behave like a chi-square on counts; and the scale-free statistic supports the paper's conclusion for 25 countries and not for two. For the descriptive work that should come before any digit test, [[descriptive-stats]] summarises the lengths themselves, and [[stats-auditor]] checks a published table for the kind of internal inconsistency found here.

## The paper in brief

The authors take the EU's main road network, split it into **higher-level segments** (HILSs), and test the first digits of the segment lengths country by country. Their Table 1 lists the expected Benford percentages. For each country they report a **chi-square** goodness-of-fit statistic, its **p-value**, and a one-sample **Kolmogorov–Smirnov** statistic. The chi-square values run from 0.0449 (Belgium) to 1.5100 (Malta), the p-values from 0.9829 to 1.0000, and the Kolmogorov–Smirnov values from 0.0071 (Cyprus) to 0.0349 (Slovenia). Against the usual critical value of 15.507 for eight degrees of freedom at the 5 % level, nothing is anywhere near rejection, and the paper concludes that road-segment lengths across the EU follow Benford's law. It mentions mean absolute deviation as an alternative measure but does not compute it.

## Checked with the tools

### Step 1: the control check, which passes

The first thing to do with any Benford paper is to check its expected column, because it is the one thing that cannot be a matter of judgement. The tool's `expected()` is log₁₀(1 + 1/d) for d = 1 to 9: **30.103, 17.609, 12.494, 9.691, 7.918, 6.695, 5.799, 5.115, 4.576 %**, summing to exactly 1. Rounded to one decimal those are 30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1 and 4.6 — the paper's Table 1 at every digit. Good.

The second control is the p-column. Feeding each printed chi-square into the tool's `chiSquareP(chi2, 8)` gives 1.0000 for Belgium, Poland, Austria, Cyprus and the Netherlands, 0.9975 for Portugal and 0.9925 for Malta — all inside the paper's stated range of 0.9829 to 1.0000. So the p-values are the correct p-values for the chi-squares printed beside them. Whatever is wrong is upstream of the p-column, which is exactly the sort of thing it is worth establishing before criticising anything.

### Step 2: a chi-square that small is a statement about the sample size

Pearson's chi-square on counts is

χ² = Σ (Oᵈ − n·eᵈ)² / (n·eᵈ) = n · Σ (pᵈ − eᵈ)² / eᵈ,

where pᵈ is the observed **share** of digit d. The second form is the useful one: the statistic is the number of records times a quantity that depends only on the shape of the deviation. Double the data with the same shares and the chi-square doubles.

The Kolmogorov–Smirnov statistic in its one-sample form is the largest gap between the observed and expected cumulative shares, and it depends **only** on the shares. So a paper that prints both for the same data has over-determined itself, and the two can be played against each other without knowing n at all.

Here is the link. Write the deviation as dᵈ = pᵈ − eᵈ. The cumulative sums of d start and end at zero, so the positive parts and the negative parts each add to half of Σ|dᵈ|, which means

D ≤ ½ Σ|dᵈ|.

And by Cauchy–Schwarz, writing |dᵈ| as √eᵈ × |dᵈ|/√eᵈ,

Σ|dᵈ| ≤ √(Σ eᵈ) × √(Σ dᵈ²/eᵈ) = √(χ²/n),

because the expected shares add to one. Put them together:

**χ² ≥ 4 n D²,  so  n ≤ χ² / (4D²).**

That is a hard ceiling on the sample size, with no assumptions about the shape of the deviation. Applying it to the seven countries whose chi-square and Kolmogorov–Smirnov values are both printed:

| Country | χ² | D | largest possible n |
| --- | --- | --- | --- |
| Belgium | 0.0449 | 0.0074 | 205 |
| Poland | 0.0511 | 0.0097 | 136 |
| Austria | 0.0918 | 0.0112 | 183 |
| Cyprus | 0.0927 | 0.0071 | 460 |
| Netherlands | 0.0952 | 0.0082 | 354 |
| Portugal | 1.1101 | 0.0319 | 273 |
| Malta | 1.5100 | 0.0333 | 340 |

If those chi-squares were computed from counts, no country could have had more than **460** road segments in the test, and Poland no more than 136. The paper itself says that the most frequent length class alone holds "several thousand to tens of thousands" of segments in every country except Cyprus and Malta. The two statements cannot both be true.

The ceilings cluster in the low hundreds, and the natural explanation is simple: the chi-square was computed from the digit **percentages** rather than the counts. A chi-square on percentages is exactly 100 times the chi-square on proportions, which is identical to a count-based test on n = 100 observations. A bound that is not tight would then be expected to land somewhere a little above 100, which is what every row does.

### Step 3: what the same deviations imply at the real sample size

Taking that reading, each printed value can be put back on the real scale by multiplying by n/100. The sample size at which each country's own digit deviation becomes significant at the 5 % level is n = 15.507 × 100 / χ²:

| Country | significant beyond |
| --- | --- |
| Malta | 1,030 segments |
| Portugal | 1,400 |
| Netherlands | 16,300 |
| Cyprus | 16,700 |
| Austria | 16,900 |
| Germany | 22,600 |
| Poland | 30,300 |
| Belgium | 34,500 |

<!-- fig:scaling -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Pearson chi-square grows in proportion to the number of records. The deviations behind three of the paper’s printed values cross the five per cent critical line at samples of a thousand, seventeen thousand and thirty-five thousand." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same digit deviation, at different sample sizes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same digit deviation, at different sample sizes</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">10k</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">20k</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">30k</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">40k</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Number of road segments</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pearson chi-square (8 df)</text><line x1="58" x2="546" y1="185.9" y2="185.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="180.9" text-anchor="end" style="fill:var(--muted)">5 % critical value 15.507</text><path d="M58 272L61.1 271.4L64.1 270.8L67.2 270.1L70.2 269.5L73.3 268.9L76.3 268.3L79.4 267.6L82.4 267L85.5 266.4L88.5 265.8L91.6 265.1L94.6 264.5L97.7 263.9L100.7 263.3L103.8 262.7L106.8 262L109.9 261.4L112.9 260.8L116 260.2L119 259.5L122.1 258.9L125.1 258.3L128.1 257.7L131.2 257L134.3 256.4L137.3 255.8L140.4 255.2L143.4 254.6L146.5 253.9L149.5 253.3L152.6 252.7L155.6 252.1L158.6 251.4L161.7 250.8L164.8 250.2L167.8 249.6L170.9 248.9L173.9 248.3L177 247.7L180 247.1L183 246.5L186.1 245.8L189.2 245.2L192.2 244.6L195.3 244L198.3 243.3L201.4 242.7L204.4 242.1L207.5 241.5L210.5 240.9L213.6 240.2L216.6 239.6L219.7 239L222.7 238.4L225.8 237.7L228.8 237.1L231.9 236.5L234.9 235.9L238 235.2L241 234.6L244.1 234L247.1 233.4L250.2 232.8L253.2 232.1L256.3 231.5L259.3 230.9L262.4 230.3L265.4 229.6L268.5 229L271.5 228.4L274.5 227.8L277.6 227.1L280.7 226.5L283.7 225.9L286.8 225.3L289.8 224.7L292.9 224L295.9 223.4L299 222.8L302 222.2L305 221.5L308.1 220.9L311.2 220.3L314.2 219.7L317.3 219L320.3 218.4L323.3 217.8L326.4 217.2L329.5 216.6L332.5 215.9L335.6 215.3L338.6 214.7L341.7 214.1L344.7 213.4L347.8 212.8L350.8 212.2L353.8 211.6L356.9 210.9L360 210.3L363 209.7L366.1 209.1L369.1 208.5L372.2 207.8L375.2 207.2L378.3 206.6L381.3 206L384.3 205.3L387.4 204.7L390.5 204.1L393.5 203.5L396.6 202.8L399.6 202.2L402.7 201.6L405.7 201L408.8 200.4L411.8 199.7L414.9 199.1L417.9 198.5L421 197.9L424 197.2L427.1 196.6L430.1 196L433.2 195.4L436.2 194.7L439.3 194.1L442.3 193.5L445.4 192.9L448.4 192.3L451.5 191.6L454.5 191L457.6 190.4L460.6 189.8L463.7 189.1L466.7 188.5L469.8 187.9L472.8 187.3L475.9 186.7L478.9 186L482 185.4L485 184.8L488.1 184.2L491.1 183.5L494.2 182.9L497.2 182.3L500.3 181.7L503.3 181L506.4 180.4L509.4 179.8L512.5 179.2L515.5 178.6L518.6 177.9L521.6 177.3L524.7 176.7L527.7 176.1L530.8 175.4L533.8 174.8L536.8 174.2L539.9 173.6L543 172.9L546 172.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L61.1 270.7L64.1 269.5L67.2 268.2L70.2 266.9L73.3 265.6L76.3 264.4L79.4 263.1L82.4 261.8L85.5 260.5L88.5 259.3L91.6 258L94.6 256.7L97.7 255.4L100.7 254.2L103.8 252.9L106.8 251.6L109.9 250.3L112.9 249.1L116 247.8L119 246.5L122.1 245.3L125.1 244L128.1 242.7L131.2 241.4L134.3 240.2L137.3 238.9L140.4 237.6L143.4 236.3L146.5 235.1L149.5 233.8L152.6 232.5L155.6 231.2L158.6 230L161.7 228.7L164.8 227.4L167.8 226.1L170.9 224.9L173.9 223.6L177 222.3L180 221.1L183 219.8L186.1 218.5L189.2 217.2L192.2 216L195.3 214.7L198.3 213.4L201.4 212.1L204.4 210.9L207.5 209.6L210.5 208.3L213.6 207L216.6 205.8L219.7 204.5L222.7 203.2L225.8 201.9L228.8 200.7L231.9 199.4L234.9 198.1L238 196.9L241 195.6L244.1 194.3L247.1 193L250.2 191.8L253.2 190.5L256.3 189.2L259.3 187.9L262.4 186.7L265.4 185.4L268.5 184.1L271.5 182.8L274.5 181.6L277.6 180.3L280.7 179L283.7 177.7L286.8 176.5L289.8 175.2L292.9 173.9L295.9 172.6L299 171.4L302 170.1L305 168.8L308.1 167.6L311.2 166.3L314.2 165L317.3 163.7L320.3 162.5L323.3 161.2L326.4 159.9L329.5 158.6L332.5 157.4L335.6 156.1L338.6 154.8L341.7 153.5L344.7 152.3L347.8 151L350.8 149.7L353.8 148.4L356.9 147.2L360 145.9L363 144.6L366.1 143.4L369.1 142.1L372.2 140.8L375.2 139.5L378.3 138.3L381.3 137L384.3 135.7L387.4 134.4L390.5 133.2L393.5 131.9L396.6 130.6L399.6 129.3L402.7 128.1L405.7 126.8L408.8 125.5L411.8 124.2L414.9 123L417.9 121.7L421 120.4L424 119.2L427.1 117.9L430.1 116.6L433.2 115.3L436.2 114.1L439.3 112.8L442.3 111.5L445.4 110.2L448.4 109L451.5 107.7L454.5 106.4L457.6 105.1L460.6 103.9L463.7 102.6L466.7 101.3L469.8 100L472.8 98.8L475.9 97.5L478.9 96.2L482 95L485 93.7L488.1 92.4L491.1 91.1L494.2 89.9L497.2 88.6L500.3 87.3L503.3 86L506.4 84.8L509.4 83.5L512.5 82.2L515.5 80.9L518.6 79.7L521.6 78.4L524.7 77.1L527.7 75.8L530.8 74.6L533.8 73.3L536.8 72L539.9 70.8L543 69.5L546 68.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L61.1 251L64.1 230.1L67.2 209.1L70.2 188.2L73.3 167.2L76.3 146.3L79.4 125.3L82.4 104.4L85.5 83.4L88.5 62.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Belgium</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Austria</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="226.8" y="40" style="fill:var(--muted)">Malta</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Pearson's chi-square for a fixed set of first-digit proportions, as the number of records grows. The three curves use the paper's own printed values for Belgium, Austria and Malta, read as statistics computed from percentages, which is the same as a count-based test on a hundred observations. Each one crosses the five per cent critical value for eight degrees of freedom: Malta at 1,030 records, Austria at 16,900 and Belgium at 34,500. Malta's line leaves the top of the chart almost immediately.</figcaption></figure>
<!-- /fig:scaling -->

So at a few thousand segments per country Malta and Portugal already fail the test, and somewhere near twenty thousand most of the list follows. This is not a subtlety about the test: it is what the chi-square does. The tool makes it visible in one go. We built a digit distribution by spreading numbers log-uniformly over **1.9868 decades** — chosen so that its chi-square on proportions equals Austria's printed value divided by 100 — and fed samples of it to the tool's `fit()`:

| n | χ² | p | MAD | verdict |
| --- | --- | --- | --- | --- |
| 5,000 | 4.63 | 0.796 | 0.00141 | close conformity |
| 20,000 | 18.51 | 0.0177 | 0.00141 | close conformity |
| 100,000 | 91.98 | < 0.0001 | 0.00141 | close conformity |

Same shares, same deviation, same verdict from the scale-free statistic — and a p-value that walks from 0.8 to below one in ten thousand. (Below about five thousand the counts have to be rounded to whole numbers, which moves the chi-square by a few tenths; above it the relationship is exactly linear, χ² = n × 9.18 × 10⁻⁴.)

<!-- fig:digits -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="First-digit percentages of numbers spread log-uniformly over just under two decades, against Benford’s law. The largest gap is six tenths of a percentage point, at the digit nine." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A deviation small enough to look like nothing</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A deviation small enough to look like nothing</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="204.7" y2="204.7" style="stroke:var(--line)"/><text x="52" y="208.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="137.5" y2="137.5" style="stroke:var(--line)"/><text x="52" y="141.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">30</text><line x1="80.2" x2="80.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="80.2" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="135.6" x2="135.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="135.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="191.1" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="246.5" x2="246.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="246.5" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="357.5" x2="357.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="357.5" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="412.9" x2="412.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="412.9" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="468.4" x2="468.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="468.4" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="523.8" x2="523.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="523.8" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">First digit</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of numbers (%)</text><path d="M80.2 69.5L135.6 153.5L191.1 188L246.5 206.8L302 218.7L357.5 227L412.9 233L468.4 237.6L523.8 241.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="80.2" cy="68.1" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="135.6" cy="152.8" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="191.1" cy="187.4" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="246.5" cy="206.4" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="218.4" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="357.5" cy="226.7" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="412.9" cy="232.7" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="468.4" cy="237.4" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="523.8" cy="245.5" r="3.6" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Benford</text><circle cx="139.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="150.4" y="40" style="fill:var(--muted)">Just under 2 decades</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. First-digit percentages for numbers spread log-uniformly over 1.987 decades, chosen so that the chi-square on proportions equals Austria's printed value divided by a hundred, against Benford's law from the tool's log10(1 + 1/d). The deviation is invisible by eye and the tool calls it close conformity at every sample size — while its chi-square runs from 0.6 to 92.</figcaption></figure>
<!-- /fig:digits -->

That deviation is, by eye, nothing: the largest single-digit gap is six tenths of a percentage point, at the digit 9. A spread of just under two decades rather than exactly two is enough to produce it, and road-segment lengths — a few hundred metres to a few tens of kilometres — do span something like two decades. This is why Benford screening of a narrow-range quantity needs a scale-free measure rather than a chi-square.

### Step 4: the statistic the paper mentions but does not use

The tool reports **mean absolute deviation**, MAD = (1/9) Σ|pᵈ − eᵈ|, with Nigrini's conformity thresholds of 0.006 (close), 0.012 (acceptable) and 0.015 (marginally acceptable). MAD does not contain n, which is the whole point.

We cannot compute each country's MAD without its digit shares, but the two inequalities from step 2 bound it from both sides: 2D/9 ≤ MAD ≤ √(χ²/100)/9 under the percentage reading. Those windows are narrow enough to decide most rows.

<!-- fig:madwindow -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="For each country the printed chi-square and Kolmogorov-Smirnov values bound the mean absolute deviation between two values. Five countries sit wholly inside the close-conformity band; two do not." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Mean absolute deviation, bounded from the printed pair</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Mean absolute deviation, bounded from the printed pair</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0.000</text><line x1="58" x2="546" y1="184.6" y2="184.6" style="stroke:var(--line)"/><text x="52" y="188.6" text-anchor="end" style="fill:var(--muted)">0.005</text><line x1="58" x2="546" y1="115.3" y2="115.3" style="stroke:var(--line)"/><text x="52" y="119.3" text-anchor="end" style="fill:var(--muted)">0.010</text><line x1="58" x2="546" y1="45.9" y2="45.9" style="stroke:var(--line)"/><text x="52" y="49.9" text-anchor="end" style="fill:var(--muted)">0.015</text><line x1="92.9" x2="92.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="92.9" y="271" text-anchor="middle" style="fill:var(--muted)">BEL</text><line x1="162.6" x2="162.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="162.6" y="271" text-anchor="middle" style="fill:var(--muted)">POL</text><line x1="232.3" x2="232.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="232.3" y="271" text-anchor="middle" style="fill:var(--muted)">AUT</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">CYP</text><line x1="371.7" x2="371.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="371.7" y="271" text-anchor="middle" style="fill:var(--muted)">NLD</text><line x1="441.4" x2="441.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="441.4" y="271" text-anchor="middle" style="fill:var(--muted)">PRT</text><line x1="511.1" x2="511.1" y1="254" y2="258" style="stroke:var(--muted)"/><text x="511.1" y="271" text-anchor="middle" style="fill:var(--muted)">MLT</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Country</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mean absolute deviation</text><line x1="58" x2="546" y1="170.8" y2="170.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="165.8" text-anchor="end" style="fill:var(--muted)">close 0.006</text><line x1="58" x2="546" y1="87.5" y2="87.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="82.5" text-anchor="end" style="fill:var(--muted)">acceptable 0.012</text><line x1="58" x2="546" y1="45.9" y2="45.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="40.9" text-anchor="end" style="fill:var(--muted)">marginal 0.015</text><circle cx="92.9" cy="226.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="221.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="213.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="219.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="217.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="123.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="107.9" r="3" style="fill:var(--c-blog);opacity:1"/><line x1="92.9" x2="92.9" y1="231.2" y2="221.3" style="stroke:var(--c-blog)"/><line x1="162.6" x2="162.6" y1="224.1" y2="219.2" style="stroke:var(--c-blog)"/><line x1="232.3" x2="232.3" y1="219.5" y2="207.3" style="stroke:var(--c-blog)"/><line x1="302" x2="302" y1="232.1" y2="207.1" style="stroke:var(--c-blog)"/><line x1="371.7" x2="371.7" y1="228.7" y2="206.4" style="stroke:var(--c-blog)"/><line x1="441.4" x2="441.4" y1="155.6" y2="91.6" style="stroke:var(--c-blog)"/><line x1="511.1" x2="511.1" y1="151.3" y2="64.6" style="stroke:var(--c-blog)"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The mean absolute deviation for each of the seven countries whose chi-square and Kolmogorov–Smirnov values are both printed, bounded above and below from that pair alone (the bar is the whole range the printed pair allows, not an uncertainty interval). The three dashed lines are the conformity thresholds the tool uses. BEL Belgium, POL Poland, AUT Austria, CYP Cyprus, NLD Netherlands, PRT Portugal, MLT Malta.</figcaption></figure>
<!-- /fig:madwindow -->

| Country | MAD window | verdict |
| --- | --- | --- |
| Cyprus | 0.00158 – 0.00338 | close conformity |
| Belgium | 0.00164 – 0.00235 | close conformity |
| Netherlands | 0.00182 – 0.00343 | close conformity |
| Poland | 0.00216 – 0.00251 | close conformity |
| Austria | 0.00249 – 0.00337 | close conformity |
| Portugal | 0.00709 – 0.01171 | acceptable, not close |
| Malta | 0.00740 – 0.01365 | acceptable to marginal |

Five of the seven lie entirely inside the close-conformity band whatever their sample size, which is a genuinely stronger result than the paper's own p-values give, because it cannot be overturned by a bigger data set. Portugal and Malta lie entirely outside it, and Malta's window reaches into the marginal band. Those are the same two countries the paper's chi-square column ranks worst, by a factor of twelve over the next country — the information was in the table all along; only the scale was wrong.

Malta and Cyprus are also the two the paper singles out as having far fewer segments than the rest, and that cuts the other way for them: a small network genuinely cannot be tested very hard, and for Malta the right conclusion is probably that there is not enough road to decide. Portugal has no such excuse.

## How we made the graphs

The script is `scripts/blog-figures/benford-road-length-chi-square-implies-small-samples.mjs`. It imports `src/lib/sci/benford-law.ts`, the maths behind the Benford's law tool, and uses:

- `expected(1)` and `benford1(d)` for the expected shares in step 1 and in Figure 3;
- `chiSquareP(chi2, 8)` for the p-column check, which is the same regularised incomplete gamma function the tool shows on the page;
- `lead(log10value, 1)` to build the log-uniform worked distribution digit by digit, and `fit(logs, 1)` to produce the chi-square, p, MAD and verdict table in step 3 — the tool's own pipeline, not a formula retyped beside it;
- `MAD_BANDS[1]` for the three conformity thresholds and `CHI_CRIT[8]` for the critical value 15.507.

The chi-square, Kolmogorov–Smirnov and p values are the paper's. The sample-size ceiling, the significance thresholds, the MAD windows and the 1.9868-decade worked example are **ours**. The reading of the paper's chi-square as a statistic on percentages is an inference from its own numbers and is labelled as such throughout.

## How we test the maths

The checks live in `tests/sci-tools/benford-law.mjs` and run with `node tests/sci.mjs`. They pin closed forms rather than decimals:

- the first-digit shares are log₁₀(1 + 1/d) exactly, log₁₀ 2 = 0.3010299957 for the digit 1 and log₁₀(10/9) for the digit 9, and the nine of them sum to 1 to machine precision;
- the second-digit shares sum to 1 as well, and the first-digit share of d equals the sum of the ten first-two-digit shares beginning with d, which ties the three modes of the tool together;
- `chiSquareP` reproduces the tabulated critical values: p = 0.05 at χ² = 15.507 and p = 0.01 at 20.090, both on eight degrees of freedom;
- the chi-square of a fixed set of shares is exactly proportional to the sample size, checked at 5,000, 20,000 and 100,000 on the worked distribution, while its MAD moves by less than 10⁻⁵;
- the published pair for each of the seven countries satisfies χ² ≥ 4 n D² only for n below the ceilings in step 2, and the MAD windows are reproduced from that pair.

The file uses the shared `h.near` and `h.rel` helpers, which record their own results, so each is called on its own line.

## Check it yourself

On the [Benford's law](/science/benford-law/) page:

1. Leave **Which digit** on *First digit*. The chart's expected bars are log₁₀(1 + 1/d): hover them to read 30.10 %, 17.61 %, 12.49 % and so on down to 4.58 %, which is the paper's Table 1 to one decimal.
2. Open **Paste numbers** and paste a column of your own lengths — any separator. The panel reports the sample size, the chi-square with its degrees of freedom and p-value, and the **MAD** with its conformity verdict.
3. Paste the same column twice, so every value appears two times. The shares, the MAD and the verdict do not move; the chi-square and the sample size both double and the p-value falls. That is step 2 of this article in ten seconds.
4. Set **Numbers to test** to a built-in sequence and **How many** to 300, then to 3,000, then to 30,000. Watch the chi-square climb while the MAD settles.
5. Drag the **k** slider, which multiplies every number by a constant. For data spanning a whole number of decades the digit shares barely move; for data spanning 1.99 decades, as in step 3 above, they move visibly — which is the mechanism behind the deviation in Figure 3.
6. Press **Copy summary** to get the sample size, chi-square, p, MAD and verdict as text, so a report can quote all five rather than just the p-value.

## What researchers can use it for

- **Auditing a published Benford table in two lines.** A chi-square printed with a Kolmogorov–Smirnov statistic for the same data gives n ≤ χ²/(4D²). If that ceiling is far below the stated sample size, the chi-square was not computed from counts.
- **Choosing the right statistic before running the test.** Chi-square on tens of thousands of records rejects deviations too small to matter; MAD with published thresholds does not depend on n. Report both, and say which one the conclusion rests on.
- **Turning a non-significant result into a quantitative one.** "p = 1.0000" says nothing; "MAD is between 0.0016 and 0.0024, inside the close-conformity band whatever the sample size" is a result that survives more data.
- **Spotting range effects.** A quantity spanning a non-integer number of decades deviates from Benford by itself, with no data-quality problem at all. Check the span, with [[descriptive-stats]], before concluding anything about the digits.
- **Screening any count-based goodness-of-fit column.** The same n-scaling argument applies to chi-square tests of fitted distributions, contingency tables and digit tests of election or accounting data.

## The fine print

We did not have the paper's digit shares or its per-country sample sizes: the page truncated Table 2 after its first two rows, and the per-country counts of segments are not stated anywhere in the text we could read. Everything here therefore works from the printed chi-square, Kolmogorov–Smirnov and p values, the inequalities relating them, and the paper's own statement about how many segments a modal length class holds. If the printed Kolmogorov–Smirnov values are not one-sample statistics against the Benford cumulative — the paper describes them as such — the sample-size ceiling in step 2 does not apply, and that is the one assumption the argument rests on.

The reading of the chi-square column as a statistic on percentages is our inference, consistent with all seven rows but not stated by the paper. The MAD thresholds are Nigrini's, widely used but not a standard; check your own auditing standard before relying on a threshold. The sample-size dependence of the chi-square test in Benford screening is not a new observation — it was set out at length in *Stats* in 2021, cited in the sources — and nothing here disputes the paper's broad conclusion that EU road-segment lengths are close to Benford. What the recomputation adds is that the conclusion is much stronger than the paper claims for 25 countries, because MAD makes it sample-size-proof, and not supported for Portugal and Malta. All numbers in this article came from running the script named above.
