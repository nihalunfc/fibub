---
title: "How the Guyot method rebuilds patient data from a Kaplan-Meier curve"
seoTitle: "Guyot method explained: patient data from a KM curve"
summary: "How a published survival curve plus its numbers-at-risk table can be turned back into individual times and events, why it works, how accurate it is, and what it is used for in evidence reviews."
tools: [km-curve-reconstruction, graph-digitizer, survival-analysis, meta-analysis]
updated: 2026-12-19
sources:
  - "Guyot P, Ades AE, Ouwens MJNM and Welton NJ (2012), Enhanced secondary analysis of survival data: reconstructing the data from published Kaplan-Meier survival curves, BMC Med Res Methodol 12: 9 (the algorithm; CC BY)."
  - "Wei Y and Royston P (2017), Reconstructing time-to-event data from published Kaplan-Meier curves, Stata J 17: 786-802 (a second implementation and accuracy checks)."
  - "All data in this article are simulated with the tool's own code."
---

The Kaplan-Meier reconstruction tool takes points read off a published survival curve and the numbers-at-risk table printed under it, and rebuilds a list of individual patients (a time and whether they had the event) that reproduces the curve. From that list it redraws the curve, recounts the numbers at risk, and for two arms fits a hazard ratio and runs a log-rank test. This guide explains how the method works and how far to trust it. To read the points off a picture first use the [[graph-digitizer|graph digitiser]]; to analyse the rebuilt data in more ways use [[survival-analysis|survival analysis]]; and to pool hazard ratios from several trials use the [[meta-analysis]] tool.

## What it is

A published Kaplan-Meier curve is a summary of individual data the reader cannot see. But it holds more than it seems:

- Each **drop** in the curve is one or more events. Its size tells you what share of the people at risk had the event then.
- The **numbers-at-risk table** says how many people were still being followed at set times (often every 6 or 12 months).

Between two rows of that table, people leave the risk set for only two reasons: an event or censoring. The drops give the events. Whatever is missing must be censored people. The method by Guyot and colleagues (2012) does this book-keeping interval by interval:

1. Guess how many people were censored in the interval from the curve and the two numbers at risk.
2. Spread those censorings evenly over the interval.
3. Walk along the digitised points, working out at each drop how many events (d) explain it given the people still at risk: d = n × (1 − S(t) ÷ S(before)).
4. Check whether the number left at the end of the interval matches the next row of the table. If not, adjust the censoring guess and repeat until it does.

The last interval has no row after it, so its censoring is set at the average rate of the earlier ones. The output is one row per patient, which you can analyse like real data.

## How to use it

1. Read points along the published curve as **time, survival** pairs (0 to 1 or 0 to 100 %). Click the top and bottom corner of every step.
2. Type the **numbers at risk** as printed, as two columns or two rows.
3. For a second arm, fill in the second box. Or press **Load the example**.
4. Read the rebuilt curves over your points, the table of rebuilt against published numbers at risk, the medians, and for two arms the hazard ratio and log-rank test.
5. Download the **patient-level data** as CSV.

## A worked example

To test the method we need a case where the truth is known. We simulated a study of 300 made-up people (median survival 24 months), drew its Kaplan-Meier curve, and kept only what a reader of the paper would have: points along the curve every half month and the numbers at risk every 6 months:

| Months | 0 | 6 | 12 | 18 | 24 | 30 | 36 | 42 | 48 | 54 |
|---|---|---|---|---|---|---|---|---|---|---|
| At risk | 300 | 250 | 194 | 154 | 122 | 101 | 83 | 46 | 24 | 12 |

Rebuilding from those alone gives 300 people with 178 events, against 181 in the original. Survival at 12, 24, 36 and 48 months comes out at 73.7 %, 51.3 %, 37.4 % and 25.0 %, against 73.8 %, 51.4 %, 37.3 % and 24.9 % in the original: within 0.1 points. The median is 26.5 months in both.

## Checked with the tools

Both curves come from the tool's own code (`guyot()` in `src/lib/sci/survtools.ts`, and the site's Kaplan-Meier function).

