---
title: "How HIIT intervals work: work-to-rest ratios, Tabata and EMOM explained"
seoTitle: "How HIIT intervals work: ratios, Tabata and EMOM"
summary: "What work and rest ratios do, how Tabata, EMOM and 30/30 differ, and how to plan rounds and sets so a session fits the time you have."
tools: [hiit-timer, timer-alarm, heart-rate-zones, study-timer]
updated: 2026-12-08
sources:
  - "Tabata pattern: 20 seconds of work, 10 seconds of rest, 8 rounds, from Tabata I et al. (1996), Medicine and Science in Sports and Exercise 28(10): 1327-1330. Other patterns are common training habits, not rules. Not re-opened 2026-12-08; check the original paper or a coach."
  - "Session lengths are standard arithmetic from the timer's own plan builder. This is general fitness timing, not medical advice."
---

Interval training means alternating hard effort with easy recovery, and the timing is most of the method. This guide explains the ideas behind the pattern names you see in workout apps, so the [[hiit-timer]] settings make sense. If you only need a single countdown, the [[timer-alarm]] does it, and the [[heart-rate-zones]] page helps you judge how hard "hard" should be. For focus work with the same rhythm of effort and break, the [[study-timer]] applies it to the desk.

## What it is

High-intensity interval training (HIIT) is a pattern of short bursts at a high effort with recovery in between. Three numbers describe it: how long you work, how long you rest and how many times you repeat. Writing them as "work / rest" is the usual shorthand.

- **Tabata** is 20 seconds of work and 10 seconds of rest, 8 times, so a round pair takes 30 seconds and the whole block 4 minutes. It comes from a 1996 study on fit athletes, and the hard part is the effort, not the clock.
- **30/30** gives equal work and rest, easier to start with because breathing settles each time.
- **40/20** keeps rest short and pushes the work share to two thirds.
- **EMOM** means "every minute on the minute": you begin a task at the start of each minute and rest in whatever time is left, so the faster you finish, the longer you rest.

A **set** is a group of rounds. Several sets with a longer break between them let you do more total work at a good effort than one long block would.

## How to use it

1. Pick a preset that matches the time you have, or type your own work and rest seconds.
2. Set the rounds, and add sets if you want a longer session.
3. Leave a get-ready of 10 seconds so you can get in position before the first work step.
4. Switch on beeps, spoken cues and the screen-on option you want, then press Start.
5. Use Pause if you need a break and Skip step to move on.
6. Read the whole-session time under the clock before you begin, so it fits.

## A worked example

You have 20 minutes and want to hard-train in 40/20 blocks. One round is 60 seconds. Six rounds make a 6:00 set, minus the final rest of 20 seconds, so 5:40. Three sets with 60-second breaks add 2 minutes: 3 x 5:40 + 2 x 1:00 = 19:00, and with a 10-second get-ready the timer shows 19:10, which contains 12:00 of actual work (18 rounds x 40 seconds).

## Checked with the tools

Every length above comes from the timer's own plan builder (`buildPlan()` in `src/lib/everyday/hiit-timer.ts`) run in Node: Tabata gives 4:00 with its 10-second get-ready and 2:40 of work, the 40/20 session gives 19:10 and 12:00 of work, and 8 rounds of 30/30 take 7:30 with the last rest left out. The chart plots how session length grows as you add rounds for three patterns.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With the last rest left out, 8 rounds of 20 s work and 10 s rest take 3 minutes 50 seconds; 8 rounds of 30/30 take 7 minutes 30; 8 rounds of 40/20 take 7 minutes 40." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How long a session lasts by number of rounds</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How long a session lasts by number of rounds</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="160.7" x2="160.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="160.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="289.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="417.6" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rounds in one set</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Session length (minutes)</text><line x1="237.8" x2="237.8" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="241.8" y="62" text-anchor="start" style="fill:var(--muted)">8 rounds</text><path d="M58 248.7L83.7 243.6L109.4 238.6L135.1 233.5L160.7 228.5L186.4 223.4L212.1 218.4L237.8 213.3L263.5 208.3L289.2 203.2L314.8 198.2L340.5 193.1L366.2 188.1L391.9 183L417.6 178L443.3 172.9L468.9 167.9L494.6 162.8L520.3 157.8L546 152.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 247L83.7 236.9L109.4 226.8L135.1 216.7L160.7 206.6L186.4 196.5L212.1 186.4L237.8 176.3L263.5 166.2L289.2 156.1L314.8 146L340.5 135.9L366.2 125.8L391.9 115.6L417.6 105.6L443.3 95.4L468.9 85.4L494.6 75.3L520.3 65.1L546 55.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 245.2L83.7 235.1L109.4 225L135.1 214.9L160.7 204.8L186.4 194.7L212.1 184.6L237.8 174.5L263.5 164.4L289.2 154.3L314.8 144.2L340.5 134.1L366.2 124L391.9 113.9L417.6 103.8L443.3 93.7L468.9 83.6L494.6 73.5L520.3 63.4L546 53.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">20 s work, 10 s rest</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">30 s work, 30 s rest</text><line x1="398" x2="410" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="414" y="40" style="fill:var(--muted)">40 s work, 20 s rest</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Session length from buildPlan() in the HIIT timer for three work and rest patterns, with no get-ready, one set, and no rest after the last round. Equal work and rest gives the steepest climb per round; Tabata is the shortest.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Home workouts** where a clear clock replaces counting in your head.
- **Group classes and circuits**, with a loud cue and a big display for the room.
- **Cardio on a bike or rower**, where the work step is a faster pace.
- **Strength finishers**, such as a few rounds of kettlebell swings at the end of a session.

## Common mistakes

- **Making work too long to keep it hard.** If you cannot keep the effort up, shorten the work step instead of dropping the rest.
- **Skipping the warm-up.** Do a few easy minutes first; a get-ready countdown is not a warm-up.
- **Counting the rest as part of the work.** A 40/20 round is 60 seconds, not 40.
- **Forgetting the set break.** With more than one set, plan for the longer pause.
- **Ignoring the body.** Stop if you feel pain or dizzy, and ask a doctor before hard exercise if you have a health condition. This is not medical advice.

## Questions people ask

**Does the last rest count?** Many plans drop it because the session is over. The timer can add it back with the checkbox.

**Is a longer rest bad?** No. Rest sets how hard you can make the next work step.

**Can I do this walking?** Yes; for beginners a fast-walk and slow-walk interval counts, and the timer works the same.
