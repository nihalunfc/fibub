---
title: "Colour etching, EBSD and XRD agree on a steel's retained austenite"
summary: "A 2021 study measured retained austenite in a multiphase steel three ways and got 13.4, 15.3 and 18.0 %. We show the three agree within 1.7 sigma, and that the quoted flat error bars cannot be point-counting errors."
tools: [phase-fraction, uncertainty-calculator, point-counter, grain-size-intercept]
updated: 2026-11-30
sources:
  - "Pashangeh, S., Ghasemi Banadkouki, S. S., Besharati, F., Mehrabi, F., Somani, M. and Komi, J. (2021), Color Light Metallography Versus Electron Microscopy for Detecting and Estimating Various Phases in a High-Strength Multiphase Steel, Metals 11(6): 855, doi:10.3390/met11060855. Licence CC BY 4.0, stated in the article footer and confirmed on the Crossref record (checked 2026-11-30); the MDPI page's rights metadata says CC BY 3.0, and Crossref is authoritative. No correction or retraction in the Crossref record. Values used here, from the paper's Table 4 and text: retained austenite 12.8 % (triple-step etch), 13.4 % (quadruple-step etch), 15.3 % (EBSD) and 18.0 % (XRD); martensite 15 % (triple-step) and 18.5 % (quadruple-step); bainite 72.2 % (triple-step) and 68.1 % (quadruple-step); stated uncertainties of +/- 2.5 for every light-microscopy row, +/- 2 for FE-SEM, +/- 1.5 for EBSD and +/- 1 for XRD; at least five representative areas of 200 x 200 micrometres each, analysed in ImageJ in the manner of ASTM E562; an EBSD scan of 50 x 50 micrometres at a 150 nm step; resolution limits given as about 0.2 micrometres for light microscopy and about 0.08 micrometres for EBSD; the Conclusions quote the quadruple-step value as 13.34 vol. %."
  - "The binomial standard error of a systematic point count, sqrt(P(1-P)/N), and the Student-t interval over fields, follow the general statistics of point counting in the manner of ASTM E562. fibub is not affiliated with ASTM and this page is not the standard."
  - "Student-t quantiles from fibub's own implementation in src/lib/sci/stats.ts, checked against SciPy."
paper:
  title: "Color Light Metallography Versus Electron Microscopy for Detecting and Estimating Various Phases in a High-Strength Multiphase Steel"
  authors: "Pashangeh S, Ghasemi Banadkouki SS, Besharati F, Mehrabi F, Somani M, Komi J"
  journal: "Metals"
  year: 2021
  doi: "10.3390/met11060855"
  url: "https://www.mdpi.com/2075-4701/11/6/855"
  licence: "CC BY 4.0"
  reviewed: true
---

Retained austenite is the phase that makes a modern high-strength steel both strong and formable, and measuring how much of it there is decides whether a heat treatment worked. The usual instruments are X-ray diffraction and electron backscatter diffraction, both expensive. A 2021 paper in *Metals* asked whether careful **colour etching** under an ordinary light microscope can do the same job, and reported 13.4 vol. % retained austenite against 15.3 % by EBSD and 18.0 % by XRD. The numbers look different, and the paper does not say whether that difference matters. We put its own quoted uncertainties through the counting statistics behind fibub's [[phase-fraction]] tool and found the three methods agree within **1.7 standard deviations**, which supports the paper's conclusion. We also found that the quoted error bars, a flat ± 2.5 on every light-microscopy number, **cannot** be point-counting standard errors, and we show what they most likely are instead. For the error arithmetic on its own see [[uncertainty-calculator]], and for the manual version of the same measurement, [[point-counter]].

## The paper in brief

The material is a DIN 1.5025 steel sheet given a heat treatment that leaves a mixture of bainite, martensite and retained austenite. The problem is that all three look much alike in black and white. The authors worked through a ladder of **tint etching** recipes, single-step (2 % nital, Vilella's, Marble's), then double, triple and quadruple-step sequences, that stain each phase a different colour by growing interference films of different thickness on them. The phases were then measured in ImageJ over at least five representative areas of 200 × 200 µm each, in the manner of ASTM E562, and compared with FE-SEM, EBSD and XRD on the same sample.

