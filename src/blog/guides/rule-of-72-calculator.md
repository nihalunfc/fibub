---
title: "Why the rule of 72 works, and when it gets doubling time wrong"
seoTitle: "Why the rule of 72 works, and when it is wrong"
summary: "Where the 72 comes from, why it is most accurate near 8%, when the rule of 70 or 69.3 is better, and how far off it is at high rates like card interest."
tools: [rule-of-72-calculator, compound-interest, inflation-calculator, fd-calculator]
updated: 2026-12-06
sources:
  - "The rules of 72, 70, 69.3 and 114 are standard shortcuts for compound growth. The exact figures use years = ln(2) ÷ ln(1 + rate) for doubling and ln(3) ÷ ln(1 + rate) for tripling, with the rate compounding once a year. Calculations are fibub's own arithmetic. No rates are quoted; real returns vary."
---

The rule of 72 is the most famous piece of mental arithmetic in personal finance: divide 72 by a yearly growth rate and you get roughly the number of years for money to double. It works for savings, investment returns, inflation and debt alike. This article shows where the number comes from, why it is so good near 8% and why it drifts at low and high rates, so you know when to trust it and when to use the exact answer that the Rule of 72 page shows beside it. To grow a real amount year by year with deposits, use the [[compound-interest]] calculator; to see what rising prices do to savings, try the [[inflation-calculator]]; and for a bank deposit's maturity value, the [[fd-calculator]].

## What it is

Money growing at a yearly rate r (as a decimal, so 8% is 0.08) is multiplied by (1 + r) each year. After t years it has grown by **(1 + r)^t**. It has doubled when (1 + r)^t = 2. Taking logarithms of both sides:

**t = ln 2 ÷ ln(1 + r)**

Here ln is the natural logarithm and ln 2 = 0.6931. That is the exact doubling time for yearly compounding. For tripling, replace ln 2 with ln 3 = 1.0986.

For small rates, ln(1 + r) is close to r itself. So t ≈ 0.693 ÷ r, or with the rate in percent (R), **t ≈ 69.3 ÷ R**. That is the rule of 69.3, the most accurate shortcut when rates are tiny.

But ln(1 + r) is a little less than r, and the gap grows with the rate. A closer approximation is ln(1 + r) ≈ r × (1 − r/2), which makes the "right" number to divide into about **69.3 + 0.35 × R**. At R = 2 that is about 70; at R = 8 it is about 72.1. So:

- **72** is nearly exact around 8% (exact at about 7.85%), and it divides evenly by 2, 3, 4, 6, 8, 9 and 12, which makes mental sums easy.
- **70** is nearly exact around 2%, which suits inflation and savings rates.
- **69.3** is the limit for very small rates.
- **114** is the tripling cousin: 100 × ln 3 is about 110, and the same correction lifts it to about 114 near 8%.

Above about 8%, every rule says money doubles *faster* than it really does, and the error grows quickly.

## How to use it

1. Type the **Yearly growth rate** in percent, such as 6.
2. Read the headline: the exact years to double.
3. Check the table under it: the rule of 72, 70 and 69.3, each with how far it is off from the exact answer.
4. Read the tripling line to compare the rule of 114 with the exact tripling time.
5. Type **Years you have** to see the yearly rate needed to double or triple in that time.
6. Open the table of common rates to compare all the rules at once, and copy the result or download the table as a CSV.

## A worked example

**Inflation at 3% a year.** The rule of 72 says prices double in 72 ÷ 3 = 24 years. The exact answer is ln 2 ÷ ln 1.03 = **23.45 years**, so the rule is 2.3% too long. The rule of 70 gives 23.33 years, only 0.5% short: at low rates, 70 is the better shortcut.

**A savings target of 6%.** 72 ÷ 6 = 12 years against an exact **11.90 years** (0.9% off). To triple, the rule of 114 gives 19 years and the exact answer is **18.85 years**.

**An investment at 12%.** 72 ÷ 12 = 6 years, but the exact answer is **6.12 years**: now the rule is 1.9% too short.

**A card balance at 24% a year, never paid.** 72 ÷ 24 = 3 years; the exact answer is **3.22 years**, 6.9% longer than the rule says. At rates like this the shortcut is only a rough guide.

**Working backwards.** To double money in 6 years you need (2^(1/6) − 1) = **12.25% a year**; the rule says 72 ÷ 6 = 12%.

## Checked with the tools

The Rule of 72 page keeps its maths inside its own page file, so `scripts/blog-figures/rule-of-72-calculator-guide.mjs` copies its `exact()` and error functions line for line and reran every number above: 23.45, 11.90, 18.85, 6.12 and 3.22 years, and 12.25% to double in 6 years. It also solved for the rate where each rule is exact: 7.85% for the rule of 72 and 1.98% for the rule of 70. The chart shows each rule's error from 1% to 30%.

