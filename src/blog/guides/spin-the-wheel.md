---
title: "Is a name wheel really fair? How random picks and equal slices work"
seoTitle: "Is a spin wheel really random? Fair picks explained"
summary: "Why equal slices give equal chances, how a browser makes a fair random pick, and why removing winners gets everyone a turn far sooner than leaving names on."
tools: [spin-the-wheel, group-maker, classroom-timer, random-number-generator]
updated: 2026-12-06
sources:
  - "Standard probability, no outside rates: each of n equal slices has a 1 in n chance per spin; the chance of being picked at least once in k spins with replacement is 1 - (1 - 1/n)^k. Random numbers come from the browser's crypto.getRandomValues (W3C Web Cryptography API)."
---

Teachers, team leaders and friends deciding where to eat all use a name wheel for the same reason: nobody can say the choice was rigged. This article explains why the wheel is fair, what "random" means when a computer picks, and how the "Remove the winner" box changes who gets a turn and when. It is for classrooms, clubs and anyone running a fair draw for turns or tasks; it is a chooser for turns, not a game of chance. To split a class into teams instead of picking one name, use the [[group-maker]]; to give each person the same time once picked, run the [[classroom-timer]]; and to draw plain numbers, try the [[random-number-generator]].

## What it is

**Equal slices mean equal chances.** The wheel splits 360 degrees evenly between the names. With *n* names, each slice is 360 ÷ *n* degrees and each name has a 1 in *n* chance on every spin. Five names get 72 degrees and 20% each; 25 names get 14.4 degrees and 4% each.

**The animation does not decide anything.** The pick is made first, by the browser's cryptographic random number generator (`crypto.getRandomValues`), the same kind of generator used to make security keys. Only then is the wheel turned, and it is drawn so that it stops somewhere inside the chosen slice. If your device is set to reduce motion, there is no spin at all: the pick simply appears.

**Avoiding a hidden bias.** A computer makes random whole numbers between 0 and 4,294,967,295. Turning that into "one of 7 names" by taking the remainder would favour the first few names very slightly, because 4,294,967,296 does not divide evenly by 7. The wheel throws away the few numbers at the very top of the range that would cause this, and draws again. That way every name has exactly the same chance.

**With or without replacement.** If names stay on the wheel, every spin starts fresh, so the same person can be picked twice in a row and someone else may wait a long time. The chance that one particular person has been picked at least once after *k* spins is:

1 − (1 − 1/n)^k

With "Remove the winner" ticked, the winner leaves the wheel, the slices of the rest grow, and after *n* spins every name has been picked exactly once.

## How to use it

1. Type or paste names into **Names or choices, one per line**. Blank lines are ignored, and a name typed twice gets two slices.
2. Read the line under the wheel: how many names, each one's chance and slice size.
3. Tick **Remove the winner after each spin** if everyone should have one turn before anyone has two.
4. Press **Spin** or tap the wheel. The pick appears in large text and at the top of the **History**.
5. Press **Put everyone back** to return removed names, **Copy result** to copy the latest pick, and **Clear history** to start a fresh list.

## A worked example

A teacher has a class of **25** and wants every student to answer one question.

- **At the start:** each student has a 1 in 25 chance, **4%**, and a slice of **14.4 degrees**.
- **After 10 spins with "Remove the winner":** 15 names are left. Each now has a 1 in 15 chance, which the wheel shows rounded as **7%**, and a slice of **24 degrees**. After 25 spins everyone has answered once and the wheel is empty.
- **If the box is left unticked:** after 25 spins, any one student has a 1 − (24/25)^25 = **64%** chance of having been picked, so on average about **9 students** (25 × 36%) are still waiting for their first turn while others have gone twice.

## Checked with the tools

Spin the wheel keeps its code inside its page file, `src/tools/spin-the-wheel/Tool.astro`, so the script `scripts/blog-figures/spin-the-wheel-guide.mjs` copies its `rand()` function and its chance line and runs them in Node. The chance line gave "1 in 25 chance (4%), a slice of 14.4 degrees" and "1 in 15 chance (7%), a slice of 24 degrees", as above. As a fairness check the script spun a 7-name wheel 70,000 times with the copied `rand()`: in our run every name came up between 9,941 and 10,081 times, within about 1% of the 10,000 expected.

