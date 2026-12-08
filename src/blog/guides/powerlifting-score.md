---
title: "Wilks, DOTS and IPF GL explained: how powerlifting points compare lifters"
seoTitle: "Wilks, DOTS and IPF GL points explained"
summary: "How Wilks, DOTS and IPF GL points turn a total and bodyweight into one score, why they differ, and which one a meet is likely to use."
tools: [powerlifting-score, one-rep-max, body-fat-calculator, heart-rate-zones]
updated: 2026-12-08
sources:
  - "IPF GL constants (classic and equipped, three-lift and bench, men and women), from the IPF GL Coefficients 2020 table (powerlifting.sport, ipf-formula) and a second published copy; opened 2026-12-08 through a page-summary tool, not in the original layout. Check the official source."
  - "DOTS coefficients read from one published methods page (aifithub.pages.dev); Wilks (2020) coefficients from the Wikipedia Wilks coefficient page, both checked 2026-12-08, neither confirmed against the original publication."
---

A powerlifting total of 600 kg is impressive, but who is the stronger lifter, the 74 kg athlete who totals 500 kg or the 93 kg one who does the same? Points formulas answer that by scaling the total for bodyweight. This guide explains how Wilks, DOTS and IPF GL do it, so the numbers from the [[powerlifting-score]] tool mean something. To work out the lifts behind a total, use the [[one-rep-max]] calculator; to see what your weight is made of, try the [[body-fat-calculator]].

## What it is

All three formulas follow one idea: **points = total x multiplier**, where the multiplier depends on bodyweight and sex and gets smaller as bodyweight rises. The curve is fitted to meet results, so a heavier lifter's kilos are worth less.

- **Wilks** (original in 1990s, updated in 2020) uses a fifth-degree polynomial in bodyweight; the multiplier is 500 divided by the polynomial.
- **DOTS** uses a fourth-degree polynomial in the same way; many apps and meets use it.
- **IPF GL** (Goodlift, the IPF's formula since 2020) is different: multiplier = 100 / (A - B x e^(-C x bodyweight)), with separate constants for classic or equipped lifting, three lifts or bench only, and for men and women.

Because each is on its own scale (GL scores near 80, DOTS near 400), a number is only meaningful beside others from the same formula.

Why bother with a formula at all? Strength does not grow in a straight line with size. A lifter twice as heavy is not twice as strong, because muscle strength grows with cross-section while body mass grows with volume. The fitted curves capture that pattern from thousands of meet results, which is also why they are estimates: they describe averages, and an individual lifter can sit above or below the curve. Different federations adopted different formulas over the years, which is why a result can carry a Wilks, a DOTS or a GL score depending on where and when you lifted. Records of your own scores are most useful when you pick one formula and stay with it.

## How to use it

1. Choose kg or lb and the male or female formulas.
2. Type bodyweight and total, or the three lifts.
3. Pick classic or equipped for GL, and total or bench only.
4. Compare the three scores and read the totals needed for round goals.
5. Copy the result if you want to log it.

## A worked example

A man weighing 74 kg totals 500 kg in classic, and another weighing 93 kg totals 500 kg. The first scores GL 73.41, DOTS 361.83 and Wilks 358.31. The second scores GL 65.41, DOTS 318.13 and Wilks 314.34, so the lighter lifter ranks ahead by about 14 points on DOTS. A different example: a 63 kg woman who totals 400 kg gets GL 87.51, DOTS 430.21 and Wilks 426.21.

## Checked with the tools

Every score above was produced by the tool's own functions (`score()`, `wilksCoef()`, `dotsCoef()` and `glCoef()` in `src/lib/everyday/powerlifting-score.ts`) in Node. The chart plots each formula's multiplier for men across bodyweights, relative to its value at 83 kg, so you can see how fast a kilo loses value as bodyweight rises.

<!-- fig:multiplier -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Each formula's multiplier shrinks as bodyweight rises. At 55 kg a kilo counts about 134.7 per cent of an 83 kg lifter's kilo (DOTS), and at 145 kg about 80.4 per cent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What a lighter or heavier lifter's kilos are worth</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What a lighter or heavier lifter's kilos are worth</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--line)"/><text x="52" y="207.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="85.1" x2="85.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="85.1" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="193.6" x2="193.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="193.6" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="410.4" x2="410.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="410.4" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="518.9" x2="518.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="518.9" y="289" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Bodyweight (kg, men, classic)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Multiplier, 83 kg = 100</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="198.7" text-anchor="end" style="fill:var(--muted)">83 kg</text><path d="M58 162.5L85.1 172.1L112.2 180.6L139.3 188L166.4 194.6L193.6 200.4L220.7 205.7L247.8 210.5L274.9 214.8L302 218.5L329.1 222.1L356.2 225.4L383.3 228.3L410.4 231L437.6 233.6L464.7 235.8L491.8 238L518.9 240.1L546 241.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 144.4L85.1 161L112.2 174L139.3 184.4L166.4 192.9L193.6 200.1L220.7 205.9L247.8 210.9L274.9 215.1L302 218.7L329.1 222L356.2 224.7L383.3 227.1L410.4 229.1L437.6 231L464.7 232.9L491.8 234.4L518.9 235.8L546 237.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 147.3L85.1 162.2L112.2 174.3L139.3 184.4L166.4 192.8L193.6 199.9L220.7 205.9L247.8 211L274.9 215.5L302 219.1L329.1 222.3L356.2 224.9L383.3 227.3L410.4 229.3L437.6 231L464.7 232.6L491.8 233.7L518.9 234.9L546 236.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">IPF GL</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">DOTS</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="198" y="40" style="fill:var(--muted)">Wilks (2020)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The multiplier from wilksCoef(), dotsCoef() and glCoef() in the Powerlifting score tool, shown relative to its value at 83 kg for men. DOTS and Wilks track each other closely; IPF GL agrees from about 85 to 100 kg but values very light lifters less (124 against about 134 at 55 kg), which is why only scores from the same formula should be compared.</figcaption></figure>
<!-- /fig:multiplier -->

## Where it is used

- **Meets:** best lifter awards across weight classes, often by GL.
- **Clubs and apps:** tracking progress when your weight changes.
- **Coaches:** comparing a squad of different sizes.
- **Online leaderboards:** which often use DOTS.

## Common mistakes

- **Comparing different formulas.** An 83 GL is not a lower number than 400 DOTS; they are not on the same scale.
- **Using the wrong sex or gear setting.** Classic and equipped use different GL constants.
- **Mixing units.** The formulas use kg; the tool converts lb for you.
- **Trusting the extremes.** Under about 40 kg or over 200 kg, the polynomials were fitted on little data, so treat scores as rough.
- **Reading points as health.** They rank lifters; they say nothing about fitness or body composition.

## Questions people ask

**Which is "best"?** None is perfect; use the one your meet uses.

**Why was Wilks changed?** The 2020 update refitted the formula to newer results.

**Does bench-only use the same formula?** Not Wilks or DOTS; GL has its own bench-only constants.
