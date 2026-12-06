---
title: "Box, 4-7-8 or resonance breathing: how the slow-breathing patterns differ"
seoTitle: "Box vs 4-7-8 vs resonance breathing: how they differ"
summary: "How the popular slow-breathing patterns are built, how many breaths a minute each gives, why the out-breath matters, and how to build your own."
tools: [breathing-exercise, sleep-calculator, study-timer, eye-break-timer]
updated: 2026-12-06
sources:
  - "Coherent or resonance breathing at about 5.5 to 6 breaths a minute: Lehrer PM, Gevirtz R (2014). Heart rate variability biofeedback: how and why does it work? Frontiers in Psychology 5: 756."
  - "4-7-8 breathing: popularised by Andrew Weil, MD (drweil.com). Box breathing (equal four-count sides) is a widely taught relaxation pattern. Neither is a medical treatment; the timings here are fibub's own pacer, checked 2026-12-05."
---

At rest, most adults take somewhere around 12 to 20 breaths a minute without thinking about it. Slow-breathing exercises bring that down to 3 to 6 by giving each breath a fixed rhythm. This article explains how the common patterns are put together, what the numbers mean and how to read the pacer. It is general information, not medical advice; the timings are a guide, and if you have a heart or lung condition, are pregnant, or feel unwell while practising, stop and talk to a doctor. To plan a calmer bedtime, use the [[sleep-calculator]]; to put short breaks between work blocks, the [[study-timer]]; and to rest your eyes at the same time, the [[eye-break-timer]].

## What it is

Every pattern is a **cycle of four parts**: breathe in, hold with full lungs, breathe out, and rest with empty lungs. Any part except in and out can be zero. Two numbers follow from the four times:

- **Cycle length** = in + hold + out + rest, in seconds.
- **Breaths a minute** = 60 ÷ cycle length.

The patterns on the tool, in those terms:

- **Box breathing**: 4 + 4 + 4 + 4 = **16 s**, so 60 ÷ 16 = **3.75 breaths a minute** (the page rounds to 3.8). All four sides are equal, like the sides of a square, which makes it easy to count.
- **4-7-8**: 4 + 7 + 8 = **19 s**, about **3.2 a minute**. The out-breath is twice the in-breath and the hold is long. Many people find it hard at first.
- **Coherent (resonance) breathing**: 5.5 + 5.5 = **11 s**, about **5.5 a minute**, with no holds. Research on heart rate variability, such as Lehrer and Gevirtz (2014), describes a "resonance" rate near 5.5 to 6 breaths a minute at which the heart rate's natural rise and fall with each breath becomes largest for many adults.

One more number is worth knowing: the **share of each cycle spent breathing out**. It is 25% for box breathing, 42% for 4-7-8 and 50% for coherent. A long, slow out-breath is the part many people find most calming, which is why custom patterns often make it longer than the in-breath.

## How to use it

1. Sit or lie comfortably and breathe through your nose if you can.
2. Choose a **Pattern**: Box breathing, 4-7-8, Coherent, or My own pattern.
3. For your own pattern, set **Breathe in**, **Hold**, **Breathe out** and **Rest** in seconds (0 to 30; in and out above 0).
4. Set the **Session length** in minutes, and tick **Soft tone** if you want a sound that rises and falls.
5. Press **Start**. Breathe in as the circle grows, hold while it stays full, breathe out as it shrinks.
6. Press **Stop** whenever you like. At the end the page says how many breaths you took.

## A worked example

The tool's own pattern starts at in 4, hold 2, out 6, rest 0.

- Cycle length 4 + 2 + 6 + 0 = **12 seconds**, so 60 ÷ 12 = **5 breaths a minute**.
- A 10-minute session (600 s) holds 600 ÷ 12 = **50 breaths**.
- Three seconds after Start, the screen says **Breathe in** with **1** second left and the circle three quarters full (0.75). At 4.5 s it says **Hold** with 2 s left and the circle full. At 9 s it says **Breathe out**, 3 s left, circle half size.

Drop the hold and lengthen the out-breath to in 4, out 8: still 12 seconds and 5 breaths a minute, but two thirds of each cycle is now breathing out. For comparison, a 3-minute 4-7-8 session ends after **9 whole breaths** (180 ÷ 19 = 9.5), and a 5-minute coherent session after **27** (300 ÷ 11 = 27.3).

## Checked with the tools

All the numbers come from the pacer's own code, `src/lib/everyday/breathing.ts`, run in Node: `cycleLen()` and `breathsPerMin()` for the rates, and `phaseAt()` for what the screen shows at a given second. The session total uses the same rounding as the page, whole breaths only. The chart below plots `phaseAt()`'s circle size for the first 40 seconds of three patterns, which is exactly what the circle on screen follows.

