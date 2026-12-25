---
title: "How time-restricted eating windows are counted (16:8, 18:6 and OMAD)"
summary: "What the numbers in 16:8 and OMAD mean, how a fasting clock counts elapsed and remaining time, and why a timer cannot tell you whether fasting is right for you."
tools: [fasting-timer, calorie-calculator, macro-calculator, water-intake]
updated: 2026-12-06
sources:
  - "Healthdirect Australia, Intermittent fasting (healthdirect.gov.au/intermittent-fasting, checked 2026-12-08): who intermittent fasting is not recommended for and who should talk to a doctor first. Check the official source."
  - "The plan names (16:8 means 16 hours fasting and 8 hours eating in a day) are common usage. Elapsed and remaining time are fibub's own arithmetic. This page is general information, not medical advice."
---

Intermittent fasting plans have names like 16:8 and OMAD, and they all come down to one question: how many hours in a row do you go without eating, and how many do you eat in? This guide explains what the numbers mean and how a fasting timer counts the clock. **It is general information and not medical advice.** Fasting is not suitable for everyone, so talk to your doctor or dietitian first, especially if you take medicine, are pregnant, are under 18, are underweight or have had an eating disorder. If you are planning meals for your eating window, see [[calorie-calculator]] and [[macro-calculator]], and keep an eye on your drinking with [[water-intake]].

## What it is

In a plan written as **F:E**, F is the hours of fasting and E the hours in which you eat, and they add up to 24. 16:8 is 16 hours fasting and 8 eating. 18:6 and 20:4 follow the same pattern. **OMAD** means "one meal a day". The timer treats it as a 23 hour fast with a 1 hour eating window.

The timer does simple arithmetic with three numbers:

- **Start time** s, when you stopped eating.
- **Goal** g, the planned number of hours.
- **Now** t.

Elapsed time is t - s. Remaining time is g hours minus elapsed, never below 0. Progress is elapsed / (g hours) as a percentage, never above 100. The goal time is s + g hours.

Because the page works from your start time, not from a running counter, it is correct when you come back to it.

The timer does not decide how long you should fast, and it does not claim any health benefit. A longer fast is not automatically better or safer. The page allows up to 72 hours for a custom fast, and anything beyond a day needs a doctor's advice.

## How to use it

1. Choose a plan. The line under the buttons shows the fasting and eating hours.
2. If you stopped eating earlier, change the start time to when you really did.
3. Press Start fast. Come back whenever you like.
4. Press End fast when you eat. It goes into History as "done" if you reached the goal, or "short" if you stopped earlier.
5. Tick "keep on this device" only if you want your history saved in this browser. It is off by default.

## A worked example

You finish dinner at 7:00 pm and choose 18:6.

- The goal time is 18 hours later, **1:00 pm the next day**.
- At 6:00 am you are 11 hours in: the timer shows **11:00:00 elapsed and 7:00:00 left**, and the bar is **61.1 percent** full.
- If you end the fast at 11:00 am, that is 16 hours, which is short of 18, so the history says "short".

Compare the same moment on the other plans: 12 hours in, the bar is 75 percent for 16:8, 66.7 percent for 18:6 and 60 percent for 20:4.

## Checked with the tools

We ran the fasting timer's own `percent()` function (`src/lib/everyday/fasting-timer.ts`) every 15 minutes for the four plans over a day.

