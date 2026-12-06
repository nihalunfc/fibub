---
title: "Why weigh yourself before and after exercise? Sweat loss and the 2% guide"
seoTitle: "Why weigh yourself before and after exercise?"
summary: "How the weigh-in method measures sweat, why drinks and urine count, what the 2% body-mass guide means, and why drinking more than you sweat is not safer."
tools: [sweat-rate-calculator, water-intake, calorie-calculator, sleep-calculator]
updated: 2026-12-06
sources:
  - "Sweat loss = (weight before - weight after) + fluid drunk - urine passed, divided by hours. This is the standard field method in the American College of Sports Medicine position stand, Sawka et al., Exercise and Fluid Replacement, Med Sci Sports Exerc 2007;39(2):377-390 (acsm.org, checked 2026-12-05)."
  - "The 2% body-mass guide: the same ACSM position stand says a loss of more than about 2% of body mass can reduce exercise performance, and that drinking should be planned to keep the loss below that. It also warns that drinking more than you sweat risks over-hydration (hyponatremia)."
  - "After exercise, drinking about 125% to 150% of the mass lost (1.25 to 1.5 L per kg) is the guide in Shirreffs and Maughan, Rehydration and recovery of fluid balance after exercise, and in the ACSM stand. 1 kg of sweat is taken as 1 litre. This is an estimate, not medical advice. Check the official source."
---

Over an hour of exercise, most of the weight you lose is water, and a bathroom scale turns that loss into a number you can plan around. This article explains the weigh-in method behind the sweat rate calculator, why each part of the sum is there, and how to read the 2% guide. It is for runners, cyclists, footballers, outdoor workers and coaches. Everything here is an estimate for healthy adults, not medical advice; anyone with a heart or kidney condition, or who is pregnant, should ask a doctor. To plan drinking across a whole day, use [[water-intake]]; to see the energy a session used, try the [[calorie-calculator]]; and because recovery depends on rest too, the [[sleep-calculator]] helps plan the night after.

## What it is

**Body weight is a quick measure of body water.** Over an hour or two, fat and muscle hardly change, so almost all of a drop in weight is fluid lost as sweat and breath. One kilogram of sweat is close to one litre.

The field method, described by the American College of Sports Medicine, adds back everything that went in or out:

sweat loss (L) = (weight before − weight after) + fluid drunk − urine passed

sweat rate (L per hour) = sweat loss ÷ hours of exercise

- **Weight before and after** must be taken the same way: same scale, little or no clothing, towelled dry, ideally after emptying the bladder before the start.
- **Fluid drunk** is added because it replaced some of the sweat during the session; without it you would underestimate how much you sweated.
- **Urine passed** is subtracted because it left the body but was not sweat.

**Body mass lost** is a different number: (weight before − weight after) ÷ weight before × 100. It shows how far behind you ended up after drinking. The ACSM says a loss of more than about 2% can start to reduce performance, so the aim is to stay under it.

**More is not safer.** Drinking more than you sweat can dilute the sodium in your blood, a condition called hyponatremia. That is why the calculator plans on a share of your sweat rate (80% by default) rather than all of it, and why ending a session heavier than you started is flagged.

**After exercise**, the guide is to drink about 1.25 to 1.5 litres for each kilogram lost, spread over a few hours, because some of what you drink is passed as urine.

## How to use it

1. Choose **Units**: metric (kg, mL) or imperial (lb, fl oz).
2. Type **Weight before** and **Weight after**, taken the same way each time.
3. Type **Fluid drunk** during the session and **Urine passed** (usually 0).
4. Type **Exercise time (minutes)**.
5. Open **More options** to change the **Share of sweat to replace during exercise** if you like.
6. Read the sweat rate, total sweat, body mass lost, the working, the plan for next time and the after-session amount. **Copy result** or **Download text** keeps it.

## A worked example

A 75-minute tennis match on a warm evening. Before: **58.4 kg**. After: **57.6 kg**. During the match the player drank **600 mL** and passed **100 mL** of urine.

- **Mass lost:** 58.4 − 57.6 = **0.8 kg**.
- **Sweat loss:** 0.8 + 0.6 − 0.1 = **1.3 L**.
- **Sweat rate:** 75 minutes is 1.25 hours, so 1.3 ÷ 1.25 = **1.04 L per hour**.
- **Body mass lost:** 0.8 ÷ 58.4 × 100 = **1.37%**, under the 2% guide.
- **Plan for next time:** 80% of 1.04 is **0.83 L per hour**, sipped, which would leave a loss of about 0.4% in a similar match.
- **After this match:** 0.8 kg × 1.25 to 1.5 = **1 to 1.2 L** over the next few hours.

## Checked with the tools

