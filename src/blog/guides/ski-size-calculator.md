---
title: "How long should your skis be? Height, ability and terrain explained"
seoTitle: "How long should your skis be? Height, ability, terrain"
summary: "Why ski length follows height, ability, weight and terrain, how pole length is chosen, and how children's skis differ, with a worked example."
tools: [ski-size-calculator, snowboard-size-calculator, helmet-size, clothing-size-converter]
updated: 2026-12-08
sources:
  - "Ski length: REI Expert Advice, How to Choose Downhill Skis (rei.com/learn/expert-advice/downhill-skis.html): tips between chin and top of head; example 178 cm skier 165 / 175 / 185 cm for beginner / intermediate / expert; heavier skiers longer, lighter shorter; shorter skis for moguls and trees, longer for powder and speed; under-6s tips just below the chin, under-12s middle or upper face. Checked 2026-12-08."
  - "The exact offsets (-13, -3 and +7 cm from height), the 5 cm style and weight steps, the reference weight (body-mass index 22) and the pole rule (70% of height, to the nearest 5 cm) are fibub's own rounding of those rules and of widely used pole advice, not from a published table. Ski makers and shops publish their own charts; sizes vary by brand, so check the official source. Not confirmed against one maker."
---

Walk into a ski shop and the first question is "how tall are you, and how well do you ski?" This guide explains why, so that the [[ski-size-calculator]] makes sense. If you also ride, the [[snowboard-size-calculator]] works on the same ideas; then check your [[helmet-size]] and use the [[clothing-size-converter]] for the rest of the kit.

## What it is

A ski works like a lever and a spring. A **longer ski** is more stable at speed and floats better in soft snow, because it spreads your weight over more surface. A **shorter ski** is easier to turn and lighter to swing, which is why beginners, mogul skiers and tree skiers choose shorter.

So four things set the length:

- **Height.** The starting point. Stood on their tails, the tips of adult skis reach somewhere between your chin and the top of your head.
- **Ability.** Beginners go shorter, experts longer. A simple pattern: for a 178 cm skier, 165, 175 and 185 cm for beginner, intermediate and expert.
- **Weight.** A heavier skier bends the ski more and sinks further, so goes longer; a lighter skier goes shorter.
- **Terrain.** Park, moguls and trees: shorter. Powder and open runs: longer.

For children the tips should not quite reach the chin under age 6, and should reach the middle or upper face under 12. **Poles** are about 70% of your height, rounded to the nearest 5 cm; check by turning the pole upside down and holding it under the basket, when your forearm should be level.

## How to use it

1. Type your height and, if you like, your weight, in cm and kg or feet, inches and lb.
2. For a child under 12, type their age.
3. Pick your ability and the kind of skiing you do most.
4. Read the length, the range around it and the pole length.
5. Copy the result for the shop, then ask about the ski's width and rocker, which change how it feels.

## A worked example

A 165 cm, 58 kg intermediate who likes the park and moguls. The starting point is 165 - 3 = 162 cm for an intermediate. Park and moguls take off 5 cm, giving 157 cm with a range of 152 to 162 cm. A skier of 165 cm normally weighs about 60 kg, so 58 kg is within 15% and the weight does not change it. Poles: 165 x 0.7 = 115.5, so 115 cm.

Now a 190 cm, 95 kg expert skiing all-mountain: 190 + 7 = 197 cm, and the skier is heavier than usual for the height (about 79 kg), so add 5 cm: 202 cm and poles of 135 cm.

## Checked with the tools

These numbers come from the tool's own code (`src/lib/everyday/ski-size-calculator.ts`): `skiSize(165, 58, 30, 'intermediate', 'park')` gave 157 cm (152 to 162) and poles 115 cm; `skiSize(190, 95, 30, 'expert', 'allmountain')` gave 202 cm and 135 cm poles, with the heavier-skier note.

The chart uses the same code for skiers of average weight from 150 to 200 cm tall. The three ability lines run 10 cm apart, so moving one level up adds as much length as 10 cm of height.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="All-mountain ski length against height 150 to 200 cm for beginner, intermediate and expert skiers of average weight; at 178 cm: 165, 175 and 185 cm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ski length by height and ability</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ski length by height and ability</text><line x1="58" x2="546" y1="251.6" y2="251.6" style="stroke:var(--line)"/><text x="52" y="255.6" text-anchor="end" style="fill:var(--muted)">140</text><line x1="58" x2="546" y1="195" y2="195" style="stroke:var(--line)"/><text x="52" y="199" text-anchor="end" style="fill:var(--muted)">160</text><line x1="58" x2="546" y1="138.3" y2="138.3" style="stroke:var(--line)"/><text x="52" y="142.3" text-anchor="end" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">170</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">190</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Height (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Ski length (cm)</text><path d="M58 260.1L106.8 245.9L155.6 231.8L204.4 217.6L253.2 203.5L302 189.3L350.8 175.2L399.6 161L448.4 146.8L497.2 132.7L546 118.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 231.8L106.8 217.6L155.6 203.5L204.4 189.3L253.2 175.2L302 161L350.8 146.8L399.6 132.7L448.4 118.5L497.2 104.4L546 90.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 203.5L106.8 189.3L155.6 175.2L204.4 161L253.2 146.8L302 132.7L350.8 118.5L399.6 104.4L448.4 90.2L497.2 76.1L546 61.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Beginner</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">Intermediate</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="270" y="40" style="fill:var(--muted)">Expert</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Ski length for an all-mountain skier of typical weight, from the tool's own code. The three lines sit 10 cm apart: ability moves you along the range, height sets the range.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Renting or buying** for a holiday, to know what to ask for.
- **Family trips,** to size children who grow each season.
- **Second-hand buying,** where you cannot try the ski.
- **Choosing a second pair,** for example a longer powder ski.

## Common mistakes

- **Going too short as a beginner.** Short skis turn easily but wobble at speed. Stay in the range.
- **Ignoring the ski's shape.** A wide rockered powder ski is often longer than a narrow carving ski for the same skier.
- **Buying big for a growing child.** Long skis are hard to control. Use the age guide.
- **Skipping the pole check.** Poles that are too long raise your shoulders.

## Questions people ask

**Do men and women need different lengths?** The method is the same, but many makers sell women's skis that are lighter and softer. Choose by the maker's chart.

**Does weight matter more than height?** For stiff skis, weight matters a lot. For most people, height first and weight as an adjustment works well.

**Are the numbers exact?** No. Ski sizes vary by brand.

Not professional ski-fitting advice.