<!-- fig:bar -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The bar fills in a straight line and stops at 100 percent when the goal hour is reached: 16, 18, 20 or 23 hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Progress bar against the clock</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Progress bar against the clock</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="159.7" x2="159.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="159.7" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="261.3" x2="261.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="261.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Hours since the fast started</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Progress bar (%)</text><line x1="302" x2="302" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="62" text-anchor="start" style="fill:var(--muted)">12 h</text><path d="M58 272L63.1 268.5L68.2 265.1L73.3 261.6L78.3 258.1L83.4 254.7L88.5 251.2L93.6 247.7L98.7 244.3L103.8 240.8L108.8 237.3L113.9 233.8L119 230.4L124.1 226.9L129.2 223.4L134.3 220L139.3 216.5L144.4 213L149.5 209.6L154.6 206.1L159.7 202.6L164.8 199.2L169.8 195.7L174.9 192.2L180 188.8L185.1 185.3L190.2 181.8L195.3 178.3L200.3 174.9L205.4 171.4L210.5 167.9L215.6 164.5L220.7 161L225.8 157.5L230.8 154.1L235.9 150.6L241 147.1L246.1 143.7L251.2 140.2L256.3 136.7L261.3 133.3L266.4 129.8L271.5 126.3L276.6 122.8L281.7 119.4L286.8 115.9L291.8 112.4L296.9 109L302 105.5L307.1 102L312.2 98.6L317.3 95.1L322.3 91.6L327.4 88.2L332.5 84.7L337.6 81.2L342.7 77.8L347.8 74.3L352.8 70.8L357.9 67.3L363 63.9L368.1 60.4L373.2 56.9L378.3 53.5L383.3 50L388.4 50L393.5 50L398.6 50L403.7 50L408.8 50L413.8 50L418.9 50L424 50L429.1 50L434.2 50L439.3 50L444.3 50L449.4 50L454.5 50L459.6 50L464.7 50L469.8 50L474.8 50L479.9 50L485 50L490.1 50L495.2 50L500.3 50L505.3 50L510.4 50L515.5 50L520.6 50L525.7 50L530.8 50L535.8 50L540.9 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L63.1 268.9L68.2 265.8L73.3 262.7L78.3 259.7L83.4 256.6L88.5 253.5L93.6 250.4L98.7 247.3L103.8 244.3L108.8 241.2L113.9 238.1L119 235L124.1 231.9L129.2 228.8L134.3 225.8L139.3 222.7L144.4 219.6L149.5 216.5L154.6 213.4L159.7 210.3L164.8 207.2L169.8 204.2L174.9 201.1L180 198L185.1 194.9L190.2 191.8L195.3 188.8L200.3 185.7L205.4 182.6L210.5 179.5L215.6 176.4L220.7 173.3L225.8 170.3L230.8 167.2L235.9 164.1L241 161L246.1 157.9L251.2 154.8L256.3 151.7L261.3 148.7L266.4 145.6L271.5 142.5L276.6 139.4L281.7 136.3L286.8 133.3L291.8 130.2L296.9 127.1L302 124L307.1 120.9L312.2 117.8L317.3 114.8L322.3 111.7L327.4 108.6L332.5 105.5L337.6 102.4L342.7 99.3L347.8 96.2L352.8 93.2L357.9 90.1L363 87L368.1 83.9L373.2 80.8L378.3 77.8L383.3 74.7L388.4 71.6L393.5 68.5L398.6 65.4L403.7 62.3L408.8 59.3L413.8 56.2L418.9 53.1L424 50L429.1 50L434.2 50L439.3 50L444.3 50L449.4 50L454.5 50L459.6 50L464.7 50L469.8 50L474.8 50L479.9 50L485 50L490.1 50L495.2 50L500.3 50L505.3 50L510.4 50L515.5 50L520.6 50L525.7 50L530.8 50L535.8 50L540.9 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L63.1 269.2L68.2 266.5L73.3 263.7L78.3 260.9L83.4 258.1L88.5 255.4L93.6 252.6L98.7 249.8L103.8 247L108.8 244.3L113.9 241.5L119 238.7L124.1 235.9L129.2 233.2L134.3 230.4L139.3 227.6L144.4 224.8L149.5 222.1L154.6 219.3L159.7 216.5L164.8 213.7L169.8 211L174.9 208.2L180 205.4L185.1 202.6L190.2 199.9L195.3 197.1L200.3 194.3L205.4 191.5L210.5 188.8L215.6 186L220.7 183.2L225.8 180.4L230.8 177.7L235.9 174.9L241 172.1L246.1 169.3L251.2 166.6L256.3 163.8L261.3 161L266.4 158.2L271.5 155.5L276.6 152.7L281.7 149.9L286.8 147.1L291.8 144.4L296.9 141.6L302 138.8L307.1 136L312.2 133.3L317.3 130.5L322.3 127.7L327.4 124.9L332.5 122.1L337.6 119.4L342.7 116.6L347.8 113.8L352.8 111.1L357.9 108.3L363 105.5L368.1 102.7L373.2 99.9L378.3 97.2L383.3 94.4L388.4 91.6L393.5 88.9L398.6 86.1L403.7 83.3L408.8 80.5L413.8 77.8L418.9 75L424 72.2L429.1 69.4L434.2 66.6L439.3 63.9L444.3 61.1L449.4 58.3L454.5 55.6L459.6 52.8L464.7 50L469.8 50L474.8 50L479.9 50L485 50L490.1 50L495.2 50L500.3 50L505.3 50L510.4 50L515.5 50L520.6 50L525.7 50L530.8 50L535.8 50L540.9 50L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L63.1 269.6L68.2 267.2L73.3 264.8L78.3 262.3L83.4 259.9L88.5 257.5L93.6 255.1L98.7 252.7L103.8 250.3L108.8 247.9L113.9 245.4L119 243.1L124.1 240.6L129.2 238.2L134.3 235.8L139.3 233.4L144.4 231L149.5 228.6L154.6 226.2L159.7 223.7L164.8 221.3L169.8 218.9L174.9 216.5L180 214.1L185.1 211.7L190.2 209.3L195.3 206.8L200.3 204.4L205.4 202L210.5 199.6L215.6 197.2L220.7 194.8L225.8 192.4L230.8 189.9L235.9 187.6L241 185.1L246.1 182.7L251.2 180.3L256.3 177.9L261.3 175.5L266.4 173.1L271.5 170.7L276.6 168.2L281.7 165.8L286.8 163.4L291.8 161L296.9 158.6L302 156.2L307.1 153.8L312.2 151.3L317.3 148.9L322.3 146.5L327.4 144.1L332.5 141.7L337.6 139.3L342.7 136.9L347.8 134.4L352.8 132.1L357.9 129.6L363 127.2L368.1 124.8L373.2 122.4L378.3 120L383.3 117.6L388.4 115.2L393.5 112.7L398.6 110.3L403.7 107.9L408.8 105.5L413.8 103.1L418.9 100.7L424 98.3L429.1 95.8L434.2 93.4L439.3 91L444.3 88.6L449.4 86.2L454.5 83.8L459.6 81.4L464.7 78.9L469.8 76.6L474.8 74.1L479.9 71.7L485 69.3L490.1 66.9L495.2 64.5L500.3 62.1L505.3 59.7L510.4 57.2L515.5 54.8L520.6 52.4L525.7 50L530.8 50L535.8 50L540.9 50L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">16:8</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">18:6</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">20:4</text><line x1="222.4" x2="234.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="238.4" y="40" style="fill:var(--muted)">OMAD</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. percent() from the fasting timer for each plan, every 15 minutes over the first 24 hours. This only shows how the timer counts. It says nothing about what a fast does to the body, and it is not medical advice.</figcaption></figure>
<!-- /fig:bar -->