The paper's headline, from its Table 4 and Conclusions:

| Method | Retained austenite | Martensite | Bainite |
|---|---|---|---|
| Triple-step etch, light microscope | 12.8 ± 2.5 % | 15 ± 2.5 % | 72.2 ± 2.5 % |
| Quadruple-step etch, light microscope | 13.4 ± 2.5 % | 18.5 ± 2.5 % | 68.1 ± 2.5 % |
| EBSD | 15.3 ± 1.5 % | not resolved | not resolved |
| XRD | 18.0 ± 1.0 % | not resolved | not resolved |

The single-step etches could not separate the three phases at all, and FE-SEM gave 63.7 ± 2 % bainite with the rest lumped as martensite plus austenite. Those are the paper's own stated values, quoted as facts; the article's tables are text on the publisher's page, and nothing here reproduces them beyond the figures above.

## Checked with the tools

### Do the three methods actually disagree?

The three retained-austenite numbers differ by up to 4.6 percentage points, which looks like a lot for a phase that is only about 15 % of the material. But each carries an uncertainty, and the sensible test is how many combined standard deviations apart they are. Adding the two uncertainties in quadrature, the way [[uncertainty-calculator]] does:

| Pair | Difference | Combined uncertainty | In standard deviations |
|---|---|---|---|
| XRD − light microscope (quadruple) | 4.6 pp | 2.69 pp | **1.71** |
| XRD − EBSD | 2.7 pp | 1.80 pp | **1.50** |
| EBSD − light microscope (quadruple) | 1.9 pp | 2.92 pp | **0.65** |

Nothing here reaches two standard deviations, so on the paper's own numbers the three methods are mutually consistent, and the colour-etching result is not an outlier. That is the paper's claim, made quantitative, and it holds.

There is also a pattern in the ordering that is better than coincidence. The paper states the spatial resolution of its light microscopy as about **0.2 µm** and of EBSD as about **0.08 µm**, while XRD has no spatial resolution limit at all: it sees the diffracted signal from every austenite film, however thin. Retained austenite in this kind of steel sits partly as films a few tens of nanometres thick between bainite laths, and a method that cannot resolve those films must miss some. So the expected ordering is light microscope < EBSD < XRD, and the measurements are **13.4 < 15.3 < 18.0**: monotonic, in exactly that order. Three numbers in the right order is weak evidence on its own, but it is the right kind of weak evidence, and it means the residual spread is probably a real resolution effect rather than noise.

### The ± 2.5 cannot be a point-counting error

Now the part that does not hold up, and it is worth being precise about why, because it is a mistake that is easy to make in any area-fraction measurement.

A systematic point count works like this: lay a grid of N points over the field, count how many land on the phase, and the fraction is P = hits ÷ N. Because each point is a yes-or-no trial, the standard error is binomial:

**SE = √(P (1 − P) ÷ N)**

That is the formula the [[phase-fraction]] tool reports beside every fraction, and the thing to notice is the P(1 − P): **the error depends on the fraction**. It is largest at 50 % and shrinks towards 0 % and 100 %.

The paper quotes **the same ± 2.5** for a 13.4 % phase, an 18.5 % phase and a 68.1 % phase measured on the same images. Those three cannot share one counting error. Turning the formula round to ask how many points each would need for a ± 2.5 standard error:

| Phase, quadruple-step etch | Fraction | Points needed for SE = 2.5 pp |
|---|---|---|
| Retained austenite | 13.4 % | **186** |
| Martensite | 18.5 % | **241** |
| Bainite | 68.1 % | **348** |

