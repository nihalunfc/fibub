---
title: "How contractions are timed, and what the 5-1-1 rule of thumb means"
summary: "How length and 'time apart' are counted, what the 5-1-1 and 3-1-1 rules of thumb say, and why a timer is a stopwatch, not medical advice. Always follow your midwife."
tools: [contraction-timer, due-date-calculator, pregnancy-week-by-week, sleep-calculator]
updated: 2026-12-06
sources:
  - "UC San Diego Health, When to go to the hospital: contractions about 5 minutes apart, about a minute long, for a couple of hours; waters breaking, bleeding and less baby movement are separate reasons to call. Checked 2026-12-08. The 5-1-1 and 3-1-1 names are common rules of thumb; check your own midwife or maternity unit's advice, which comes first."
---

When labour begins, people are told to time their contractions, but not always how. This guide explains how the numbers are counted and what rules of thumb such as 5-1-1 say, so the figures on a timer make sense. **It is general information, not medical advice, and a timer cannot tell you when to go to hospital.** Always follow the advice of your midwife or maternity unit. If your waters break, you have bleeding, your baby moves less than usual or you are worried, call straight away, whatever the timings show. For the wider picture, see the [[due-date-calculator]] and [[pregnancy-week-by-week]], and use the [[sleep-calculator]] to plan rest in the days around it.

## What it is

A timer records two moments for each contraction: when it starts and when it ends. From those it works out:

- **Length**: end minus start, in seconds.
- **Time apart** (also called the interval or frequency): from the **start** of one contraction to the **start** of the next. This is how most guides count it. A contraction that lasts 60 seconds followed by 4 minutes of rest is 5 minutes apart.
- **Averages** over the hour before your latest contraction, which smooths out the ups and downs.

**5-1-1** is a rule of thumb many services mention: contractions about **5** minutes apart or closer, each about **1** minute long or more, for at least **1** hour. Some units use **3-1-1** for a second or later baby or other circumstances. These are common patterns, not laws. Your own midwife or unit may give a different rule, and theirs comes first.

Early labour contractions are often irregular and shorter. Practice contractions (Braxton Hicks) are also irregular and do not build up. A timer can show whether the pattern is regular, but it cannot tell the difference reliably.

## How to use it

1. Tap Contraction started when a tightening begins.
2. Tap Contraction ended when it eases.
3. Repeat. The page keeps a list and shows the averages for the last hour.
4. Read the pattern note. It needs at least 3 contractions, and about an hour of timings for 5-1-1.
5. Use Remove last if you tapped by mistake. Copy result or Download CSV shares the times with your midwife.
6. Timings are saved on your device only if you tick the box. Otherwise they disappear when you close the page.

## A worked example

Suppose someone times a contraction every 4 minutes, each lasting 70 seconds.

- After **36 minutes** there are 10 contractions: an average length of **1 min 10 s** and an average gap of **4 min 00 s**. The timer says "Not at 5-1-1 yet", with one reason: **only 36 minutes recorded so far**. The length and gaps already fit, but the hour has not passed.
- After **62 minutes** there are 16 contractions in the last hour and a span of 60 minutes. Now the timings match 5-1-1, and the note says to call your midwife or maternity unit as they have advised.

Slower timings give a different answer. Contractions every 8 minutes lasting 45 seconds give "Not at 5-1-1 yet: about 8 minutes apart, lasting about 45 seconds".

## Checked with the tools

We ran made-up timings through the timer's own `lastHour()` and `rule511()` (`src/lib/contraction-timer.ts`): contractions lasting 65 seconds, repeated at gaps from 2 to 10 minutes for two hours, counting those in the hour before the latest.

<!-- fig:count -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="A gap of 2 minutes gives about 31 contractions in an hour, 5 minutes gives 13 and 10 minutes gives 7." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Contractions in the last hour for each gap</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Contractions in the last hour for each gap</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="170.9" y2="170.9" style="stroke:var(--line)"/><text x="52" y="174.9" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="44.6" y2="44.6" style="stroke:var(--line)"/><text x="52" y="48.6" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Time apart, start to start (minutes)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Contractions in the last hour</text><line x1="241" x2="241" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="237" y="44" text-anchor="end" style="fill:var(--muted)">5 min</text><path d="M58 38.3L73.3 63.6L88.5 76.2L103.8 95.1L119 101.4L134.3 114.1L149.5 120.4L164.8 126.7L180 133L195.3 139.3L210.5 145.6L225.8 151.9L241 151.9L256.3 158.3L271.5 164.6L286.8 164.6L302 164.6L317.3 170.9L332.5 170.9L347.8 177.2L363 177.2L378.3 177.2L393.5 177.2L408.8 183.5L424 183.5L439.3 183.5L454.5 183.5L469.8 189.8L485 189.8L500.3 189.8L515.5 189.8L530.8 189.8L546 189.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. lastHour() from the contraction timer on made-up timings: contractions lasting 65 seconds, repeated at each gap for two hours, counting those that start in the hour before the latest. It shows how the count falls as the gap grows. It is not a guide to when to call; follow your midwife's advice.</figcaption></figure>
<!-- /fig:count -->

A 2 minute gap gives 31 contractions in an hour, 5 minutes gives 13 and 10 minutes gives 7. With 65 second contractions, gaps up to 5 minutes pass the 5-1-1 check and gaps of 6 minutes or more do not; for 3-1-1, only gaps up to 3 minutes pass. These are only arithmetic on invented numbers. They say nothing about what is right for you.

## Where it is used

- **At home in early labour.** Keeping a written list is easier than remembering.
- **Phone calls to the maternity unit.** The averages and the CSV give clear facts to share.
- **Antenatal classes.** A timer helps partners practise counting.
- **Checking practice contractions.** A list shows whether they are regular or fade away.

## Common mistakes

- **Counting rest to rest.** "Apart" is from start to start, not from the end of one to the start of the next.
- **Waiting for a rule to be met.** Rules of thumb are not conditions. Call when advised, or when worried.
- **Forgetting the other reasons to call.** Waters breaking, bleeding and less baby movement need a call, whatever the timings.
- **Timing only once.** Look at an hour or more, since single gaps vary.
- **Trusting the list over your body.** If something feels wrong, call.

## Questions people ask

**Why does it need about an hour?** The 5-1-1 rule includes an hour of regular contractions, so a shorter record cannot match it.

**What if I forget to tap the end?** Remove last and enter it again, or note the time for your midwife.

**Does it replace my midwife's advice?** No. It is a stopwatch with arithmetic.
