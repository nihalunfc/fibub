---
title: "What CLB levels are, and why one language score can mean two levels"
seoTitle: "What Are CLB Levels? How Language Scores Map to Canada"
summary: "How Canada turns IELTS, CELPIP, PTE Core, TEF and TCF scores into CLB levels, why each skill has its own table, and why the lowest skill matters."
tools: [clb-converter, crs-calculator, ielts-band-calculator, citizenship-days]
updated: 2026-12-08
sources:
  - "IRCC, language testing equivalency tables on canada.ca, Express Entry language requirements (checked 2026-12-08 through a stored copy of the page). Levels shown are CLB 4 to 10 or higher; TEF is shown up to 9 or higher. The TEF figures on that page are listed under the older scoring column. Tables can change: check the official source."
---

Canadian immigration forms ask for a "CLB level", yet every language test reports in its own units. This article explains the idea behind the numbers and shows how to read the [[clb-converter]], whether you are sizing up your chances with the [[crs-calculator]], reading an IELTS result with the [[ielts-band-calculator]], or planning the years ahead with [[citizenship-days]].

## What it is

The **Canadian Language Benchmarks (CLB)** are a national scale describing how well someone uses English, and **NCLC** (Niveaux de compétence linguistique canadiens) is the French twin. Each language skill, speaking, listening, reading and writing, gets its own level on the scale, usually written from 1 to 12. Programs ask for a minimum level in each skill, such as CLB 7.

A test score is not a CLB level, so IRCC publishes **equivalency tables**: for each test and each skill, the range of scores that counts as each level. The tables are not simple rescalings. They are set by comparing what the tests measure, so the same IELTS band can be a different CLB level in a different skill. IELTS General Training 7.0 is CLB 9 in speaking and reading, CLB 7 in listening and CLB 9 in writing.

The accepted tests are IELTS General Training, CELPIP General, PTE Core, TEF Canada and TCF Canada. Academic IELTS is not on the list for Express Entry.

## How to use it

1. Open the converter and choose the test you took.
2. Type the four scores from your result sheet. IELTS goes in half bands; the others in whole numbers.
3. Read the level shown for each skill and the lowest one.
4. Open the full table to see the score ranges, and how many more points a skill needs for the next level.
5. Copy the result into your notes.

## A worked example

A candidate took PTE Core and scored speaking 79, listening 68, reading 62 and writing 72. The table gives speaking CLB 8 (76 to 83), listening CLB 7 (60 to 70), reading CLB 7 (60 to 68) and writing CLB 7 (69 to 78). The lowest skill is CLB 7. A French test works the same way: TEF Canada 360 in speaking, 290 in listening, 240 in reading and 340 in writing gives NCLC 8, 8, 8 and 7.

## Checked with the tools

Both worked examples were run through `convert()` in `src/lib/everyday/clb-converter.ts`, which gave 8, 7, 7, 7 for PTE Core and 8, 8, 8, 7 for TEF. The chart plots `levelOf()` for every IELTS band from 3.5 to 9, one line for each skill.

<!-- fig:bands -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The same IELTS band gives different CLB levels by skill: band 7 is CLB 7 in listening, CLB 9 in speaking and CLB 9 in reading." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>IELTS band to CLB level, by skill</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">IELTS band to CLB level, by skill</text><line x1="58" x2="546" y1="242.4" y2="242.4" style="stroke:var(--line)"/><text x="52" y="246.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="64.8" y2="64.8" style="stroke:var(--line)"/><text x="52" y="68.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="102.4" x2="102.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="102.4" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="191.1" x2="191.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="191.1" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="279.8" x2="279.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="279.8" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="368.5" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="457.3" x2="457.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="457.3" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">IELTS band</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">CLB level (3 = below 4)</text><path d="M58 272L102.4 242.4L146.7 242.4L191.1 212.8L235.5 183.2L279.8 153.6L324.2 124L368.5 94.4L412.9 64.8L457.3 64.8L501.6 64.8L546 64.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L102.4 272L146.7 242.4L191.1 212.8L235.5 183.2L279.8 153.6L324.2 153.6L368.5 153.6L412.9 124L457.3 94.4L501.6 64.8L546 64.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 242.4L102.4 212.8L146.7 212.8L191.1 183.2L235.5 183.2L279.8 153.6L324.2 124L368.5 94.4L412.9 94.4L457.3 64.8L501.6 64.8L546 64.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L102.4 242.4L146.7 242.4L191.1 212.8L235.5 183.2L279.8 153.6L324.2 124L368.5 94.4L412.9 64.8L457.3 64.8L501.6 64.8L546 64.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Speaking</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">Listening</text><line x1="232.4" x2="244.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="248.4" y="40" style="fill:var(--muted)">Reading</text><line x1="308.8" x2="320.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="324.8" y="40" style="fill:var(--muted)">Writing</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From levelOf() in the CLB converter, using the IRCC equivalency table for IELTS General Training (checked 2026-12-08 through a stored copy of the page). The lines do not sit on top of each other: listening and reading climb at different bands. Check the official source.</figcaption></figure>
<!-- /fig:bands -->

The lines separate: listening needs 7.5 for CLB 8, while speaking and writing reach it at 6.5. If you plan a retake, aim at the skill whose step is closest.

## Where it is used

A language result is only useful once it is a number the program understands, and that is where mistakes happen: people compare a 7 from one test with a 7 from another, though a 7 can be a different level in each. CLB levels turn up in Express Entry and the points system, in provincial nominee programs, in the language requirement for the Federal Skilled Trades Program, and in citizenship applications. Employers and colleges also quote them. If you are comparing programs, note the level each one asks for in each skill, then check each skill against your own scores. If one skill is below the line, work out how many points it needs and whether a retake of that skill alone, if the test allows it, is cheaper than retaking everything. Keep a copy of the result sheet with your notes.

## Common mistakes

- **Using the average.** Programs look at each skill, and the lowest often decides.
- **Using the wrong test type.** IELTS Academic and IELTS General Training are different results.
- **Mixing scoring scales.** TEF Canada has older and newer scoring columns; check which one your result letter uses.
- **Assuming the table never changes.** Check the official source before you rely on it.
- **Reading a half band as a round number.** An IELTS 6.5 and a 6.0 can be a full CLB level apart.

## Questions people ask

**Is CLB 12 the maximum?** On the benchmarks, yes, but the IRCC page opened lists up to 10 or higher, so the converter stops there.

**How old can my result be?** Rules on age of results vary by program. Check the official source.

**Can I combine two tests?** Not usually for one language in one application. Check the official source.