<!-- fig:se -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The binomial standard error of a point count against the phase fraction, for 121, 361 and 2500 points. It peaks at 50 per cent and falls towards both ends, so one flat error bar cannot serve three different fractions measured on the same images." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A point count’s error depends on the fraction it measures</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A point count’s error depends on the fraction it measures</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180.5" y2="180.5" style="stroke:var(--line)"/><text x="52" y="184.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="98.9" y2="98.9" style="stroke:var(--line)"/><text x="52" y="102.9" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Phase fraction (%)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Point-count standard error (percentage points)</text><line x1="58" x2="546" y1="160.1" y2="160.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="155.1" text-anchor="end" style="fill:var(--muted)">the paper’s flat ± 2.5</text><line x1="123.4" x2="123.4" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="127.4" y="62" text-anchor="start" style="fill:var(--muted)">13.4</text><line x1="148.3" x2="148.3" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="152.3" y="78" text-anchor="start" style="fill:var(--muted)">18.5</text><line x1="390.3" x2="390.3" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="386.3" y="94" text-anchor="end" style="fill:var(--muted)">68.1</text><path d="M67.8 214.7L72.6 195.7L77.5 188.2L82.4 181.5L87.3 175.5L92.2 169.9L97 160L101.9 155.4L106.8 151.2L111.7 147.2L116.6 139.9L121.4 136.5L126.3 133.2L131.2 130.1L136.1 127.2L141 121.6L145.8 119.1L150.7 116.6L155.6 114.2L160.5 111.9L165.4 107.7L170.2 105.7L175.1 103.8L180 102L184.9 100.2L189.8 96.9L194.6 95.4L199.5 93.9L204.4 92.6L209.3 90L214.2 88.8L219 87.6L223.9 86.6L228.8 85.6L233.7 83.7L238.6 82.9L243.4 82.1L248.3 81.4L253.2 80.7L258.1 79.5L263 79L267.8 78.5L272.7 78.1L277.6 77.8L282.5 77.2L287.4 77L292.2 76.8L297.1 76.7L302 76.7L306.9 76.7L311.8 76.8L316.6 77L321.5 77.2L326.4 77.8L331.3 78.1L336.2 78.5L341 79L345.9 79.5L350.8 80.7L355.7 81.4L360.6 82.1L365.4 82.9L370.3 83.7L375.2 85.6L380.1 86.6L385 87.6L389.8 88.8L394.7 90L399.6 92.6L404.5 93.9L409.4 95.4L414.2 96.9L419.1 100.2L424 102L428.9 103.8L433.8 105.7L438.6 107.7L443.5 111.9L448.4 114.2L453.3 116.6L458.2 119.1L463 121.6L467.9 127.2L472.8 130.1L477.7 133.2L482.6 136.5L487.4 139.9L492.3 147.2L497.2 151.2L502.1 155.4L507 160L511.8 169.9L516.7 175.5L521.6 181.5L526.5 188.2L531.4 195.7L536.2 214.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M67.8 232.4L72.6 225.1L77.5 220.6L82.4 215.3L87.3 210.7L92.2 207.5L97 203.7L101.9 201L106.8 197.7L111.7 194.6L116.6 192.5L121.4 189.8L126.3 187.3L131.2 185.5L136.1 183.2L141 181.6L145.8 179.6L150.7 177.6L155.6 176.3L160.5 174.5L165.4 173.3L170.2 171.7L175.1 170.2L180 169.2L184.9 167.8L189.8 166.9L194.6 165.7L199.5 164.5L204.4 163.7L209.3 162.7L214.2 161.8L219 161.1L223.9 160.3L228.8 159.7L233.7 159L238.6 158.3L243.4 157.9L248.3 157.3L253.2 156.9L258.1 156.5L263 156.1L267.8 155.8L272.7 155.5L277.6 155.3L282.5 155.1L287.4 154.9L292.2 154.8L297.1 154.7L302 154.7L306.9 154.7L311.8 154.8L316.6 154.9L321.5 155.1L326.4 155.3L331.3 155.5L336.2 155.8L341 156.1L345.9 156.5L350.8 156.9L355.7 157.3L360.6 157.9L365.4 158.3L370.3 159L375.2 159.7L380.1 160.3L385 161.1L389.8 161.8L394.7 162.7L399.6 163.7L404.5 164.5L409.4 165.7L414.2 166.9L419.1 167.8L424 169.2L428.9 170.2L433.8 171.7L438.6 173.3L443.5 174.5L448.4 176.3L453.3 177.6L458.2 179.6L463 181.6L467.9 183.2L472.8 185.5L477.7 187.3L482.6 189.8L487.4 192.5L492.3 194.6L497.2 197.7L502.1 201L507 203.7L511.8 207.5L516.7 210.7L521.6 215.3L526.5 220.6L531.4 225.1L536.2 232.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M67.8 250.6L72.6 248.1L77.5 246L82.4 244.2L87.3 242.6L92.2 241.2L97 239.9L101.9 238.7L106.8 237.5L111.7 236.5L116.6 235.5L121.4 234.6L126.3 233.7L131.2 232.9L136.1 232.1L141 231.4L145.8 230.7L150.7 230L155.6 229.4L160.5 228.8L165.4 228.2L170.2 227.7L175.1 227.2L180 226.7L184.9 226.2L189.8 225.8L194.6 225.4L199.5 225L204.4 224.6L209.3 224.3L214.2 224L219 223.7L223.9 223.4L228.8 223.1L233.7 222.9L238.6 222.6L243.4 222.4L248.3 222.2L253.2 222.1L258.1 221.9L263 221.8L267.8 221.6L272.7 221.5L277.6 221.4L282.5 221.4L287.4 221.3L292.2 221.3L297.1 221.2L302 221.2L306.9 221.2L311.8 221.3L316.6 221.3L321.5 221.4L326.4 221.4L331.3 221.5L336.2 221.6L341 221.8L345.9 221.9L350.8 222.1L355.7 222.2L360.6 222.4L365.4 222.6L370.3 222.9L375.2 223.1L380.1 223.4L385 223.7L389.8 224L394.7 224.3L399.6 224.6L404.5 225L409.4 225.4L414.2 225.8L419.1 226.2L424 226.7L428.9 227.2L433.8 227.7L438.6 228.2L443.5 228.8L448.4 229.4L453.3 230L458.2 230.7L463 231.4L467.9 232.1L472.8 232.9L477.7 233.7L482.6 234.6L487.4 235.5L492.3 236.5L497.2 237.5L502.1 238.7L507 239.9L511.8 241.2L516.7 242.6L521.6 244.2L526.5 246L531.4 248.1L536.2 250.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">121 points</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">361 points</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="270" y="40" style="fill:var(--muted)">2500 points</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The point-count standard error the Phase fraction tool reports, against the fraction being measured, for three grid sizes. The dashed horizontal line is the flat ± 2.5 the paper quotes for every light-microscopy value; the vertical lines are its three quadruple-step fractions. No single grid puts all three on the flat line. Not the paper's data.</figcaption></figure>
<!-- /fig:se -->