The calculator does its sums inside its page file, `src/tools/sweat-rate-calculator/Tool.astro`, so the script `scripts/blog-figures/sweat-rate-calculator-guide.mjs` copies those lines and runs them in Node. It reproduced every number above. It then used the same plan formula for a made-up runner weighing 65 kg with a sweat rate of 1.2 L an hour, over sessions up to 3 hours.

<!-- fig:loss -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Drinking nothing, the runner passes 2% after about 65 minutes; drinking 80% of sweat, the loss after 3 hours is 1.11%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A 65 kg runner sweating 1.2 L an hour</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A 65 kg runner sweating 1.2 L an hour</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="193.6" x2="193.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="193.6" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="329.1" x2="329.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="329.1" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Minutes of exercise</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Body mass lost (%)</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="131.6" text-anchor="end" style="fill:var(--muted)">2% guide</text><path d="M58 252L71.6 243.1L85.1 234.2L98.7 225.3L112.2 216.5L125.8 207.6L139.3 198.7L152.9 189.8L166.4 181L180 172.1L193.6 163.2L207.1 154.3L220.7 145.5L234.2 136.6L247.8 127.7L261.3 118.8L274.9 109.9L288.4 101.1L302 92.2L315.6 83.3L329.1 74.4L342.7 65.5L356.2 56.6L369.8 47.8L383.3 38.9L396.9 30L410.4 21.1L424 12.3L437.6 3.4L451.1 -5.5L464.7 -14.4L478.2 -23.2L491.8 -32.1L505.3 -41L518.9 -49.9L532.4 -58.8L546 -67.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L71.6 247.6L85.1 243.1L98.7 238.7L112.2 234.2L125.8 229.8L139.3 225.3L152.9 220.9L166.4 216.5L180 212.1L193.6 207.6L207.1 203.2L220.7 198.7L234.2 194.3L247.8 189.8L261.3 185.4L274.9 181L288.4 176.5L302 172.1L315.6 167.6L329.1 163.2L342.7 158.8L356.2 154.3L369.8 149.9L383.3 145.5L396.9 141L410.4 136.6L424 132.1L437.6 127.7L451.1 123.2L464.7 118.8L478.2 114.4L491.8 109.9L505.3 105.5L518.9 101.1L532.4 96.6L546 92.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L71.6 250.2L85.1 248.4L98.7 246.7L112.2 244.9L125.8 243.1L139.3 241.3L152.9 239.6L166.4 237.8L180 236L193.6 234.2L207.1 232.5L220.7 230.7L234.2 228.9L247.8 227.1L261.3 225.3L274.9 223.6L288.4 221.8L302 220L315.6 218.2L329.1 216.5L342.7 214.7L356.2 212.9L369.8 211.1L383.3 209.4L396.9 207.6L410.4 205.8L424 204L437.6 202.3L451.1 200.5L464.7 198.7L478.2 196.9L491.8 195.2L505.3 193.4L518.9 191.6L532.4 189.8L546 188.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Drinks nothing</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Drinks 50%</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">Drinks 80%</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Share of body mass lost over a long session for a made-up runner (65 kg, 1.2 L of sweat an hour) who drinks nothing, half or 80% of the sweat rate. The dashed line is the 2% guide. Worked out with the formula copied from the tool; an estimate, not medical advice.</figcaption></figure>
<!-- /fig:loss -->

Drinking nothing, this runner reaches the 2% line after about 65 minutes. Drinking half the sweat rate pushes that to about 130 minutes, and drinking 80% keeps the loss near 1.1% even after 3 hours. While checking, we also fixed a small wording slip in the tool: a weight change of exactly zero used to be described as a gain; it now reads as 0% lost.

## Where it is used

- **Endurance sport.** Marathon runners and cyclists test their sweat rate in training to plan drinks for race day.
- **Team sports.** Coaches weigh players before and after practice to spot those who finish far behind.
- **Hot jobs.** Roofers, farm workers and kitchen staff can use the same sum to plan water breaks.
- **School science.** The method is a simple lesson in conservation of mass: what goes in and out must balance.

## Common mistakes

- **Weighing in sweaty clothes.** Wet kit holds a lot of water and hides part of the loss. Towel off and weigh in the same light clothing.
- **Forgetting the drinks.** Leaving out what you drank makes your sweat rate look smaller than it is.
- **Testing once.** Sweat rate changes with heat, humidity and effort. Test in the conditions you will race or work in.
- **Drinking the whole sweat rate.** Aiming for zero loss can lead to over-drinking on long, slow days. Use a share and drink to thirst on easy sessions.

## Questions people ask

**Why do some people sweat far more than others?** Body size, fitness, heat acclimatisation and genes all play a part, which is why a personal test beats a general rule.

**Does sweat rate change as I get fitter?** It often rises with fitness and with getting used to heat, so retest after a few weeks of training.

**Should I add salt?** Heavy, salty sweaters may need sodium as well as water in long events. The calculator counts fluid only; ask a sports dietitian or doctor.
