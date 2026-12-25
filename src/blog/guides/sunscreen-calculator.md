---
title: "Why most people use half the sunscreen they need"
seoTitle: "Why most people use too little sunscreen"
summary: "The SPF on a bottle is tested at 2 mg per square centimetre. What that means in teaspoons for a child, an adult and a face, and why reapplying matters."
tools: [sunscreen-calculator, uv-index-estimator, water-intake, body-measures]
updated: 2026-12-08
sources:
  - "Mosteller RD. Simplified calculation of body-surface area. N Engl J Med 1987;317:1098 (PubMed record 3657876 checked 2026-12-08; the record shows only the citation): area in m² = square root of (height cm x weight kg / 3600)."
  - "DermNet NZ, Sunscreens, dermnetnz.org/treatments/sunscreens.html, checked 2026-12-08: SPF is measured at 2 mg/cm²; about 35 mL (7 teaspoons) for an average adult; reapply every 2 hours and after swimming, sweating or towelling; apply 20 to 30 minutes before going out."
  - "US FDA, Sunscreen: How to Help Protect Your Skin from the Sun, checked 2026-12-08: at least one ounce for the body, reapply at least every two hours, water resistance labelled 40 or 80 minutes, not recommended for infants under six months."
  - "Rule of nines body-part shares (a standard burn-area approximation), not re-opened on 2026-12-08; 4.5% for the face alone, 1 g per mL and the 5 mL teaspoon are round estimates."
---

An SPF 30 bottle promises a lot, but the number on the label only holds if you put on as much as the lab did. Most people use far less. This guide shows where the right amount comes from and what it looks like on a spoon. It is an estimate, not medical advice. For your own height, weight and day out, use the [[sunscreen-calculator]]; check how strong the sun is with the [[uv-index-estimator]], and plan drinks for a long day outside with [[water-intake]].

## What it is

Sun protection factor is measured by putting a fixed amount of sunscreen on skin and seeing how much longer it takes to redden under a lamp. That fixed amount is 2 milligrams on every square centimetre of skin. It is a thick, even layer, much heavier than the quick smear most people give their arms.

To turn 2 mg per cm² into something you can measure, you need the area of skin. Doctors work out body surface area from height and weight; one widely used formula, from Mosteller in 1987, is the square root of height in centimetres times weight in kilograms, divided by 3600. An average adult has a little under 2 square metres of skin.

Then take the share you will actually cover. A rough guide comes from the "rule of nines" used for burns: each arm is about 9% of the skin, each leg 18%, the front and back of the trunk 18% each, and the head and neck 9%. In a T-shirt and shorts you cover your head, neck, arms and lower legs, about 45%. In a swimsuit you cover almost everything.

Multiply area by share by 2 mg and you have grams, which is roughly millilitres for a lotion.

## How to use it

1. Measure or look up your height and weight.
2. Decide what you will be wearing, and so which parts need sunscreen.
3. Measure the amount once with a teaspoon or a marked cup, so you learn what it looks like in your hand.
4. Note when you will need more: every two hours on land, and as the label says (40 or 80 minutes) when swimming or sweating.

## A worked example

An adult 170 cm tall and 70 kg:

- Skin area: √(170 x 70 / 3600) = 1.82 m², or 18,181 cm².
- Swimsuit, 99% covered: 17,999 cm² x 2 mg = 36.0 g, about 36 mL, 7.2 teaspoons or 1.2 fluid ounces.
- T-shirt and shorts, 45%: 16.4 mL, about 3.3 teaspoons.
- Face and front of the neck alone, 4.5%: 1.6 mL, a third of a teaspoon.
- Out from 10:00 to 16:00 in a swimsuit, reapplying at 12:00 and 14:00: three coats, 108 mL. A 200 mL bottle lasts under two days like that.

The 36 mL lines up with DermNet's "about 35 mL" for an average adult and the FDA's "at least one ounce".

## Checked with the tools

The numbers above were run through `calc()` in `src/lib/everyday/sunscreen-calculator.ts`, the code the tool uses. It gave 1.818 m², 36.0 mL and 7.2 teaspoons for the whole body, 16.4 mL for a T-shirt and shorts, 1.6 mL for the face, and reapply times of 12:00 and 14:00. A 155 cm, 50 kg adult needs 29.1 mL; a 185 cm, 95 kg adult 43.7 mL; a 120 cm, 25 kg child 18.1 mL.

The chart asks the same function for whole-body amounts across weights at three heights.

<!-- fig:amount -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Whole-body sunscreen at 2 mg per square centimetre: 170 cm and 70 kg needs 36 mL; 155 cm and 50 kg 29.1 mL; 185 cm and 95 kg 43.7 mL. The amount rises with the square root of weight." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Sunscreen for the whole body, by weight and height</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Sunscreen for the whole body, by weight and height</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Weight (kg)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">mL each time</text><path d="M58 166.9L88.5 160.6L119 154.7L149.5 148.8L180 143.2L210.5 138.1L241 132.9L271.5 128.1L302 123.6L332.5 118.8L363 114.4L393.5 110.3L424 105.9L454.5 101.8L485 97.7L515.5 94L546 90" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 3"/><path d="M58 171.4L88.5 165.1L119 159.5L149.5 154L180 148.8L210.5 143.6L241 138.8L271.5 134L302 129.5L332.5 125.1L363 121L393.5 117L424 112.9L454.5 108.8L485 105.1L515.5 101.4L546 97.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 175.8L88.5 169.9L119 164.3L149.5 159.2L180 154.3L210.5 149.5L241 144.7L271.5 140.3L302 136.2L332.5 131.8L363 127.7L393.5 124L424 119.9L454.5 116.2L485 112.5L515.5 108.8L546 105.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 3"/><text x="74" y="40" style="fill:var(--muted)">185 cm tall</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">170 cm tall</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="284.4" y="40" style="fill:var(--muted)">155 cm tall</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From calc() in src/lib/everyday/sunscreen-calculator.ts: Mosteller skin area, 99% of it covered (swimsuit), 2 mg per square centimetre, 1 g per mL. An estimate, not medical advice.</figcaption></figure>
<!-- /fig:amount -->

The curves rise more slowly than weight because skin area grows with the square root of height times weight. Doubling weight adds about 40% more skin, not 100%.

## Where it is used

- Packing for a beach trip: three coats a day for a family of four can empty a 200 mL bottle in one day.
- Teaching children how much to use: a teaspoon per arm is easier to remember than milligrams.
- Comparing bottle prices: cost per full application tells you more than cost per bottle.

## Common mistakes

- **Using a thin smear.** DermNet NZ notes that many people put on much less than the test amount, and then get less protection than the label says.
- **Skipping the ears, neck and feet.** They burn easily and are easy to forget.
- **Not reapplying.** Sweat, water and towels wipe sunscreen off; the FDA says reapply at least every two hours.
- **Relying on sunscreen alone.** Shade, hats and clothing do much of the work, especially around midday.

## Questions people ask

**How much for my face?** About a third of a teaspoon (1.6 mL) for the face and front of the neck of an average adult, a little more with ears and the back of the neck.

**Is spray sunscreen measured the same way?** The test amount is the same, but sprays are hard to measure. Spray until the skin glistens, then rub in.

**What about babies?** The FDA says sunscreen is not recommended for babies under six months; keep them in the shade and ask a doctor.

**Is this medical advice?** No. It is an estimate from published formulas. Follow your product's label and ask a doctor or pharmacist about your skin.