Three different answers from one image set, so one flat ± 2.5 is not a point count. There is a second, stronger argument that needs no assumption about N at all. Every row of the paper's table **sums to exactly 100 %**: 13.4 + 18.5 + 68.1 = 100.0, and the same for the triple-step, double-step, FE-SEM, EBSD and XRD rows. The fractions are therefore normalised, not independent. If three independent measurements each carried a standard error of 2.5 pp, their sum would carry 2.5 × √3 = **4.33 pp** of uncertainty. But the sum is exactly 100 with no uncertainty whatever. Independent ± 2.5 error bars on a closed set are impossible.

So what is the ± 2.5? The most likely reading is a **quoted technique uncertainty**: a figure the authors attach to a method, not to a measurement, which is also why it steps neatly down the table by instrument (± 2.5 for light microscopy, ± 2 for FE-SEM, ± 1.5 for EBSD, ± 1 for XRD) rather than varying with the phase. That is a perfectly reasonable thing to publish, and for the cross-method comparison above it is the right thing to use. It just should not be read as a counting error.

There is one further reading that fits arithmetically, and it is worth recording. The paper says it used **at least five** areas. If ± 2.5 were a 95 % confidence interval from five fields, then with Student's t at four degrees of freedom (2.776) the between-field standard deviation would have to be

2.5 × √5 ÷ 2.776 = **2.01 percentage points**

which is an entirely plausible field-to-field spread for a 200 × 200 µm field of this kind of microstructure. That interpretation is self-consistent, applies equally to all three phases (a field-to-field spread is dominated by real structural variation, not by binomial noise), and would explain the flat value. The [[phase-fraction]] tool reports this second error estimate too, as a Student-t interval over tiles, precisely because the two numbers answer different questions: the point-count error asks "did I count enough points on this image?" and the field interval asks "is this image representative of the sample?"

### How many points a 13 % phase really needs

