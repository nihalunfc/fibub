---
title: "What sleep efficiency means, and what a two-week sleep log can show"
summary: "How time in bed, time asleep and sleep efficiency are worked out from a sleep log, and why the numbers are only estimates. Not medical advice."
tools: [sleep-diary, sleep-calculator, screen-break-planner, habit-tracker]
updated: 2026-12-06
sources:
  - "Sleep efficiency = time asleep / time in bed, as used in sleep diaries. These numbers are estimates from what you remember, not measurements, and not medical advice."
  - "NHS, Insomnia, 'See a GP if' advice: https://www.nhs.uk/conditions/insomnia/ (checked 2026-12-08). It says to see a GP if changing your sleeping habits has not helped, or if you have had trouble sleeping for months. Talk to a doctor about any sleep worry; this article gives no target or diagnosis."
---

If you feel tired and cannot say why, a sleep diary is a calm place to start: a week or two of simple notes about your nights. This article explains the numbers a sleep diary produces and what they can and cannot tell you. It is general information, not medical advice. To plan a bedtime around sleep cycles, use the [[sleep-calculator]]. To cut screen time before bed, try the [[screen-break-planner]], and to keep a daily routine going, the [[habit-tracker]].

## What it is

A diary records, each morning, a few things from memory: when you got into bed, how long it took to fall asleep, how long you were awake in the night in total, and when you got up. From those:

- **Time in bed** = get-up time minus bed time. If you get up at a clock time earlier than you got in, the night crossed midnight, so 23:00 to 07:00 is 8 hours.
- **Time asleep** = time in bed - minutes to fall asleep - minutes awake in the night.
- **Sleep efficiency** = time asleep / time in bed x 100.

Efficiency answers "how much of my time in bed was I actually asleep?". It does not say whether you slept enough. A person can spend 5 hours in bed at 100% efficiency and still be short of sleep.

Everything comes from memory, and people misjudge how long they lay awake. Treat the figures as a rough picture, never a measurement or a diagnosis.

## How to use it

1. Choose the first night and 7 or 14 nights.
2. Each morning enter the bed time and get-up time, minutes to fall asleep, total minutes awake in the night, and how many times you woke.
3. Leave a night blank to skip it; blank nights are not counted.
4. Read the averages for time in bed, time asleep, efficiency and wake-ups.
5. Print only the results table if you want to bring it to an appointment.

## A worked example

Three nights.

- Night 1: in bed 23:00, out 07:00 = 480 minutes. 20 to fall asleep, 40 awake. Asleep 420 minutes (7 h 00 min). Efficiency 420 / 480 = **87.5%**.
- Night 2: 23:30 to 06:30 = 420 minutes, minus 30 and 60 = 330 minutes. Efficiency **78.6%**.
- Night 3: 22:45 to 06:45 = 480 minutes, minus 15 and 30 = 435 minutes. Efficiency **90.6%**.

The average of the three nightly efficiencies is **85.6%**. Adding all the sleep (1,185 minutes) and dividing by all the time in bed (1,380 minutes) gives 85.9%, which is the "overall" figure, slightly different because longer nights weigh more.

## Checked with the tools

The worked example was run through the diary's own code (`night()` and `summary()` in `src/lib/sleep-diary.ts`). It gave 87.5%, 78.57% and 90.63% for the nights, an average of 85.57% and an overall 85.87%. These match the hand sums.

The chart shows how efficiency changes as the minutes awake in the night grow from 0 to 120, for 7, 8 and 9 hours in bed (with 20 minutes to fall asleep). The same hour awake costs a shorter night more.