<!-- fig:turns -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="After 25 spins: certain with "Remove the winner", 63.96% if names stay on the wheel." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A class of 25: has a given student had a turn yet?</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A class of 25: has a given student had a turn yet?</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Spins so far</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Chance picked at least once (%)</text><path d="M58 252L67.8 243.9L77.5 235.8L87.3 227.8L97 219.7L106.8 211.6L116.6 203.5L126.3 195.4L136.1 187.4L145.8 179.3L155.6 171.2L165.4 163.1L175.1 155L184.9 147L194.6 138.9L204.4 130.8L214.2 122.7L223.9 114.6L233.7 106.6L243.4 98.5L253.2 90.4L263 82.3L272.7 74.2L282.5 66.2L292.2 58.1L302 50L311.8 50L321.5 50L331.3 50L341 50L350.8 50L360.6 50L370.3 50L380.1 50L389.8 50L399.6 50L409.4 50L419.1 50L428.9 50L438.6 50L448.4 50L458.2 50L467.9 50L477.7 50L487.4 50L497.2 50L507 50L516.7 50L526.5 50L536.2 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L67.8 243.9L77.5 236.2L87.3 228.7L97 221.6L106.8 214.7L116.6 208.1L126.3 201.8L136.1 195.7L145.8 189.9L155.6 184.3L165.4 178.9L175.1 173.8L184.9 168.8L194.6 164.1L204.4 159.5L214.2 155.1L223.9 150.9L233.7 146.9L243.4 143L253.2 139.3L263 135.7L272.7 132.3L282.5 129L292.2 125.8L302 122.8L311.8 119.9L321.5 117.1L331.3 114.4L341 111.8L350.8 109.4L360.6 107L370.3 104.7L380.1 102.5L389.8 100.4L399.6 98.4L409.4 96.5L419.1 94.6L428.9 92.8L438.6 91.1L448.4 89.5L458.2 87.9L467.9 86.4L477.7 84.9L487.4 83.5L497.2 82.2L507 80.9L516.7 79.7L526.5 78.5L536.2 77.3L546 76.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Remove the winner</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">Keep everyone on</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Chance that one particular student out of 25 has been picked at least once, after each spin. With "Remove the winner" ticked everyone is picked within 25 spins; with names left on, about 9 students on average are still waiting after 25 spins. Worked out from the tool's equal slices (1 in n per spin).</figcaption></figure>
<!-- /fig:turns -->

The chart shows the difference "Remove the winner" makes. With names left on, even after 50 spins one student in eight (13%) has still not been picked.

## Where it is used

- **Classrooms.** Cold-calling for answers, choosing who reads next, or picking a helper, without anyone feeling singled out.
- **Meetings.** Choosing who gives their update first, or who takes notes this week.
- **Clubs and games.** Deciding turn order, teams' first pick, or which challenge comes next.
- **Everyday choices.** Where to eat, which film to watch, or which chore to do first.

## Common mistakes

- **Leaving names on when you want everyone to have a turn.** Tick "Remove the winner", or some people may wait a long time.
- **Typing a name twice by accident.** Duplicates get two slices and double the chance. Check the count under the wheel.
- **Reading meaning into a streak.** Three picks in a row from one side of the room are normal with random picks; streaks happen.
- **Thinking a faster or longer spin changes the odds.** The pick is made before the wheel moves.

## Questions people ask

**Can a teacher secretly choose the winner?** Not with this wheel: the pick comes from the browser's random generator, and the animation only shows it.

**What if someone is absent?** Delete their line before spinning, or tick "Remove the winner" and remove them by hand.

**Is a wheel fairer than drawing names from a hat?** Both are fair if done well. A hat needs well-folded slips and a good shake; the wheel does the mixing for you and keeps a history.