<!-- fig:pacer -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Box breathing rises, holds, falls and rests every 16 s; 4-7-8 holds full for 7 s and falls over 8 s; coherent rises and falls every 11 s with no holds." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What the pacer circle does, second by second</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What the pacer circle does, second by second</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="141" y2="141" style="stroke:var(--line)"/><text x="52" y="145" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Seconds from Start</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Circle size (0 empty, 1 full)</text><path d="M58 232L61.1 220.5L64.1 209.3L67.2 197.8L70.2 186.5L73.3 175L76.3 163.8L79.4 152.3L82.4 141L85.5 129.5L88.5 118.3L91.6 106.8L94.6 95.5L97.7 84L100.7 72.8L103.8 61.3L106.8 50L109.9 50L112.9 50L116 50L119 50L122.1 50L125.1 50L128.1 50L131.2 50L134.3 50L137.3 50L140.4 50L143.4 50L146.5 50L149.5 50L152.6 50L155.6 50L158.6 61.3L161.7 72.8L164.8 84L167.8 95.5L170.9 106.8L173.9 118.3L177 129.5L180 141L183 152.3L186.1 163.8L189.2 175L192.2 186.5L195.3 197.8L198.3 209.3L201.4 220.5L204.4 232L207.5 232L210.5 232L213.6 232L216.6 232L219.7 232L222.7 232L225.8 232L228.8 232L231.9 232L234.9 232L238 232L241 232L244.1 232L247.1 232L250.2 232L253.2 232L256.3 220.5L259.3 209.3L262.4 197.8L265.4 186.5L268.5 175L271.5 163.8L274.5 152.3L277.6 141L280.7 129.5L283.7 118.3L286.8 106.8L289.8 95.5L292.9 84L295.9 72.8L299 61.3L302 50L305 50L308.1 50L311.2 50L314.2 50L317.3 50L320.3 50L323.3 50L326.4 50L329.5 50L332.5 50L335.6 50L338.6 50L341.7 50L344.7 50L347.8 50L350.8 50L353.8 61.3L356.9 72.8L360 84L363 95.5L366.1 106.8L369.1 118.3L372.2 129.5L375.2 141L378.3 152.3L381.3 163.8L384.3 175L387.4 186.5L390.5 197.8L393.5 209.3L396.6 220.5L399.6 232L402.7 232L405.7 232L408.8 232L411.8 232L414.9 232L417.9 232L421 232L424 232L427.1 232L430.1 232L433.2 232L436.2 232L439.3 232L442.3 232L445.4 232L448.4 232L451.5 220.5L454.5 209.3L457.6 197.8L460.6 186.5L463.7 175L466.7 163.8L469.8 152.3L472.8 141L475.9 129.5L478.9 118.3L482 106.8L485 95.5L488.1 84L491.1 72.8L494.2 61.3L497.2 50L500.3 50L503.3 50L506.4 50L509.4 50L512.5 50L515.5 50L518.6 50L521.6 50L524.7 50L527.7 50L530.8 50L533.8 50L536.8 50L539.9 50L543 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L61.1 220.5L64.1 209.3L67.2 197.8L70.2 186.5L73.3 175L76.3 163.8L79.4 152.3L82.4 141L85.5 129.5L88.5 118.3L91.6 106.8L94.6 95.5L97.7 84L100.7 72.8L103.8 61.3L106.8 50L109.9 50L112.9 50L116 50L119 50L122.1 50L125.1 50L128.1 50L131.2 50L134.3 50L137.3 50L140.4 50L143.4 50L146.5 50L149.5 50L152.6 50L155.6 50L158.6 50L161.7 50L164.8 50L167.8 50L170.9 50L173.9 50L177 50L180 50L183 50L186.1 50L189.2 50L192.2 50L195.3 55.6L198.3 61.3L201.4 67.1L204.4 72.8L207.5 78.4L210.5 84L213.6 89.9L216.6 95.5L219.7 101.1L222.7 106.8L225.8 112.6L228.8 118.3L231.9 123.9L234.9 129.5L238 135.4L241 141L244.1 146.6L247.1 152.3L250.2 158.1L253.2 163.8L256.3 169.4L259.3 175L262.4 180.9L265.4 186.5L268.5 192.1L271.5 197.8L274.5 203.6L277.6 209.3L280.7 214.9L283.7 220.5L286.8 226.4L289.8 232L292.9 220.5L295.9 209.3L299 197.8L302 186.5L305 175L308.1 163.8L311.2 152.3L314.2 141L317.3 129.5L320.3 118.3L323.3 106.8L326.4 95.5L329.5 84L332.5 72.8L335.6 61.3L338.6 50L341.7 50L344.7 50L347.8 50L350.8 50L353.8 50L356.9 50L360 50L363 50L366.1 50L369.1 50L372.2 50L375.2 50L378.3 50L381.3 50L384.3 50L387.4 50L390.5 50L393.5 50L396.6 50L399.6 50L402.7 50L405.7 50L408.8 50L411.8 50L414.9 50L417.9 50L421 50L424 50L427.1 55.6L430.1 61.3L433.2 67.1L436.2 72.8L439.3 78.4L442.3 84L445.4 89.9L448.4 95.5L451.5 101.1L454.5 106.8L457.6 112.6L460.6 118.3L463.7 123.9L466.7 129.5L469.8 135.4L472.8 141L475.9 146.6L478.9 152.3L482 158.1L485 163.8L488.1 169.4L491.1 175L494.2 180.9L497.2 186.5L500.3 192.1L503.3 197.8L506.4 203.6L509.4 209.3L512.5 214.9L515.5 220.5L518.6 226.4L521.6 232L524.7 220.5L527.7 209.3L530.8 197.8L533.8 186.5L536.8 175L539.9 163.8L543 152.3L546 141" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L61.1 223.8L64.1 215.4L67.2 207.2L70.2 198.9L73.3 190.7L76.3 182.3L79.4 174.1L82.4 165.8L85.5 157.6L88.5 149.2L91.6 141L94.6 132.8L97.7 124.4L100.7 116.2L103.8 107.9L106.8 99.7L109.9 91.3L112.9 83.1L116 74.8L119 66.6L122.1 58.2L125.1 50L128.1 58.2L131.2 66.6L134.3 74.8L137.3 83.1L140.4 91.3L143.4 99.7L146.5 107.9L149.5 116.2L152.6 124.4L155.6 132.8L158.6 141L161.7 149.2L164.8 157.6L167.8 165.8L170.9 174.1L173.9 182.3L177 190.7L180 198.9L183 207.2L186.1 215.4L189.2 223.8L192.2 232L195.3 223.8L198.3 215.4L201.4 207.2L204.4 198.9L207.5 190.7L210.5 182.3L213.6 174.1L216.6 165.8L219.7 157.6L222.7 149.2L225.8 141L228.8 132.8L231.9 124.4L234.9 116.2L238 107.9L241 99.7L244.1 91.3L247.1 83.1L250.2 74.8L253.2 66.6L256.3 58.2L259.3 50L262.4 58.2L265.4 66.6L268.5 74.8L271.5 83.1L274.5 91.3L277.6 99.7L280.7 107.9L283.7 116.2L286.8 124.4L289.8 132.8L292.9 141L295.9 149.2L299 157.6L302 165.8L305 174.1L308.1 182.3L311.2 190.7L314.2 198.9L317.3 207.2L320.3 215.4L323.3 223.8L326.4 232L329.5 223.8L332.5 215.4L335.6 207.2L338.6 198.9L341.7 190.7L344.7 182.3L347.8 174.1L350.8 165.8L353.8 157.6L356.9 149.2L360 141L363 132.8L366.1 124.4L369.1 116.2L372.2 107.9L375.2 99.7L378.3 91.3L381.3 83.1L384.3 74.8L387.4 66.6L390.5 58.2L393.5 50L396.6 58.2L399.6 66.6L402.7 74.8L405.7 83.1L408.8 91.3L411.8 99.7L414.9 107.9L417.9 116.2L421 124.4L424 132.8L427.1 141L430.1 149.2L433.2 157.6L436.2 165.8L439.3 174.1L442.3 182.3L445.4 190.7L448.4 198.9L451.5 207.2L454.5 215.4L457.6 223.8L460.6 232L463.7 223.8L466.7 215.4L469.8 207.2L472.8 198.9L475.9 190.7L478.9 182.3L482 174.1L485 165.8L488.1 157.6L491.1 149.2L494.2 141L497.2 132.8L500.3 124.4L503.3 116.2L506.4 107.9L509.4 99.7L512.5 91.3L515.5 83.1L518.6 74.8L521.6 66.6L524.7 58.2L527.7 50L530.8 58.2L533.8 66.6L536.8 74.8L539.9 83.1L543 91.3L546 99.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Box 4-4-4-4</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">4-7-8</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">Coherent 5.5-5.5</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The size of the breathing circle over the first 40 seconds for three built-in patterns, from the pacer's own phaseAt(). Flat tops are holds with full lungs; flat bottoms are rests.</figcaption></figure>
<!-- /fig:pacer -->