<!-- fig:eff -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 20 minutes to fall asleep and an hour awake, efficiency is 81 % for 7 hours in bed, 83.3 % for 8 hours and 85.2 % for 9 hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Sleep efficiency by minutes awake in the night</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Sleep efficiency by minutes awake in the night</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Minutes awake in the night</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Sleep efficiency (%)</text><path d="M58 69.4L62.1 70.2L66.1 71L70.2 72.2L74.3 73L78.3 74.2L82.4 75L86.5 75.9L90.5 77.1L94.6 77.9L98.7 78.7L102.7 79.9L106.8 80.7L110.9 81.9L114.9 82.7L119 83.5L123.1 84.7L127.1 85.6L131.2 86.4L135.3 87.6L139.3 88.4L143.4 89.6L147.5 90.4L151.5 91.2L155.6 92.4L159.7 93.2L163.7 94.4L167.8 95.2L171.9 96.1L175.9 97.3L180 98.1L184.1 98.9L188.1 100.1L192.2 100.9L196.3 102.1L200.3 102.9L204.4 103.7L208.5 104.9L212.5 105.8L216.6 106.6L220.7 107.8L224.7 108.6L228.8 109.8L232.9 110.6L236.9 111.4L241 112.6L245.1 113.4L249.1 114.6L253.2 115.4L257.3 116.3L261.3 117.5L265.4 118.3L269.5 119.1L273.5 120.3L277.6 121.1L281.7 122.3L285.7 123.1L289.8 123.9L293.9 125.1L297.9 126L302 126.8L306.1 128L310.1 128.8L314.2 130L318.3 130.8L322.3 131.6L326.4 132.8L330.5 133.6L334.5 134.8L338.6 135.6L342.7 136.5L346.7 137.7L350.8 138.5L354.9 139.3L358.9 140.5L363 141.3L367.1 142.5L371.1 143.3L375.2 144.1L379.3 145.3L383.3 146.2L387.4 147L391.5 148.2L395.5 149L399.6 150.2L403.7 151L407.7 151.8L411.8 153L415.9 153.8L419.9 155L424 155.8L428.1 156.7L432.1 157.9L436.2 158.7L440.3 159.5L444.3 160.7L448.4 161.5L452.5 162.7L456.5 163.5L460.6 164.3L464.7 165.5L468.7 166.4L472.8 167.2L476.9 168.4L480.9 169.2L485 170.4L489.1 171.2L493.1 172L497.2 173.2L501.3 174L505.3 175.2L509.4 176L513.5 176.9L517.5 178.1L521.6 178.9L525.7 179.7L529.7 180.9L533.8 181.7L537.9 182.9L541.9 183.7L546 184.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 67L62.1 67.8L66.1 68.6L70.2 69.4L74.3 70.2L78.3 71L82.4 71.8L86.5 72.6L90.5 73.4L94.6 74.2L98.7 75L102.7 76.3L106.8 77.1L110.9 77.9L114.9 78.7L119 79.5L123.1 80.3L127.1 81.1L131.2 81.9L135.3 82.7L139.3 83.5L143.4 84.3L147.5 85.1L151.5 86.4L155.6 87.2L159.7 88L163.7 88.8L167.8 89.6L171.9 90.4L175.9 91.2L180 92L184.1 92.8L188.1 93.6L192.2 94.4L196.3 95.2L200.3 96.5L204.4 97.3L208.5 98.1L212.5 98.9L216.6 99.7L220.7 100.5L224.7 101.3L228.8 102.1L232.9 102.9L236.9 103.7L241 104.5L245.1 105.3L249.1 106.6L253.2 107.4L257.3 108.2L261.3 109L265.4 109.8L269.5 110.6L273.5 111.4L277.6 112.2L281.7 113L285.7 113.8L289.8 114.6L293.9 115.4L297.9 116.7L302 117.5L306.1 118.3L310.1 119.1L314.2 119.9L318.3 120.7L322.3 121.5L326.4 122.3L330.5 123.1L334.5 123.9L338.6 124.7L342.7 125.5L346.7 126.8L350.8 127.6L354.9 128.4L358.9 129.2L363 130L367.1 130.8L371.1 131.6L375.2 132.4L379.3 133.2L383.3 134L387.4 134.8L391.5 135.6L395.5 136.9L399.6 137.7L403.7 138.5L407.7 139.3L411.8 140.1L415.9 140.9L419.9 141.7L424 142.5L428.1 143.3L432.1 144.1L436.2 144.9L440.3 145.7L444.3 147L448.4 147.8L452.5 148.6L456.5 149.4L460.6 150.2L464.7 151L468.7 151.8L472.8 152.6L476.9 153.4L480.9 154.2L485 155L489.1 155.8L493.1 157.1L497.2 157.9L501.3 158.7L505.3 159.5L509.4 160.3L513.5 161.1L517.5 161.9L521.6 162.7L525.7 163.5L529.7 164.3L533.8 165.1L537.9 165.9L541.9 167.2L546 168" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 64.9L62.1 65.8L66.1 66.6L70.2 67.4L74.3 67.8L78.3 68.6L82.4 69.4L86.5 70.2L90.5 71L94.6 71.8L98.7 72.6L102.7 73L106.8 73.8L110.9 74.6L114.9 75.5L119 76.3L123.1 77.1L127.1 77.9L131.2 78.3L135.3 79.1L139.3 79.9L143.4 80.7L147.5 81.5L151.5 82.3L155.6 82.7L159.7 83.5L163.7 84.3L167.8 85.1L171.9 86L175.9 86.8L180 87.6L184.1 88L188.1 88.8L192.2 89.6L196.3 90.4L200.3 91.2L204.4 92L208.5 92.8L212.5 93.2L216.6 94L220.7 94.8L224.7 95.7L228.8 96.5L232.9 97.3L236.9 98.1L241 98.5L245.1 99.3L249.1 100.1L253.2 100.9L257.3 101.7L261.3 102.5L265.4 102.9L269.5 103.7L273.5 104.5L277.6 105.3L281.7 106.2L285.7 107L289.8 107.8L293.9 108.2L297.9 109L302 109.8L306.1 110.6L310.1 111.4L314.2 112.2L318.3 113L322.3 113.4L326.4 114.2L330.5 115L334.5 115.9L338.6 116.7L342.7 117.5L346.7 118.3L350.8 118.7L354.9 119.5L358.9 120.3L363 121.1L367.1 121.9L371.1 122.7L375.2 123.1L379.3 123.9L383.3 124.7L387.4 125.5L391.5 126.4L395.5 127.2L399.6 128L403.7 128.4L407.7 129.2L411.8 130L415.9 130.8L419.9 131.6L424 132.4L428.1 133.2L432.1 133.6L436.2 134.4L440.3 135.2L444.3 136.1L448.4 136.9L452.5 137.7L456.5 138.5L460.6 138.9L464.7 139.7L468.7 140.5L472.8 141.3L476.9 142.1L480.9 142.9L485 143.3L489.1 144.1L493.1 144.9L497.2 145.7L501.3 146.6L505.3 147.4L509.4 148.2L513.5 148.6L517.5 149.4L521.6 150.2L525.7 151L529.7 151.8L533.8 152.6L537.9 153.4L541.9 153.8L546 154.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">7 h in bed</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">8 h in bed</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="270" y="40" style="fill:var(--muted)">9 h in bed</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Efficiency from night() with 20 minutes to fall asleep, bed time 23:00, and 7, 8 or 9 hours in bed, as the minutes awake run from 0 to 120. The same time awake costs a shorter night more. These are made-up nights to show the maths, not a target, and the real numbers are only estimates from memory, not medical advice.</figcaption></figure>
<!-- /fig:eff -->

## Where it is used

- **Before a doctor visit.** A printed table is easier to discuss than a vague memory.
- **Testing a change.** Compare two weeks, before and after changing a routine, such as a screen-free hour.
- **Spotting a pattern.** Several nights of long delays to fall asleep stand out on paper.
- **Shift work and travel.** A log shows how long it takes to settle after a change.

## Common mistakes

- **Reading efficiency as a score to chase.** Needs differ, and the number is an estimate. This page sets no target.
- **Writing the diary late in the day.** Fill it in soon after waking, while the night is fresh.
- **Counting the same wake-up twice.** Minutes awake in the night are one total, and wake-ups are the count of times.
- **Letting minutes exceed time in bed.** If falling-asleep and awake minutes add up to the whole night, the page asks you to check them.

## Questions people ask

**Is a low number a sign of a sleep disorder?** No. One number from memory cannot diagnose anything. Talk to a doctor about any sleep worry.

**When should I see a doctor?** The NHS says to see a GP if changing your sleeping habits has not helped, or if you have had trouble sleeping for months (source above, checked 2026-12-08). Check the official source for your country.

**Why 7 or 14 nights?** A single night varies too much to say much. A week or two shows the pattern.
