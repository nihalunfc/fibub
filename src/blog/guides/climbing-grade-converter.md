---
title: "How do climbing grades compare? YDS, French, UIAA and V-scale explained"
seoTitle: "How do climbing grades compare? YDS, French, V-scale"
summary: "How climbing grade systems work, why every conversion is approximate, and how rope grades (YDS, French, UIAA, Ewbank) and boulder grades (V and Font) line up."
tools: [climbing-grade-converter, one-rep-max, pace-calculator, unit-converter]
updated: 2026-12-08
sources:
  - "Grade pairs follow the widely printed comparison charts (the grade comparison tables on Wikipedia, 'Grade (climbing)', and UKClimbing's grade conversion chart). The sources were not re-opened on 2026-12-08, so the table was written from memory of those charts; check a current chart and the guidebook for your area. Conversions are approximate, and the Ewbank, UIAA and British columns especially differ between charts by one or two steps."
---

If you have ever tried to compare a French 7a with an American 5.11d, you know climbing grades do not line up neatly. This article explains how the main systems work, why conversion is always approximate, and how to use a chart sensibly. The climbing grade converter does the lookup. To plan strength training for the climbs, see the [[one-rep-max]] tool; for a walk-in or a long day, the [[pace-calculator]]; and for gear weights and lengths, the [[unit-converter]].

## What it is

A **grade** is a label for how hard a route or boulder problem is. Countries grew their own systems, each with its own habits.

- **YDS** (Yosemite Decimal System, USA) writes rope climbs as 5.x. From 5.10 up, each number has letters a to d, so 5.10a is easier than 5.10d, and 5.11a is the next step.
- **French** grades use a number and a letter, 6a, 6a+, 6b, 6b+ and so on. They are common in Europe for sport climbs.
- **UIAA** uses Roman numerals with plus and minus, such as VII or VIII+.
- **Ewbank** is a plain number, used in Australia, New Zealand and South Africa.
- **British** grades have two parts: an adjectival grade such as VS or E3 for how serious the route is, and a technical grade such as 5b for the hardest move. That is why a British grade does not map onto a sport grade exactly.
- For **bouldering**, the **V-scale** (V0, V1, V2...) is used in the USA, and **Fontainebleau** (Font) grades (6A, 6B, 7A...) in Europe.

Every conversion is **approximate**, for three reasons. Grades are opinions. Different rock and climbing styles favour different people. And the systems have different numbers of steps: the V-scale has fewer steps than Font in the middle, so two Font grades can share one V grade.

## How to use it

1. Choose rope climbing or bouldering.
2. Pick the grade system of the grade you have.
3. Pick the grade. The other systems appear, with a range where the match is not one-to-one.
4. Open the chart to see the neighbouring grades.
5. Treat the answer as a guess of about one grade either way and ask local climbers.

## A worked example

You can lead French **6b** on sport routes at home and are going to the USA. The converter gives about **5.10d**, so the 5.10s are a good target, and a 5.11b (about French 6c) is a stretch. In Australia the same 6b is about **Ewbank 21**. For bouldering, a V4 is **Font 6B to 6B+**, while a Font 7A is about **V6**. Going from 6b up to 7a is four steps (6b+, 6c, 6c+, 7a), a big jump.

## Checked with the tools

Every pair above was looked up with the tool's own code (`src/lib/everyday/climbing-grade-converter.ts`) in Node: `findRoutes('french','6b')` returned 5.10d, VII and Ewbank 21; `findRoutes('french','7a')` returned 5.11d, VIII+ and Ewbank 25; `findBoulders('v','V4')` returned Font 6B and 6B+; and `span()` joined those into "6B to 6B+". The table itself comes from published charts that were not re-opened, so it is only as good as those charts.

The first chart plots Ewbank numbers against the French grade steps, from 4a to 9c. The line rises evenly in the middle. The second plots the V grade against the Font grade steps, and its flat spots are the places where two Font grades share one V grade.

