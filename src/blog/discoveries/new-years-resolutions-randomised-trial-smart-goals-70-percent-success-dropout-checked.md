---
title: "New Year's resolutions: 59% kept theirs in a one-year trial, and SMART goals gave no clear gain"
summary: "In a Swedish trial, 59% of those who replied after a year had kept their resolution. The 70% for SMART goals shrinks to 49% when everyone who joined is counted."
tools: [odds-risk-ratio, sample-size, p-value-adjuster, hypothesis-tests]
updated: 2026-12-31
published: 2027-01-01
sources:
  - "Oscarsson, M., Rozental, A., Andersson, G. and Carlbring, P. (2026), Brief interventions to support New Year's resolutions: A four-arm randomized controlled study with monthly follow-up over 12 months, PLOS One 21(12), e0356164. Licence CC BY 4.0, checked in Crossref and on the PubMed Central copy (PMC13916913), 2026-12-31. Values used: group sizes at randomisation, at the first questionnaire and at 12 months; numbers of successes; the paper's tests and odds ratios; model means for January and December; threshold of 70 % adherence."
  - "Press coverage: ScienceDaily, 30 December 2026 (81 % by the end of January, 67 % by April)."
  - "Our assumptions: a simple two-group comparison without covariates, and about 117 people per group for the power sums. The supplement was not read."
paper:
  title: "Brief interventions to support New Year's resolutions: A four-arm randomized controlled study with monthly follow-up over 12 months"
  authors: "Oscarsson M, Rozental A, Andersson G, Carlbring P"
  journal: "PLOS One"
  year: 2026
  doi: "10.1371/journal.pone.0356164"
  url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0356164"
  licence: "CC BY 4.0"
  reviewed: true
---

Do New Year's resolutions work? A new trial followed Swedish adults for a full year, and the headline is cheerful: **59 %** of the people who replied at the end had kept theirs. People taught to set **SMART goals** (specific, measurable, achievable, relevant, time-bound) did best, at **70 %**. The authors say this lead is not firm evidence. We rebuilt it from the counts to see why, with the [[odds-risk-ratio]] tool, and then used [[sample-size]] to ask how large a study would be needed. The [[p-value-adjuster]] handles the fact that three kinds of advice were tested at once.

## The paper in brief

- **Who.** 629 volunteers, recruited in two rounds (2024 and 2025). Those who filled in the first form were 49 years old on average, and 79 % were women.
- **What.** They were split at random into four groups: no advice, advice to involve a **support person**, advice to split the aim into **subgoals**, or advice to write a **SMART goal**. The advice was given once. Everyone was asked about their resolution every month.
- **What counts as success.** Rating your own success at 70 % or more, 12 months later.
- **The result.** Success did not differ clearly between the groups. In the main analysis, monthly ratings slipped at a similar pace in all four.

The press release adds that 81 % were on track at the end of January and 67 % in April.

## Checked with the tools

These are **our calculations** from counts printed in the paper.

**Step 1: the counts give the paper's numbers.** Among those who replied at 12 months, 75 of 107 in the SMART group succeeded, against 74 of 128 with no advice.

| Among people who replied | Paper | Our result |
|---|---|---|
| All four groups, chi-square test | 7.11, p = 0.068 | **7.11, p = 0.068** |
| SMART v no advice, odds ratio | 1.71 (0.99 to 2.94) | **1.71 (0.99 to 2.94)** |
| Subgoals v no advice, odds ratio | 0.94 (0.57 to 1.57) | **0.94 (0.57 to 1.57)** |
| Support person v no advice, odds ratio | 0.84 (0.50 to 1.42) | **0.84 (0.50 to 1.42)** |

An odds ratio of 1 means no difference. All three intervals include 1.

**Step 2: who is missing?** Not everyone who joined was counted. Before the first form was finished, **25 of 152** people (16 %) had left the SMART group, but only **10 of 164** (6 %) had left the group with no advice. More left later. So the 70 % describes the people who stayed.

Suppose everyone with no final answer did not keep their resolution. That is a cautious guess, not a fact. The number of successes stays the same, but the groups get larger:

