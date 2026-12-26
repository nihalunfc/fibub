---
title: "AI chats and false beliefs: 29% switched sides, but the “ChatGPT” label itself added little"
summary: "After a five-minute AI chat, 29% dropped a false belief. The chatbot was the same for everyone; only its label changed. We check how much the label mattered."
tools: [hypothesis-tests, sample-size]
updated: 2026-12-26
published: 2026-12-27
sources:
  - "Goel, N., Bergeron, T., Lee-Whiting, B., Galipeau, T., Bohonos, D., Islam, M. M., Savolainen, S., Treger, C. and Merkley, E. (2026), Artificial influence: Comparing the effects of AI and human source cues in reducing certainty in false beliefs, PNAS Nexus 5(12), pgag399. Licence CC BY 4.0, checked in Crossref, 2026-12-26. Values used: 2,166 recruited, 172 without a false belief, 1,730 analysed; mean changes −0.73, −1.1 and −0.48; differences 0.254 (p = 0.065), 0.321 (p = 0.013), 0.290 (p = 0.029), 0.370 (p = 0.006) and 0.625 (p < 0.001); switching rates 29, 33, 29 and 25 %; attention-check failure rates."
  - "Press coverage: ScienceDaily, 24 December 2026."
  - "Our assumptions: three groups of equal size (the article text does not print them), a normal approximation, and the same spread in every group. The supplement was not read."
paper:
  title: "Artificial influence: Comparing the effects of AI and human source cues in reducing certainty in false beliefs"
  authors: "Goel N, Bergeron T, Lee-Whiting B, Galipeau T, Bohonos D, Islam MM, Savolainen S, Treger C, Merkley E"
  journal: "PNAS Nexus"
  year: 2026
  doi: "10.1093/pnasnexus/pgag399"
  url: "https://academic.oup.com/pnasnexus/article/5/12/pgag399/9261422"
  licence: "CC BY 4.0"
  reviewed: true
---

“Five minutes with AI changed nearly 1 in 3 people's minds” was one of this week's top stories on ScienceDaily. The number is real: in a study of 1,730 Americans, **29 %** gave up a false or unsupported belief after a short online chat. But the study was built to ask a different question. Everyone talked to the same AI. Some were told so, some were told it was an expert, and some that it was another person taking the survey. Does it matter who you *think* you are talking to? We checked the answer with the [[hypothesis-tests]] and [[sample-size]] tools. To turn a percentage difference into “1 person in how many”, there is also the [[odds-risk-ratio]] tool.

## The paper in brief

- **Who.** Of 2,166 people recruited, 172 held none of the false beliefs on the list. After attention checks, **1,730** were analysed.
- **What.** Each chatted with GPT-4o for up to five rounds about one belief they held, such as claims on nuclear power, crime or voter fraud. The AI was asked to lower their certainty.
- **The twist.** The label was chosen at random: “ChatGPT”, “an expert on the topic” or “a fellow survey respondent who disagrees”. People were told the truth afterwards.
- **The result.** Certainty, on a scale from 0 to 10, fell under all three labels. It fell most for the “expert”.

| Label | Average change in certainty | Switched to the accurate belief |
|---|---|---|
| “Expert” | −1.1 | 33 % |
| “ChatGPT” | −0.73 | 29 % |
| “Fellow respondent” (peer) | −0.48 | 25 % |

## Checked with the tools

These are **our calculations** from numbers printed in the article. We did not use the raw answers. The text does not print the size of each group, so we assume equal thirds, about **576** each.

**Step 1: how sure is each difference?** The paper gives differences and p-values. A p-value is the chance of a gap at least this large if the label made no difference. Together they reveal the standard error, and so a **95 % interval**, the range of effects that fit the data:

| Comparison | Extra drop (points) | p | 95 % interval (ours) |
|---|---|---|---|
| “ChatGPT” over “peer” | 0.25 | 0.065 | **−0.02 to 0.52** |
| “Expert” over “ChatGPT” | 0.37 | 0.006 | **0.11 to 0.63** |
| “Expert” over “peer” | 0.63 | below 0.001 | **0.36 to 0.89** |

The expert label clearly worked. The ChatGPT label may have helped a little, or not at all.