The lines are straight and stop at 100 percent exactly at 16, 18, 20 and 23 hours. At 12 hours the bars read 75 percent (16:8), 66.7 percent (18:6) and 60 percent (20:4), matching the example above. This checks only how the clock counts. It says nothing about what happens to the body.

## Where it is used

- **Planning a routine.** Seeing the end time on the clock makes it easier to plan dinner and breakfast around work.
- **Tracking habits.** The history shows how many fasts were finished and the longest.
- **Talking to a professional.** A record of when you ate can help a doctor or dietitian if they ask for it.
- **Fasting before a medical test.** Follow the instructions you are given and use the clock only as a reminder.

## Common mistakes

- **Starting the clock at the wrong time.** Count from your last food or caloric drink, not from bedtime.
- **Treating the goal as a target to beat.** A longer fast is not better. Stop if you feel unwell.
- **Skipping water and food in the eating window.** The window is for proper meals. Ask a professional how much to drink.
- **Using fasting when it is not suitable.** The list of people who should not fast is on the tool page.
- **Forgetting to end the fast.** The timer keeps counting until you press End fast.

## Questions people ask

**Does it work if I close the page?** Only if you tick the box to keep the fast on this device. Then the start time is saved.

**Why is OMAD 23 hours and not 24?** It leaves a 1 hour eating window. You can type a custom number for any other length.

**Does it tell me how many calories I should eat?** No. Use the calorie tools, and ask a professional.