<!-- fig:error -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="The rule of 72 is a little high below about 7.85 % and low above it; the rule of 70 is exact near 2 %; the rule of 69.3 is closest at rates under 1 %. All three fall further short as rates climb." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How far each rule is from the exact doubling time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How far each rule is from the exact doubling time</text><line x1="58" x2="546" y1="199.3" y2="199.3" style="stroke:var(--line)"/><text x="52" y="203.3" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="146" y2="146" style="stroke:var(--line)"/><text x="52" y="150" text-anchor="end" style="fill:var(--muted)">-5</text><line x1="58" x2="546" y1="92.7" y2="92.7" style="stroke:var(--line)"/><text x="52" y="96.7" text-anchor="end" style="fill:var(--muted)">0</text><line x1="125.3" x2="125.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="125.3" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="209.4" x2="209.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="209.4" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="293.6" x2="293.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="293.6" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="377.7" x2="377.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="377.7" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="461.9" x2="461.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="461.9" y="259" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Yearly rate (%)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rule minus exact (% of exact)</text><line x1="58" x2="546" y1="92.7" y2="92.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="87.7" text-anchor="end" style="fill:var(--muted)">exact</text><path d="M58 56.8L66.4 59.6L74.8 62.3L83.2 64.9L91.7 67.6L100.1 70.3L108.5 72.9L116.9 75.6L125.3 78.2L133.7 80.7L142.1 83.3L150.6 85.8L159 88.4L167.4 91L175.8 93.4L184.2 96L192.6 98.4L201 100.9L209.4 103.3L217.9 105.8L226.3 108.1L234.7 110.6L243.1 112.9L251.5 115.3L259.9 117.6L268.3 120L276.8 122.3L285.2 124.7L293.6 127L302 129.3L310.4 131.5L318.8 133.8L327.2 136.1L335.7 138.3L344.1 140.6L352.5 142.7L360.9 144.9L369.3 147.1L377.7 149.3L386.1 151.4L394.6 153.6L403 155.7L411.4 157.8L419.8 160L428.2 162.1L436.6 164.1L445 166.3L453.4 168.3L461.9 170.3L470.3 172.5L478.7 174.5L487.1 176.5L495.5 178.5L503.9 180.5L512.3 182.5L520.8 184.5L529.2 186.4L537.6 188.3L546 190.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 87.4L66.4 90.1L74.8 92.8L83.2 95.3L91.7 98L100.1 100.6L108.5 103.1L116.9 105.7L125.3 108.1L133.7 110.7L142.1 113.3L150.6 115.7L159 118.2L167.4 120.6L175.8 123.1L184.2 125.4L192.6 127.9L201 130.2L209.4 132.7L217.9 135L226.3 137.4L234.7 139.7L243.1 142.1L251.5 144.3L259.9 146.6L268.3 148.9L276.8 151.1L285.2 153.4L293.6 155.6L302 157.8L310.4 160.1L318.8 162.3L327.2 164.5L335.7 166.7L344.1 168.8L352.5 171L360.9 173.1L369.3 175.2L377.7 177.4L386.1 179.5L394.6 181.5L403 183.7L411.4 185.7L419.8 187.7L428.2 189.7L436.6 191.8L445 193.8L453.4 195.8L461.9 197.8L470.3 199.9L478.7 201.8L487.1 203.8L495.5 205.7L503.9 207.7L512.3 209.6L520.8 211.5L529.2 213.4L537.6 215.3L546 217.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 98.2L66.4 100.8L74.8 103.4L83.2 106L91.7 108.6L100.1 111.1L108.5 113.7L116.9 116.2L125.3 118.7L133.7 121.1L142.1 123.7L150.6 126.2L159 128.6L167.4 131L175.8 133.4L184.2 135.8L192.6 138.2L201 140.6L209.4 142.9L217.9 145.3L226.3 147.6L234.7 149.8L243.1 152.2L251.5 154.4L259.9 156.8L268.3 159L276.8 161.3L285.2 163.5L293.6 165.7L302 167.9L310.4 170.1L318.8 172.2L327.2 174.4L335.7 176.6L344.1 178.7L352.5 180.9L360.9 183L369.3 185L377.7 187.2L386.1 189.2L394.6 191.3L403 193.4L411.4 195.4L419.8 197.4L428.2 199.4L436.6 201.5L445 203.5L453.4 205.5L461.9 207.4L470.3 209.5L478.7 211.4L487.1 213.3L495.5 215.2L503.9 217.1L512.3 219.1L520.8 221L529.2 222.9L537.6 224.8L546 226.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Rule of 72</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="172" y="40" style="fill:var(--muted)">Rule of 70</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="270" y="40" style="fill:var(--muted)">Rule of 69.3</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The error of each shortcut against the exact doubling time ln 2 ÷ ln(1 + rate), for yearly rates from 1 % to 30 %, using the same formula as the Rule of 72 page. Above zero the rule says it takes longer than it really does.</figcaption></figure>
<!-- /fig:error -->

## Where it is used

- **Savings and investing.** A quick sense of how long a deposit or fund takes to double at a quoted rate. Check the rate with your bank or the official source; real returns change from year to year.
- **Inflation.** At 3 to 4% inflation, prices roughly double in 18 to 23 years, which is why retirement plans adjust for it.
- **Debt.** An unpaid balance at 18% doubles in about 4 years (exact 4.19).

## Common mistakes

- **Typing 0.08 instead of 8.** The rule uses the rate in percent: 72 ÷ 8, not 72 ÷ 0.08.
- **Trusting the rule at high rates.** Above about 15% it is noticeably short; read the exact figure.
- **Using a monthly rate.** The rule and the page assume yearly compounding. Turn a monthly rate into a yearly equivalent first.
- **Forgetting fees, tax and inflation.** A 7% return with 2% fees grows at about 5%, which takes about 14.2 years to double, not 10.2.

## Questions people ask

**Why not always use the exact formula?** You should when it matters. The rule exists because 72 ÷ 9 is easy in your head and ln 2 ÷ ln 1.09 is not.

**Does the rule work for things that shrink?** For halving at a steady loss rate, the same idea gives roughly 70 ÷ the loss rate in percent, but the error grows faster, so use the exact formula: ln 0.5 ÷ ln(1 − rate).