<!-- fig:labels -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The label ChatGPT lowered certainty 0.25 points more than the label peer, with an interval from minus 0.02 to 0.52. Expert beat ChatGPT by 0.37, from 0.11 to 0.63, and beat peer by 0.63, from 0.36 to 0.89." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What changing only the label did</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What changing only the label did</text><line x1="58" x2="546" y1="217" y2="217" style="stroke:var(--line)"/><text x="52" y="221" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="170.8" y2="170.8" style="stroke:var(--line)"/><text x="52" y="174.8" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="124.5" y2="124.5" style="stroke:var(--line)"/><text x="52" y="128.5" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="78.3" y2="78.3" style="stroke:var(--line)"/><text x="52" y="82.3" text-anchor="end" style="fill:var(--muted)">0.75</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">1</text><line x1="149.5" x2="149.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="149.5" y="271" text-anchor="middle" style="fill:var(--muted)">“ChatGPT” over “peer”</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">“expert” over “ChatGPT”</text><line x1="454.5" x2="454.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="454.5" y="271" text-anchor="middle" style="fill:var(--muted)">“expert” over “peer”</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Comparison</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Extra drop in certainty (points)</text><line x1="58" x2="546" y1="217" y2="217" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="149.5" cy="170" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="148.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="454.5" cy="101.4" r="5" style="fill:var(--c-blog);opacity:1"/><line x1="149.5" x2="149.5" y1="120.1" y2="220" style="stroke:var(--c-blog)"/><line x1="302" x2="302" y1="99.7" y2="197.4" style="stroke:var(--c-blog)"/><line x1="454.5" x2="454.5" y1="51.4" y2="151.3" style="stroke:var(--c-blog)"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper’s three differences with 95 % intervals that we worked back from its p-values. Certainty runs from 0 to 10. For “expert” over “peer” the paper gives only p &lt; 0.001, so we used the standard error of the first comparison.</figcaption></figure>
<!-- /fig:labels -->

**Step 2: do the numbers fit together?** They do. The p-values for the first two rows imply the same spread between people, **2.3 points**. That is a wide spread next to an average change of less than 1 point.

**Step 3: was the study big enough?** With 576 people in each group and a spread of 2.3 points, the smallest label effect it could reliably catch (80 % of the time) is **0.38 points**. The Sample size tool gives the chance of detecting each difference, if its true size is the one measured:

| Difference | Power with 576 per group | People per group for 80 % |
|---|---|---|
| 0.63 (“expert” v “peer”) | over 99 % | 214 |
| 0.37 (“expert” v “ChatGPT”) | 78 % | 608 |
| 0.25 (“ChatGPT” v “peer”) | **47 %** | **1,289** |

So p = 0.065 does not show that the ChatGPT label is useless. For an effect that small, the study was close to a coin toss.

<!-- fig:power -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With 576 people in each group, the power is over 99 percent for expert against peer, 78 percent for expert against ChatGPT and 47 percent for ChatGPT against peer, which needs about 1,300 in each group to reach 80 percent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Chance of detecting each difference</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Chance of detecting each difference</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">1,000</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">1,500</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">People in each group</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Power (%)</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="198.5" x2="198.5" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="202.5" y="262" text-anchor="start" style="fill:var(--muted)">about 576 here</text><path d="M67.8 222.3L77.5 183L87.3 149L97 121.5L106.8 100.2L116.6 84.6L126.3 73.5L136.1 65.5L145.8 60.2L155.6 56.7L165.4 54.2L175.1 52.7L184.9 51.8L194.6 51.1L204.4 50.7L214.2 50.4L223.9 50.2L233.7 50.2L243.4 50L253.2 50L263 50L272.7 50L282.5 50L292.2 50L302 50L311.8 50L321.5 50L331.3 50L341 50L350.8 50L360.6 50L370.3 50L380.1 50L389.8 50L399.6 50L409.4 50L419.1 50L428.9 50L438.6 50L448.4 50L458.2 50L467.9 50L477.7 50L487.4 50L497.2 50L507 50L516.7 50L526.5 50L536.2 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M67.8 248.5L77.5 234L87.3 219.6L97 205.4L106.8 191.9L116.6 178.8L126.3 166.3L136.1 154.6L145.8 143.9L155.6 133.7L165.4 124.6L175.1 116.2L184.9 108.6L194.6 101.7L204.4 95.5L214.2 90L223.9 85.1L233.7 80.6L243.4 76.6L253.2 73.3L263 70.2L272.7 67.5L282.5 65.1L292.2 63.1L302 61.3L311.8 59.8L321.5 58.4L331.3 57.1L341 56.2L350.8 55.3L360.6 54.4L370.3 54L380.1 53.3L389.8 52.9L399.6 52.4L409.4 52L419.1 51.8L428.9 51.6L438.6 51.3L448.4 51.1L458.2 50.9L467.9 50.7L477.7 50.7L487.4 50.4L497.2 50.4L507 50.4L516.7 50.2L526.5 50.2L536.2 50.2L546 50.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:7 4"/><path d="M67.8 256.5L77.5 249.1L87.3 242.3L97 235.4L106.8 228.7L116.6 221.8L126.3 215.2L136.1 208.5L145.8 201.8L155.6 195.4L165.4 189.2L175.1 183L184.9 177L194.6 171L204.4 165.2L214.2 159.7L223.9 154.3L233.7 149.2L243.4 144.1L253.2 139.2L263 134.6L272.7 130.1L282.5 125.9L292.2 121.7L302 117.9L311.8 114.2L321.5 110.6L331.3 107.1L341 103.7L350.8 100.6L360.6 97.7L370.3 94.8L380.1 92.2L389.8 89.7L399.6 87.3L409.4 85.1L419.1 82.9L428.9 80.9L438.6 79.1L448.4 77.1L458.2 75.5L467.9 74L477.7 72.4L487.4 70.9L497.2 69.5L507 68.2L516.7 67.1L526.5 66L536.2 64.9L546 64" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">expert v peer</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:7 4"/><text x="193.6" y="40" style="fill:var(--muted)">expert v ChatGPT</text><line x1="318.8" x2="330.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="334.8" y="40" style="fill:var(--muted)">ChatGPT v peer</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Power of a two-group t test at the 5 % level, from the Sample size tool’s maths, with a spread of 2.3 points. The dashed horizontal line is the usual 80 % target.</figcaption></figure>
<!-- /fig:power -->