<!-- fig:routes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Ewbank rises roughly one number per French half-step from 5c up to 9c." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ewbank number against the French grade</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ewbank number against the French grade</text><line x1="58" x2="546" y1="223.2" y2="223.2" style="stroke:var(--line)"/><text x="52" y="227.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="165" y2="165" style="stroke:var(--line)"/><text x="52" y="169" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="106.8" y2="106.8" style="stroke:var(--line)"/><text x="52" y="110.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="48.6" y2="48.6" style="stroke:var(--line)"/><text x="52" y="52.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="110.3" x2="110.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="110.3" y="251" text-anchor="middle" style="fill:var(--muted)">5a</text><line x1="162.6" x2="162.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="162.6" y="251" text-anchor="middle" style="fill:var(--muted)">6a</text><line x1="267.1" x2="267.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="267.1" y="251" text-anchor="middle" style="fill:var(--muted)">7a</text><line x1="371.7" x2="371.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="371.7" y="251" text-anchor="middle" style="fill:var(--muted)">8a</text><line x1="476.3" x2="476.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="476.3" y="251" text-anchor="middle" style="fill:var(--muted)">9a</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">French grade</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Ewbank grade</text><path d="M58 223.2L75.4 217.4L92.9 205.7L110.3 194.1L127.7 182.5L145.1 176.6L162.6 170.8L180 165L197.4 159.2L214.9 153.4L232.3 147.5L249.7 141.7L267.1 135.9L284.6 130.1L302 124.3L319.4 118.5L336.9 112.6L354.3 106.8L371.7 101L389.1 95.2L406.6 89.4L424 83.5L441.4 77.7L458.9 71.9L476.3 66.1L493.7 60.3L511.1 54.5L528.6 48.6L546 42.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The converter's table: Ewbank number for each rope grade from French 4a to 9c. An approximate chart value, not a measurement.</figcaption></figure>
<!-- /fig:routes -->

<!-- fig:boulders -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The V grade has flat spots where two Font grades share one V grade, for example 6A and 6A+ are both V3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>V grade against the Font grade</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">V grade against the Font grade</text><line x1="58" x2="546" y1="213.2" y2="213.2" style="stroke:var(--line)"/><text x="52" y="217.2" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="163.1" y2="163.1" style="stroke:var(--line)"/><text x="52" y="167.1" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="113" y2="113" style="stroke:var(--line)"/><text x="52" y="117" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="62.9" y2="62.9" style="stroke:var(--line)"/><text x="52" y="66.9" text-anchor="end" style="fill:var(--muted)">15</text><line x1="80.2" x2="80.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="80.2" y="251" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="168.9" x2="168.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="168.9" y="251" text-anchor="middle" style="fill:var(--muted)">6A</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">7A</text><line x1="435.1" x2="435.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="435.1" y="251" text-anchor="middle" style="fill:var(--muted)">8A</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Fontainebleau grade</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">V grade (number)</text><path d="M58 223.2L80.2 223.2L80.2 213.2L102.4 213.2L102.4 213.2L124.5 213.2L124.5 203.1L146.7 203.1L146.7 193.1L168.9 193.1L168.9 183.1L191.1 183.1L191.1 183.1L213.3 183.1L213.3 173.1L235.5 173.1L235.5 173.1L257.6 173.1L257.6 163.1L279.8 163.1L279.8 163.1L302 163.1L302 153L324.2 153L324.2 143L346.4 143L346.4 133L368.5 133L368.5 123L390.7 123L390.7 113L412.9 113L412.9 102.9L435.1 102.9L435.1 92.9L457.3 92.9L457.3 82.9L479.5 82.9L479.5 72.9L501.6 72.9L501.6 62.9L523.8 62.9L523.8 52.8L546 52.8L546 42.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The converter's table for bouldering: the V grade for each Fontainebleau grade (VB shown as -1). Flat steps are Font grades that share one V grade.</figcaption></figure>
<!-- /fig:boulders -->

## Where it is used

- **Trip planning.** Guidebooks abroad use another system.
- **Gyms and training.** Comparing your outdoor and indoor level.
- **Writing and logging.** Keeping a logbook readable for partners from other countries.
- **Judging a competition or routes.** To place a climb on a common scale.

## Common mistakes

- **Treating a conversion as exact.** Expect one grade either way.
- **Comparing sport and trad.** A British E grade includes how bold the route is.
- **Using gym grades as outdoor grades.** Gyms often grade easier or use colours.
- **Mixing boulder and rope scales.** V grades and YDS 5.x are different things.
- **Ignoring local grading habits.** Some areas are known as soft or hard for the grade.

## Questions people ask

**Is French 7a the same as 5.11d?** About, yes, on most charts. Some charts put it at 5.11c or 5.12a.

**Why do some V grades have two Font grades?** The V-scale has fewer steps in the middle, so more than one Font grade fits one V.

**Should I climb at the converted grade straight away?** Warm up on easier routes first, and be ready for the first route to feel harder or easier than the number suggests.