The practical consequence is worth a table of its own, because it is the number nobody checks. ASTM-style point counting is usually judged by **relative accuracy**: the confidence interval as a percentage of the fraction itself, with 10 % a common target. At a flat ± 2.5 the paper's three phases come out at:

| Phase | Fraction | Relative accuracy at ± 2.5 pp |
|---|---|---|
| Retained austenite | 13.4 % | **18.7 %** |
| Martensite | 18.5 % | **13.5 %** |
| Bainite | 68.1 % | **3.7 %** |

The major phase is measured well; the minor phase, which is the one the paper is about, is not. And getting it there is expensive:

<!-- fig:points -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Relative accuracy at 95 per cent confidence against the number of points counted, for phases at 13.4, 18.5 and 68.1 per cent. The 68 per cent phase reaches a 10 per cent relative accuracy at about 180 points, the 13.4 per cent phase only at about 2500." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many points each phase needs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many points each phase needs</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.5" y2="211.5" style="stroke:var(--line)"/><text x="52" y="215.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="60.1" y2="60.1" style="stroke:var(--line)"/><text x="52" y="64.1" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="121.8" x2="121.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="121.8" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="185.7" x2="185.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="185.7" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="270.1" x2="270.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="270.1" y="279" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="333.9" x2="333.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="333.9" y="279" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="397.8" x2="397.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="397.8" y="279" text-anchor="middle" style="fill:var(--muted)">1000</text><line x1="482.2" x2="482.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="482.2" y="279" text-anchor="middle" style="fill:var(--muted)">2500</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">5000</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Points counted (all fields together)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Relative accuracy, 95 % (%)</text><line x1="58" x2="546" y1="211.5" y2="211.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="206.5" text-anchor="end" style="fill:var(--muted)">10 % target</text><path d="M58 -217.8L58 -217.8L58 -217.8L91.6 -163.5L91.6 -163.5L91.6 -163.5L120 -107.1L120 -107.1L120 -107.1L120 -107.1L144.6 -58.8L144.6 -58.8L166.3 -19L166.3 -19L166.3 -19L185.7 13.7L185.7 13.7L203.2 34.6L203.2 34.6L219.3 53.8L219.3 53.8L234 67.3L234 67.3L247.7 83.1L260.4 94.7L260.4 94.7L272.3 105.4L283.4 113.6L294 122.8L294 122.8L303.9 130.1L313.4 135.9L322.4 142.3L330.9 147.6L339.1 152.6L347 157.3L354.5 161.3L361.7 165.1L375.3 172.2L381.8 175.2L388.1 178L394.1 180.8L405.6 185.8L411.1 188L421.6 192.1L431.6 195.9L436.4 197.5L445.6 200.7L454.4 203.5L462.7 206.1L470.8 208.5L478.4 210.7L489.4 213.7L496.3 215.4L503 217.1L512.6 219.4L521.8 221.4L530.5 223.3L538.8 225" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 -165.8L58 -165.8L58 -165.8L91.6 -90.7L91.6 -90.7L91.6 -90.7L120 -33.8L120 -33.8L120 -33.8L120 -33.8L144.6 1.1L144.6 1.1L166.3 31.2L166.3 31.2L166.3 31.2L185.7 52.2L185.7 52.2L203.2 74.5L203.2 74.5L219.3 88.1L219.3 88.1L234 102.8L234 102.8L247.7 114.1L260.4 123.1L260.4 123.1L272.3 132.6L283.4 140.3L294 146.6L294 146.6L303.9 152.6L313.4 158.2L322.4 162.9L330.9 167.4L339.1 171.7L347 175.3L354.5 178.8L361.7 182.1L375.3 187.8L381.8 190.3L388.1 192.7L394.1 195L405.6 199.1L411.1 200.9L421.6 204.3L431.6 207.4L436.4 208.8L445.6 211.4L454.4 213.7L462.7 215.8L470.8 217.8L478.4 219.6L489.4 222.1L496.3 223.6L503 224.9L512.6 226.8L521.8 228.5L530.5 230L538.8 231.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 126.5L58 126.5L58 126.5L91.6 150.5L91.6 150.5L91.6 150.5L120 164.7L120 164.7L120 164.7L120 164.7L144.6 177.8L144.6 177.8L166.3 186.6L166.3 186.6L166.3 186.6L185.7 194.2L185.7 194.2L203.2 200.3L203.2 200.3L219.3 205.6L219.3 205.6L234 209.9L234 209.9L247.7 213.5L260.4 216.8L260.4 216.8L272.3 219.6L283.4 222.2L294 224.4L294 224.4L303.9 226.4L313.4 228.1L322.4 229.7L330.9 231.2L339.1 232.5L347 233.8L354.5 234.9L361.7 235.9L375.3 237.8L381.8 238.7L388.1 239.4L394.1 240.1L405.6 241.5L411.1 242.1L421.6 243.2L431.6 244.2L436.4 244.6L445.6 245.5L454.4 246.3L462.7 247L470.8 247.6L478.4 248.2L489.4 249L496.3 249.5L503 249.9L512.6 250.5L521.8 251.1L530.5 251.6L538.8 252" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Retained</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">Martensite</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">Bainite</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Relative accuracy (the 95 % interval as a percentage of the fraction) against the number of points counted, from the same tool, for the paper's three phases. A minor phase costs an order of magnitude more points than a major one for the same relative accuracy.</figcaption></figure>
<!-- /fig:points -->