<!-- fig:rt -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The rebuilt curve lies on top of the original; at 12, 24, 36 and 48 months they differ by less than half a percentage point." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Original and rebuilt Kaplan-Meier curves</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Original and rebuilt Kaplan-Meier curves</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Months</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Event-free (%)</text><path d="M58 50L62.1 54.7L66.1 54.7L70.2 56.1L74.3 59.5L78.3 60.9L82.4 65L86.5 65.7L90.5 67L94.6 69.1L98.7 70.5L102.7 70.5L106.8 74.8L110.9 76.2L114.9 79.8L119 82L123.1 87.9L127.1 90.1L131.2 91.6L135.3 93.1L139.3 93.9L143.4 94.6L147.5 95.4L151.5 99.2L155.6 103L159.7 103L163.7 107.7L167.8 109.2L171.9 112.3L175.9 113.9L180 117L184.1 117.8L188.1 120.2L192.2 121L196.3 121L200.3 124.2L204.4 125.9L208.5 129.2L212.5 133.3L216.6 135.7L220.7 138.2L224.7 140.7L228.8 142.4L232.9 143.2L236.9 145.7L241 146.6L245.1 148.3L249.1 148.3L253.2 148.3L257.3 149.1L261.3 149.1L265.4 149.1L269.5 149.9L273.5 151.7L277.6 152.5L281.7 155.1L285.7 156.9L289.8 157.7L293.9 158.6L297.9 159.5L302 162.2L306.1 163.9L310.1 164.8L314.2 166.6L318.3 168.4L322.3 168.4L326.4 170.2L330.5 171.1L334.5 172L338.6 173.8L342.7 175.7L346.7 175.7L350.8 176.6L354.9 176.6L358.9 177.5L363 177.5L367.1 178.5L371.1 180.7L375.2 181.8L379.3 181.8L383.3 184.2L387.4 185.4L391.5 185.4L395.5 186.7L399.6 189.4L403.7 189.4L407.7 189.4L411.8 190.9L415.9 192.5L419.9 195.8L424 197.7L428.1 197.7L432.1 197.7L436.2 197.7L440.3 197.7L444.3 201.7L448.4 201.7L452.5 201.7L456.5 201.7L460.6 201.7L464.7 204.2L468.7 204.2L472.8 204.2L476.9 204.2L480.9 204.2L485 204.2L489.1 204.2L493.1 204.2L497.2 204.2L501.3 204.2L505.3 204.2L509.4 204.2L513.5 204.2L517.5 204.2L521.6 204.2L525.7 204.2L529.7 204.2L533.8 204.2L537.9 204.2L541.9 204.2L546 204.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L62.1 54.7L66.1 54.7L70.2 56.1L74.3 59.6L78.3 60.9L82.4 65.1L86.5 65.8L90.5 67.2L94.6 69.4L98.7 70.8L102.7 70.8L106.8 74.4L110.9 75.9L114.9 79.6L119 81.8L123.1 87.7L127.1 90L131.2 91.5L135.3 93L139.3 93.7L143.4 94.5L147.5 95.3L151.5 99.2L155.6 103.1L159.7 103.1L163.7 107.9L167.8 109.5L171.9 112.7L175.9 113.5L180 116.7L184.1 117.5L188.1 120L192.2 120.8L196.3 120.8L200.3 124.1L204.4 125.8L208.5 129.1L212.5 133.3L216.6 135.8L220.7 138.3L224.7 140.8L228.8 142.5L232.9 143.3L236.9 145.8L241 146.7L245.1 148.4L249.1 148.4L253.2 148.4L257.3 149.2L261.3 149.2L265.4 149.2L269.5 150.1L273.5 151.8L277.6 152.7L281.7 155.4L285.7 157.2L289.8 158.1L293.9 159L297.9 159.9L302 161.7L306.1 163.5L310.1 164.5L314.2 166.3L318.3 168.1L322.3 168.1L326.4 169.9L330.5 170.9L334.5 171.8L338.6 173.6L342.7 175.5L346.7 175.5L350.8 176.4L354.9 176.4L358.9 177.4L363 177.4L367.1 178.4L371.1 180.5L375.2 181.6L379.3 181.6L383.3 184L387.4 185.3L391.5 185.3L395.5 186.7L399.6 189.5L403.7 189.5L407.7 189.5L411.8 191L415.9 192.6L419.9 195.8L424 197.5L428.1 197.5L432.1 197.5L436.2 197.5L440.3 197.5L444.3 201.5L448.4 201.5L452.5 201.5L456.5 201.5L460.6 201.5L464.7 204.1L468.7 204.1L472.8 204.1L476.9 204.1L480.9 204.1L485 204.1L489.1 204.1L493.1 204.1L497.2 204.1L501.3 204.1L505.3 204.1L509.4 204.1L513.5 204.1L517.5 204.1L521.6 204.1L525.7 204.1L529.7 204.1L533.8 204.1L537.9 204.1L541.9 204.1L546 204.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Original (300 simulated people)</text><line x1="307.2" x2="319.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="323.2" y="40" style="fill:var(--muted)">Rebuilt with the Guyot method</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A round trip with simulated data: the original curve, and the curve from 300 people rebuilt from its points and a numbers-at-risk table every 6 months. Events: 181 original, 178 rebuilt.</figcaption></figure>
<!-- /fig:rt -->

The rebuilt curve sits on top of the original. With real papers the error is usually larger, because points are clicked by hand on a small image, but published checks of the method find hazard ratios and medians typically within a few per cent of the real ones.

## Where it is used

- **Health technology assessment.** Agencies such as NICE fit survival models to rebuilt trial data to estimate life-years and cost-effectiveness.
- **Meta-analysis.** When trials report only curves, rebuilt data give hazard ratios that can be pooled.
- **Checking papers.** Rebuilding lets a reader see whether reported medians and hazard ratios match the curves.
- **Teaching.** Students get realistic patient-level data from famous trials to practise on.

## Common mistakes

1. **Clicking only the top of each step.** Without the bottom corners, the method cannot see the size of each drop.
2. **Skipping the numbers at risk.** Without them the censoring is guesswork; the method needs at least the starting number.
3. **Points that go up.** Survival never rises; the tool flattens any such point, but check your clicks.
4. **Treating rebuilt data as real.** They match the curve, not the individual patients; covariates such as age are not recovered.

## Questions people ask

**Is it legal to rebuild data from a paper?** The rebuilt numbers are your own estimate from a published figure, a long-standing method in evidence synthesis. Cite the paper you used.

**How many points should I click?** Enough to catch every visible step; 50 to 150 per curve is typical.

**What if there is no numbers-at-risk table?** Give at least the number at time 0. The method then has to guess all the censoring from the shape of the curve, so the result is much less certain.