| Who is counted | No advice | SMART | Gap in points (95 % interval) |
|---|---|---|---|
| Replied at 12 months | 57.8 % | 70.1 % | **12.3** (0.1 to 24.5) |
| Filled in the first form | 48.1 % | 59.1 % | **11.0** (−0.6 to 22.6) |
| Everyone who joined | 45.1 % | 49.3 % | **4.2** (−6.8 to 15.2) |

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The SMART group leads the control group by 12.3 points among people who answered at 12 months, by 11.0 among people who filled in the first form and by 4.2 among everyone randomised. The 95 percent intervals are 0.1 to 24.5, minus 0.6 to 22.6 and minus 6.8 to 15.2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>SMART group minus control, three ways of counting</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">SMART group minus control, three ways of counting</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="198.5" y2="198.5" style="stroke:var(--line)"/><text x="52" y="202.5" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="143" y2="143" style="stroke:var(--line)"/><text x="52" y="147" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="87.5" y2="87.5" style="stroke:var(--line)"/><text x="52" y="91.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">30</text><line x1="149.5" x2="149.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="149.5" y="271" text-anchor="middle" style="fill:var(--muted)">Answered at 12 months</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">Filled in first form</text><line x1="454.5" x2="454.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="454.5" y="271" text-anchor="middle" style="fill:var(--muted)">Everyone randomised</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Who is counted</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gap (percentage points)</text><line x1="58" x2="546" y1="198.5" y2="198.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="193.5" text-anchor="end" style="fill:var(--muted)">no difference</text><circle cx="149.5" cy="130.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="137.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="454.5" cy="175.1" r="5" style="fill:var(--c-blog);opacity:1"/><line x1="149.5" x2="149.5" y1="62.7" y2="197.9" style="stroke:var(--c-blog)"/><line x1="302" x2="302" y1="72.8" y2="202.1" style="stroke:var(--c-blog)"/><line x1="454.5" x2="454.5" y1="114" y2="236.2" style="stroke:var(--c-blog)"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The same 75 and 74 successes, divided by three different group sizes. Bars are 95 % intervals from the Odds and risk ratio tool’s maths. People with no 12-month answer count as not keeping their resolution at the second and third points.</figcaption></figure>
<!-- /fig:gap -->

The SMART lead falls by two thirds. The paper prints the percentages in the last row too. It adds that only 5 of the 75 early leavers had even reached their advice, so the advice itself cannot explain most of the early losses. The reason is unknown. The overall success rate also changes: **59 %** of those who replied, but **43 %** of everyone who joined.

**Step 3: how wide is the doubt?** Now take the extremes. If every missing person in one group succeeded and every missing person in the other failed, the gap could lie anywhere from **−17.7 to 33.8 points**. Our sums give exactly the paper's limits. The truth is surely somewhere inside, but the data alone cannot say where.

**Step 4: three tests at once.** Testing three kinds of advice gives chance three tries. The first row's comparison has p = **0.052** in our simple test (the paper gives 0.053). The Holm correction, a standard way to allow for several tests, raises it to **0.15**. The paper made no such correction and says so.

**Step 5: was the trial big enough?** With about 117 people per group, the chance of detecting a real rise from 57.8 % to 70.1 % was only **50 %**, a coin toss. A reliable test (80 %) would need **239 people per group** who reply at the end. This trial could reliably catch only a jump to about **75 %**.

<!-- fig:power -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With about 117 people per group the power is 80 percent for a rise to 75.1 percent and 50 percent for a rise to 70.1 percent, which needs about 239 people per group." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Chance of detecting a rise from 57.8 %</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Chance of detecting a rise from 57.8 %</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">People in each group</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Power (%)</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="153.2" x2="153.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="157.2" y="262" text-anchor="start" style="fill:var(--muted)">about 117 here</text><path d="M66.1 244.7L74.3 225.8L82.4 207.4L90.5 189.4L98.7 172.5L106.8 156.8L114.9 142.4L123.1 129.5L131.2 117.9L139.3 107.9L147.5 99.1L155.6 91.3L163.7 84.6L171.9 78.9L180 74.2L188.1 70L196.3 66.6L204.4 63.8L212.5 61.3L220.7 59.3L228.8 57.5L236.9 56.2L245.1 55.1L253.2 54L261.3 53.3L269.5 52.7L277.6 52.2L285.7 51.8L293.9 51.3L302 51.1L310.1 50.9L318.3 50.7L326.4 50.7L334.5 50.4L342.7 50.4L350.8 50.2L358.9 50.2L367.1 50.2L375.2 50.2L383.3 50.2L391.5 50L399.6 50L407.7 50L415.9 50L424 50L432.1 50L440.3 50L448.4 50L456.5 50L464.7 50L472.8 50L480.9 50L489.1 50L497.2 50L505.3 50L513.5 50L521.6 50L529.7 50L537.9 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M66.1 254L74.3 244.7L82.4 235.4L90.5 226.3L98.7 217.2L106.8 208.3L114.9 199.4L123.1 190.7L131.2 182.3L139.3 174.3L147.5 166.3L155.6 158.8L163.7 151.7L171.9 144.8L180 138.1L188.1 131.9L196.3 126.1L204.4 120.6L212.5 115.3L220.7 110.4L228.8 105.7L236.9 101.5L245.1 97.5L253.2 93.7L261.3 90.2L269.5 86.9L277.6 84L285.7 81.1L293.9 78.4L302 76.2L310.1 74L318.3 71.8L326.4 70L334.5 68.2L342.7 66.6L350.8 65.1L358.9 63.8L367.1 62.7L375.2 61.3L383.3 60.4L391.5 59.5L399.6 58.7L407.7 57.8L415.9 57.1L424 56.4L432.1 55.8L440.3 55.3L448.4 54.7L456.5 54.2L464.7 54L472.8 53.6L480.9 53.1L489.1 52.9L497.2 52.7L505.3 52.4L513.5 52L521.6 52L529.7 51.8L537.9 51.6L546 51.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:7 4"/><path d="M66.1 260.7L74.3 257.1L82.4 253.8L90.5 250.7L98.7 247.4L106.8 244.5L114.9 241.4L123.1 238.3L131.2 235.1L139.3 232L147.5 229.2L155.6 226L163.7 222.9L171.9 220.1L180 216.9L188.1 214.1L196.3 211L204.4 208.1L212.5 205L220.7 202.1L228.8 199.2L236.9 196.3L245.1 193.4L253.2 190.5L261.3 187.9L269.5 185L277.6 182.3L285.7 179.4L293.9 176.8L302 174.1L310.1 171.4L318.3 169L326.4 166.3L334.5 163.9L342.7 161.2L350.8 158.8L358.9 156.3L367.1 154.1L375.2 151.7L383.3 149.5L391.5 147L399.6 144.8L407.7 142.6L415.9 140.4L424 138.4L432.1 136.1L440.3 134.1L448.4 132.1L456.5 130.1L464.7 128.1L472.8 126.4L480.9 124.4L489.1 122.6L497.2 120.8L505.3 119L513.5 117.3L521.6 115.5L529.7 113.9L537.9 112.2L546 110.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">to 75.1 %</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:7 4"/><text x="164.8" y="40" style="fill:var(--muted)">to 70.1 %</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="255.6" y="40" style="fill:var(--muted)">to 65 %</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Power of a two-group comparison at the 5 % level, from the Sample size tool’s maths. The dashed horizontal line is the usual 80 % target.</figcaption></figure>
<!-- /fig:power -->