To reach a 10 % relative accuracy at 95 % confidence, a 68 % phase needs about **180** points, but a 13.4 % phase needs about **2,500**. A conventional 5 × 5 grid on each of five fields gives 125 points in total, which at 68.1 % is already a ± 4.2 pp standard error, worse than the paper's quoted figure. Even a 9 × 9 grid on five fields (405 points) only gets the bainite to ± 2.3 pp. **Minor phases are what point counting is bad at**, and the remedy is more points and more fields, not a better etch.

| Check | The paper states | What the tools give |
|---|---|---|
| Row sums | not stated | every row sums to exactly 100.0 % |
| Three methods on retained austenite | 13.4, 15.3, 18.0 % | consistent: 1.71, 1.50 and 0.65 σ apart |
| Ordering against resolution | 0.2 µm (LOM), 0.08 µm (EBSD), none (XRD) | 13.4 < 15.3 < 18.0, monotonic in resolution |
| ± 2.5 as a point-count error | implied | impossible: needs 186, 241 and 348 points for the same three phases |
| ± 2.5 on a closed triple | implied independent | impossible: would make the sum 100 ± 4.33 |
| ± 2.5 as a 95 % interval over 5 fields | plausible reading | needs a between-field SD of 2.01 pp: self-consistent |
| Relative accuracy | not stated | 18.7 % on the austenite, 3.7 % on the bainite |
| Points for 10 % relative accuracy | not stated | about 2,500 at 13.4 %, about 180 at 68.1 % |
| Conclusions figure | 13.34 vol. % | four significant figures on a ± 2.5 measurement |

That last row is a small thing but worth fixing in any paper: a value with an uncertainty of 2.5 should be written 13 %, or 13.4 % at most. **13.34 vol. %** claims a precision 250 times finer than the stated error bar.

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/phase-fraction-flat-error-bars-cannot-be-point-count-standard-errors.mjs` in fibub's public code. It calls `pointCount` from `src/lib/sci/phasefrac.ts`, the maths behind the [[phase-fraction]] tool, and `tInv` from `src/lib/sci/stats.ts`. Every standard error plotted is a real return value from `pointCount`: the script builds a classified array whose grid points hit the phase in the required number of cases, runs the tool's point count over it, and plots what comes back, rather than typing the formula into the chart.

Inputs taken from the paper: the phase fractions and quoted uncertainties in the table above, the five 200 × 200 µm fields, the stated resolution limits and the 13.34 vol. % figure in the Conclusions. **Our assumptions**: that the quoted ± values are meant as one standard deviation when combining two methods in quadrature (if they are 95 % intervals instead, the methods agree even more comfortably); that a 10 % relative accuracy at 95 % confidence is a reasonable target, which is a convention and not a rule; and that the retained austenite measured by light microscopy and by EBSD is the same population, which the resolution discussion then qualifies. Nothing is fitted to any data of the paper, and no table or figure of the paper is reproduced.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/phase-fraction.mjs` on every change to fibub. It pins the image-analysis maths against independent calculations:

