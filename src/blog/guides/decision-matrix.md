---
title: "How weighted scoring works, and when a close result should not be trusted"
summary: "How weights and scores turn a hard choice into a ranking, what percent of the best total means, and how to test whether one opinion decides the winner."
tools: [decision-matrix, weighted-grade-calculator, meeting-cost, timesheet]
updated: 2026-12-06
sources:
  - "Scores and weights are your own judgement; the method is the standard weighted-scoring decision matrix. Totals are plain sums, worked out in your browser."
---

When a choice has several things that matter, the loudest feeling in your head often wins. Weighted scoring slows that down and makes your reasoning visible. This article explains the method behind the decision matrix and, more importantly, how to tell whether the result is solid or a coin toss. The same weighted-average idea sits behind the [[weighted-grade-calculator]]. If the decision is about time, [[meeting-cost]] and the [[timesheet]] put a price on hours.

## What it is

You list **criteria** (what matters), give each a **weight** from 0 to 10 for how much it matters, and score each **option** from 0 to 10 on each criterion. An option's total is:

total = sum over criteria of (weight x score)

The best possible total is 10 times the sum of the weights, so the tool also shows each total as a **percent of the best possible**. That lets you compare options on one scale and notice when even the winner scores poorly.

Weights are relative. Cost 10 and Quality 5 behaves the same as Cost 4 and Quality 2. For criteria where lower is better, such as price, score cheap options high.

**The sensitivity check.** Most people stop at the ranking. The tool goes on and asks, for each criterion, which weight would make the nearest rival tie with the winner. If a small shift in one weight flips the answer, the lead depends on one opinion.

## How to use it

1. Name the decision and list criteria with weights.
2. Add at least two options and score each on every criterion.
3. Read the ranking and each option's percent of the best possible.
4. Open **What could change the winner** and read the ties.
5. Adjust a score you were unsure of and watch whether the winner holds.
6. Copy, print, or download a PDF or Word file.

## A worked example

Weights: Cost 5, Quality 4, Speed 2 (total weight 11, best possible 110). Option A scores 8, 5, 6. Option B scores 5, 9, 7.

- A = 5x8 + 4x5 + 2x6 = 40 + 20 + 12 = **72** (65.5%).
- B = 5x5 + 4x9 + 2x7 = 25 + 36 + 14 = **75** (68.2%).

B wins by 3 points. To see how fragile that is, find the weight where they tie. Quality helps B, since B scores 4 higher there. Lowering Quality's weight by 3/4 = 0.75, to **3.25**, ties them. Cost helps A, by 3 points per unit of weight, so raising Cost by 1 to **6** also ties.

## Checked with the tools

The example was run through the tool's own code (`evaluate()` and `flipText()` in `src/lib/decision-matrix.ts`). It ranked B first with 75 (68.2%), A second with 72 (65.5%), a best possible 110, and the two flips (Quality to 3.25, Cost to 6). All match.

The chart varies the Quality weight from 0 to 10 and plots both totals as `evaluate()` computes them. The lines cross at 3.25. Left of it A wins, right of it B wins, so B's lead depends on Quality counting for more than a bit over 3.