**Step 4: why does the p-value move?** The paper reports the ChatGPT comparison three ways, depending on who is left out for not paying attention. The strictest rule gives p = **0.065**. The rule planned in advance gives **0.013**, and a rule using only the check before the chat gives **0.029**. Can a few extra people do that? From the standard errors, the last two rules imply about **1,960** and **1,860** people. From the paper's failure rates, we expect 1,878 for the last one, so that fits. But a larger sample explains only about a fifth of the change. Mostly, the difference itself moved, from 0.25 to 0.32 and 0.29. All three intervals overlap almost completely. They tell one story: a small effect, near the edge of what this study can see.

**Step 5: did people change sides?** Switching is a yes or no result. We turned the percentages into counts out of 576 and ran a chi-square test, which compares counts between groups:

| Comparison | Switched | Our p | Paper |
|---|---|---|---|
| “Expert” v “peer” | 33 % v 25 % | **0.003** | significant |
| “ChatGPT” v “peer” | 29 % v 25 % | **0.13** | 0.093, not significant |
| “Expert” v “ChatGPT” | 33 % v 29 % | **0.14** | not in the text |

Our middle value is higher because rounding turns the paper's 4.7-point gap into 4. The conclusion is the same. In plain terms, the expert label won over **8 more people in 100** than the peer label, about 1 in 12.

**Step 6: did AI cause the 29 %?** This study cannot say how much of it. Every group had a chat, so there is no group that shows what happens without one. When people rate the same belief twice, some answers drift, especially from the top of the scale, and some people guess what the researchers want. The authors say this plainly themselves. The random labels make the **differences between labels** solid. The 29 % is a before-and-after figure, and its ±2-point margin covers only sampling error.

## How we made the graphs

The script `scripts/blog-figures/ai-chatbot-false-beliefs-29-percent-switched-source-label-effect-and-power-checked.mjs` turns each p-value into a standard error with `normSf`, and tests the counts with `chiIndep`, both from `src/lib/sci/hyptest.ts` (the Hypothesis tests tool). Power comes from `powerT`, `solveN` and `solveD` in `src/lib/sci/power.ts` (the Sample size tool). Differences and p-values are the paper's. Equal groups are our assumption.

## How we test the maths

`tests/sci-tools/sample-size.mjs` compares the power results with R: 20 per group and an effect of one standard deviation must give **0.86895**. `tests/sci-tools/hypothesis-tests.mjs` checks the test statistics against published and independently computed values. This article adds three checks: 190 against 144 switchers out of 576 gives χ² = **8.922**, a difference of 0.254 with a spread of 2.3 has a power of **0.465** at 576 per group, and the smallest detectable difference there is **0.380**.

## Check it yourself

1. Open the [[sample-size]] tool. Keep **Two group means (t test)**. Set *Difference to detect* to **0.254** and *Standard deviation* to **2.3**. The answer is **1,289** per group.
2. Open *More options*. Set *Find* to **The power (or margin of error) I get with a sample size** and *Sample size you have* to **576**. The power is **46.5 %**.
3. Set *Find* to **The smallest difference I can detect**. It shows **0.380**.
4. Open [[hypothesis-tests]]. Set *Test* to **Chi-square test of independence** and untick *Yates continuity correction*. Clear the box and paste two lines: **190 386** and **144 432**, with a tab or comma between the numbers.
5. You get χ²(1) = **8.92** and p = **0.003**. Change the first line to **167 409** to test the ChatGPT label: p = **0.127**.

## What researchers can use it for

- **Turn a p-value back into an interval** when a paper prints only the difference and p.
- **Tell “no effect” from “too small a study”** by finding the smallest effect a design could detect.
- **Plan a follow-up**: confirming a label effect of 0.25 points needs about 1,300 people per label.
- **Check exclusions** by asking whether the change in a standard error fits the change in sample size.

## The fine print

- The paper uses regression models. Our simple two-group sums reproduce their pattern, not their exact method.
- Power worked out from a measured effect is only a rough guide, because the measured effect is itself uncertain. The 0.38-point limit does not have that problem.
- Certainty was measured straight after the chat, so the study does not show whether the change lasts.
- An AI that can talk people out of false beliefs could also talk them into some. This study tested only the first.