- The Otsu and multi-level Otsu thresholds match scikit-image, and an exhaustive float64 search in Python.
- The area fractions, point counts and field-to-field intervals match NumPy and SciPy on a test image, and the CIELAB colour distances match scikit-image.

New with this article, in the same file:

- The binomial standard error must depend on the fraction: at 2,500 points, 13.4 % must give **0.681 pp** and 68.1 % must give **0.932 pp**, so the ratio of the two is **1.368** and not 1.
- The points needed for a 2.5 pp standard error must be **186, 241 and 348** at 13.4 %, 18.5 % and 68.1 %.
- A 5 × 5 grid giving 125 points at 68.1 % must give a **4.17 pp** standard error, and a 9 × 9 grid over the same five fields (405 points) **2.32 pp**.
- The Student-t quantile at four degrees of freedom and 97.5 % must be **2.77645**, so a ± 2.5 interval over five fields implies a between-field standard deviation of **2.0134**.
- Three independent 2.5 pp errors must give **4.330 pp** on their sum, which a closed set cannot have.

## Check it yourself

On the [[phase-fraction]] page, with its own drawn example micrograph:

1. Press **Use the example** in **Micrograph**. A made-up two-phase structure with pores appears at 0.2 µm per pixel, the same pixel scale as the paper's light microscopy resolution.
2. In **Phases**, leave *Split by* on **Grey level** and *Number of phases* on **3**, and name them in *Phase names, darkest first, comma separated*: **pores, dark, light**.
3. Set *Point grid (points across)* to **5**. The results show each phase's fraction with its point-count standard error from just 25 points: the errors are large, and they are **different for each phase**, biggest for the phase nearest 50 %.
4. Change *Point grid (points across)* to **25** (625 points). Every standard error falls by a factor of five, because the error goes as 1 ÷ √N, and the differences between phases stay.
5. Set *Fields (tiles across)* to **3** (nine fields) and *Confidence* to **95 %**. A second error estimate appears: the field-to-field interval, which does **not** fall as fast with more points, because it measures how much the structure varies across the image rather than how many points you laid down.
6. Compare the two columns for the smallest phase. If they are far apart, the measurement is limited by the structure, not the counting, and the answer is more fields. That is the diagnosis the paper's flat ± 2.5 hides.

## What researchers can use it for

- **Deciding how many points and fields a measurement needs, before taking the images.** Put the fraction you expect into the [[phase-fraction]] tool's point-count error and read the standard error for your grid. For a minor phase the honest answer is usually thousands of points, and it is much cheaper to learn that first.
- **Separating counting error from sampling error.** The tool gives both, and they have different remedies: more points on the same image, or more images. A paper that quotes only one number cannot tell its reader which one was the limit.
- **Checking a published phase table.** Rows that sum to exactly 100 % are normalised, so their error bars cannot be independent. That single observation is worth making about any phase, mineral or composition table before building on it.
- **Comparing methods fairly.** Combine the quoted uncertainties in quadrature with [[uncertainty-calculator]] before concluding that two instruments disagree. Here three methods spanning 4.6 percentage points turn out to agree.
- **Teaching the Delesse principle and binomial counting together.** Area fraction equals volume fraction for a random section, and the error of an area fraction is a coin-flipping problem. Both ideas land better on a real micrograph than on a blackboard, and [[point-counter]] lets a class do it by hand first.

## The fine print

This article recomputes values from those the paper states in its text and Table 4; it does not reproduce the paper's data or images, and nothing of the paper is copied. The paper does not define its ± values, so our discussion of what they can and cannot be is an inference from the numbers, not a statement about the authors' intent; we give the reading that fits, and say so.

The [[phase-fraction]] tool is not ASTM E562 and fibub is not affiliated with ASTM. Its point-count error and field interval follow the general statistics of systematic point counting; any measurement that has to meet a standard should be done to that standard. An image opened in the tool is read in the browser only and is never uploaded.

The paper is open access under CC BY 4.0, stated in its own footer and confirmed on its Crossref record on 2026-11-30, which carries no correction or retraction. The MDPI page's rights metadata says CC BY 3.0, a known error in MDPI's metadata.