<!-- fig:flip -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At Quality weight 4, A scores 72 and B 75; they tie at 3.25; at weight 10 B leads 129 to 102." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Totals as the Quality weight changes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Totals as the Quality weight changes</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.9" y2="188.9" style="stroke:var(--line)"/><text x="52" y="192.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--line)"/><text x="52" y="66.6" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Weight given to Quality (0 to 10)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total score</text><line x1="216.6" x2="216.6" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="220.6" y="62" text-anchor="start" style="fill:var(--muted)">tie at 3.25</text><line x1="253.2" x2="253.2" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="257.2" y="62" text-anchor="start" style="fill:var(--muted)">now 4</text><path d="M58 186.4L62.9 185.7L67.8 185.1L72.6 184.5L77.5 183.8L82.4 183.2L87.3 182.6L92.2 181.9L97 181.3L101.9 180.7L106.8 180L111.7 179.4L116.6 178.8L121.4 178.1L126.3 177.5L131.2 176.9L136.1 176.3L141 175.6L145.8 175L150.7 174.4L155.6 173.7L160.5 173.1L165.4 172.5L170.2 171.8L175.1 171.2L180 170.6L184.9 169.9L189.8 169.3L194.6 168.7L199.5 168L204.4 167.4L209.3 166.8L214.2 166.2L219 165.5L223.9 164.9L228.8 164.3L233.7 163.6L238.6 163L243.4 162.4L248.3 161.7L253.2 161.1L258.1 160.5L263 159.8L267.8 159.2L272.7 158.6L277.6 157.9L282.5 157.3L287.4 156.7L292.2 156.1L297.1 155.4L302 154.8L306.9 154.2L311.8 153.5L316.6 152.9L321.5 152.3L326.4 151.6L331.3 151L336.2 150.4L341 149.7L345.9 149.1L350.8 148.5L355.7 147.8L360.6 147.2L365.4 146.6L370.3 146L375.2 145.3L380.1 144.7L385 144.1L389.8 143.4L394.7 142.8L399.6 142.2L404.5 141.5L409.4 140.9L414.2 140.3L419.1 139.6L424 139L428.9 138.4L433.8 137.7L438.6 137.1L443.5 136.5L448.4 135.9L453.3 135.2L458.2 134.6L463 134L467.9 133.3L472.8 132.7L477.7 132.1L482.6 131.4L487.4 130.8L492.3 130.2L497.2 129.5L502.1 128.9L507 128.3L511.8 127.6L516.7 127L521.6 126.4L526.5 125.8L531.4 125.1L536.2 124.5L541.1 123.9L546 123.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 202.8L62.9 201.6L67.8 200.5L72.6 199.4L77.5 198.2L82.4 197.1L87.3 195.9L92.2 194.8L97 193.7L101.9 192.5L106.8 191.4L111.7 190.3L116.6 189.1L121.4 188L126.3 186.9L131.2 185.7L136.1 184.6L141 183.4L145.8 182.3L150.7 181.2L155.6 180L160.5 178.9L165.4 177.8L170.2 176.6L175.1 175.5L180 174.4L184.9 173.2L189.8 172.1L194.6 170.9L199.5 169.8L204.4 168.7L209.3 167.5L214.2 166.4L219 165.3L223.9 164.1L228.8 163L233.7 161.9L238.6 160.7L243.4 159.6L248.3 158.4L253.2 157.3L258.1 156.2L263 155L267.8 153.9L272.7 152.8L277.6 151.6L282.5 150.5L287.4 149.4L292.2 148.2L297.1 147.1L302 146L306.9 144.8L311.8 143.7L316.6 142.5L321.5 141.4L326.4 140.3L331.3 139.1L336.2 138L341 136.9L345.9 135.7L350.8 134.6L355.7 133.5L360.6 132.3L365.4 131.2L370.3 130L375.2 128.9L380.1 127.8L385 126.6L389.8 125.5L394.7 124.4L399.6 123.2L404.5 122.1L409.4 121L414.2 119.8L419.1 118.7L424 117.5L428.9 116.4L433.8 115.3L438.6 114.1L443.5 113L448.4 111.9L453.3 110.7L458.2 109.6L463 108.5L467.9 107.3L472.8 106.2L477.7 105L482.6 103.9L487.4 102.8L492.3 101.6L497.2 100.5L502.1 99.4L507 98.2L511.8 97.1L516.7 96L521.6 94.8L526.5 93.7L531.4 92.5L536.2 91.4L541.1 90.3L546 89.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Option A</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="157.6" y="40" style="fill:var(--muted)">Option B</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Option A and Option B totals from evaluate() with Cost 5 and Speed 2 held fixed and the Quality weight run from 0 to 10. They cross at 3.25, the same flip the tool reports. At the weight of 4 used in the example, B leads 75 to 72.</figcaption></figure>
<!-- /fig:flip -->

## Where it is used

- **Buying.** Phones, laptops or cars with price, battery and size as criteria.
- **Hiring and choosing suppliers.** Write the criteria down before seeing candidates, so you score them fairly.
- **Study and career.** Compare courses or offers on pay, location and growth.
- **Teams.** A shared matrix turns an argument about options into an argument about weights, which is easier to settle.

## Common mistakes

- **Choosing weights after the scores.** You will unconsciously weight what your favourite is good at. Set the weights first.
- **Too many criteria.** Five to seven is plenty. More just spreads the weight thin.
- **Scoring cost the wrong way round.** Cheaper should score higher.
- **Trusting a thin lead.** If the flip check shows a small weight change reverses the result, treat the options as tied and decide on something the matrix leaves out.

## Questions people ask

**Why a 0 to 10 scale?** It is coarse enough to be quick and fine enough to separate options. The scores only need to be consistent.

**What does a tie mean?** Equal totals share a rank. Add a criterion that tells them apart, or pick either.

**Can I use it for a group decision?** Yes. Let each person score alone, then compare.