## Where it is used

- **Winding down.** A few minutes before sleep, or after a stressful meeting.
- **Before a test or a talk.** Some people use a short box-breathing round to settle nerves.
- **Biofeedback training.** Coaches and clinicians use paced breathing near 6 a minute while measuring heart rate variability; the pacer gives the rhythm, not the measurement.
- **Meditation and yoga classes.** A steady visual pace helps a group breathe together.

## Common mistakes

- **Breathing too deeply.** Slow does not mean huge. Big breaths at a slow rate can make you light-headed. Keep breaths gentle.
- **Forcing long holds.** If a 7-second hold is a struggle, choose coherent breathing or set the holds to 0. Comfort matters more than the numbers.
- **Comparing patterns by name.** Two patterns with different names can have the same cycle length, as the example shows. Look at the seconds.
- **Expecting a cure.** These are relaxation exercises, not treatment for anxiety, blood pressure or any illness.

## Questions people ask

**What is a normal breathing rate?** Adults at rest commonly breathe roughly 12 to 20 times a minute. Paced patterns are much slower on purpose, for a few minutes at a time.

**Is it better with the circle or the bar?** They show the same timing. The bar appears when your device asks for reduced motion.

**How long should a session be?** Many people start with 3 to 5 minutes. Stop early if you feel dizzy and breathe normally.