So the trial does not show that SMART goals work, and it does not show that they fail. The authors say the same.

**Step 6: the slow slide.** The paper's model puts the average self-rating at 73 in January and 55 in December with no advice, a loss of **1.6 points a month**. For SMART it goes from 72 to 61, or **1.1 points a month**. These match the printed slopes. The difference between the two slopes was not clear either (p = 0.13).

## How we made the graphs

The script `scripts/blog-figures/new-years-resolutions-randomised-trial-smart-goals-70-percent-success-dropout-checked.mjs` calls `single` in `src/lib/sci/oddsratio.ts` for the gaps and intervals, `chiIndep` in `src/lib/sci/hyptest.ts` for the four-group test, `powerProp` and `solveN` in `src/lib/sci/power.ts`, and `adjust` in `src/lib/sci/p-value-adjuster.ts`. All counts are the paper's. The figure of 117 per group is the average of 107 and 128.

## How we test the maths

`tests/sci-tools/odds-risk-ratio.mjs` compares the tool with the statistics packages statsmodels and SciPy: a table of 40, 60, 20 and 80 must give an odds ratio of **2.667** with limits **1.417 and 5.020**. This article adds the trial's own tables: an odds ratio of **1.710** (0.994 to 2.942) for those who replied, and a gap of **4.22 points** for everyone who joined. The tests run on every change.

## Check it yourself

1. Open the [[odds-risk-ratio]] tool. Keep **One table** and set *Study design* to **Cohort or trial**.
2. In the *Exposed* row (SMART), type **75** and **32**. In the *Unexposed* row (no advice), type **74** and **54**.
3. The risk difference is **12.3 %** (0.1 % to 24.5 %) and the odds ratio **1.71** (0.994 to 2.94).
4. Now count everyone who joined: change **32** to **77** and **54** to **90**. The gap drops to **4.2 %** (−6.8 % to 15.2 %).
5. Open [[sample-size]]. Set *Comparing* to **Two proportions (percentages)**, *Group 1 (%)* to **57.8** and *Group 2 (%)* to **70.1**. You need **239** people per group.

## What researchers can use it for

- **Test how much a result depends on dropouts** by dividing the same successes by each group size in the flow chart.
- **Plan the next trial**: 28 % of those who joined here had no final answer, so 239 replies per group would mean signing up about 332 people per group. The *Expected dropout* box in [[sample-size]] does this sum.
- **Correct for several treatments** tested against one control with the [[p-value-adjuster]].
- **Teach** why “of those who replied” is an important phrase.

## The fine print

- Success was one self-rating. The authors call the 70 % limit a working definition, not a proven boundary.
- The volunteers chose to join a study on resolutions and got monthly questions, which may help by itself. The 59 % is not the success rate of the general public.
- Counting every missing person as a failure is one scenario. People may stop replying for many reasons.
- With no advice, 58 % of those who replied still succeeded. The study had no group that was left entirely alone.
- This is general information, not personal health advice.
