---
title: "How many balusters does a railing need, and why must the gaps be even?"
seoTitle: "How many balusters does a railing need?"
summary: "How the 4 inch sphere rule, baluster width and rail length decide the count and the gap, with a worked deck example. Check your local building code."
tools: [baluster-spacing, deck-calculator, stair-calculator, fraction-calculator]
updated: 2026-12-08
sources:
  - "The 4 in (100 mm) sphere rule is the common residential guard requirement (for example the International Residential Code, section R312). Not re-opened on 2026-12-08: it varies by country, state and city, and stairs, tall drops and commercial buildings can differ. Check your local building code and the official source."
  - "The spacing is plain arithmetic: n balusters of width w in a clear run L leave n + 1 equal gaps, g = (L - n x w) / (n + 1). No outside rates."
---

A railing looks simple until you have a pile of spindles and a gap at the end that is too wide or too narrow. This article explains the rule behind the count, why equal gaps matter and how to mark them out. The baluster spacing tool does the sums; the [[deck-calculator]] helps with the boards and joists under your rail, the [[stair-calculator]] with the steps, and the [[fraction-calculator]] with tape-measure fractions.

## What it is

A **baluster** (also called a spindle or picket) is the upright between the top rail and the bottom rail. Building codes in many places say a guard must stop a child from slipping through, and they test it with a **sphere rule**: a ball of 4 inches (100 mm) must not pass between balusters. That is a common residential rule, but not a universal one, so check your local building code. Some places add a rule for the triangle where a stair meets the bottom rail, and some use different numbers for public buildings.

The arithmetic is short. If the clear run between two posts is **L**, each baluster is **w** wide and you use **n** of them, there are **n + 1** gaps (one on each side of every baluster, including next to the posts). Each gap is **g = (L - n x w) / (n + 1)**. For the gap to be strictly less than the limit **G**, you need **n** to be more than **(L - G) / (w + G)**. The tool takes the next whole number up. The distance between the centres of two neighbours, the **on-centre spacing**, is **w + g**.

## How to use it

1. Measure the clear opening between the posts, along the rail, in inches or millimetres.
2. Measure the width of one baluster. A real 2x2 is 1 1/2 in (38 mm), not 2 in.
3. Leave the limit at 4 in (100 mm) unless your local code says otherwise.
4. Read the count, the gap and the on-centre spacing. Choose "extra balusters" if you want a tighter look.
5. Open the list of marks. Measure each centre from the left post and make a pencil mark, or cut a spacer block the exact gap long and use it between balusters.
6. Fix the first baluster, then use the spacer along the rail, and check that the last gap matches.

## A worked example

A deck rail has **72 in** clear between posts and uses 1 1/2 in balusters. With 12 balusters the gap would be (72 - 18) / 13 = 4.15 in, which lets a 4 in sphere pass. With 13 balusters the wood takes 19.5 in, the remaining 52.5 in is shared by 14 gaps, so each gap is **3.75 in (3 3/4 in)** and the on-centre spacing is **5 1/4 in**. The first centre is 3.75 + 0.75 = **4 1/2 in** from the post. One extra baluster (14) gives gaps of 3.4 in, about 3 3/8 in.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/baluster-spacing.ts`) in Node: `balusterPlan(72, 1.5, 4)` gave 13 balusters, a gap of 3.75 in, on-centre 5.25 in and a first centre at 4.5 in; one extra gave 14 balusters and a 3.4 in gap; `inchesText()` printed those as 3 3/4, 5 1/4 and 3 3/8. In millimetres, 1,829 mm of rail with 38 mm balusters and a 100 mm limit gave 13 balusters and 95.4 mm gaps.

The chart asks the same code for the gap at every rail length from 20 in to 120 in. The gap rises as the rail gets longer, then drops each time one more baluster is needed. It never touches the 4 in line.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The gap climbs towards 4 in as the rail grows, then drops each time one more baluster is added; it never reaches 4 in." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gap between balusters as the rail gets longer</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gap between balusters as the rail gets longer</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Clear length between posts (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gap (in)</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="69.7" text-anchor="end" style="fill:var(--muted)">4 in limit</text><path d="M58 80.8L62.9 124L67.8 114.1L72.6 104.3L77.5 94.4L82.4 84.5L87.3 119.9L92.2 111.7L97 103.4L101.9 95.2L106.8 87L111.7 78.8L116.6 109.9L121.4 102.8L126.3 95.8L131.2 88.8L136.1 81.7L141 108.6L145.8 102.4L150.7 96.2L155.6 90.1L160.5 83.9L165.4 77.7L170.2 102.1L175.1 96.6L180 91.1L184.9 85.6L189.8 80.1L194.6 101.8L199.5 96.9L204.4 91.9L209.3 87L214.2 82.1L219 77.1L223.9 97.1L228.8 92.6L233.7 88.1L238.6 83.6L243.4 79.2L248.3 97.3L253.2 93.2L258.1 89.1L263 84.9L267.8 80.8L272.7 76.7L277.6 93.7L282.5 89.9L287.4 86.1L292.2 82.3L297.1 78.5L302 94.1L306.9 90.5L311.8 87L316.6 83.5L321.5 79.9L326.4 76.4L331.3 91.1L336.2 87.8L341 84.5L345.9 81.2L350.8 78L355.7 91.6L360.6 88.5L365.4 85.5L370.3 82.4L375.2 79.3L380.1 76.2L385 89.2L389.8 86.3L394.7 83.3L399.6 80.5L404.5 77.6L409.4 89.8L414.2 87L419.1 84.2L424 81.5L428.9 78.8L433.8 76L438.6 87.6L443.5 85.1L448.4 82.5L453.3 79.8L458.2 77.3L463 88.2L467.9 85.8L472.8 83.3L477.7 80.8L482.6 78.4L487.4 75.9L492.3 86.4L497.2 84L502.1 81.7L507 79.4L511.8 77L516.7 87L521.6 84.8L526.5 82.5L531.4 80.3L536.2 78L541.1 75.8L546 85.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 154.8L62.9 142.5L67.8 130.2L72.6 117.8L77.5 105.5L82.4 93.2L87.3 80.8L92.2 143.7L97 133.9L101.9 124L106.8 114.1L111.7 104.3L116.6 94.4L121.4 84.5L126.3 136.3L131.2 128.1L136.1 119.9L141 111.7L145.8 103.4L150.7 95.2L155.6 87L160.5 78.8L165.4 124L170.2 116.9L175.1 109.9L180 102.8L184.9 95.8L189.8 88.8L194.6 81.7L199.5 120.9L204.4 114.7L209.3 108.6L214.2 102.4L219 96.2L223.9 90.1L228.8 83.9L233.7 77.7L238.6 113L243.4 107.6L248.3 102.1L253.2 96.6L258.1 91.1L263 85.6L267.8 80.1L272.7 111.7L277.6 106.7L282.5 101.8L287.4 96.9L292.2 91.9L297.1 87L302 82.1L306.9 77.1L311.8 106L316.6 101.6L321.5 97.1L326.4 92.6L331.3 88.1L336.2 83.6L341 79.2L345.9 105.5L350.8 101.4L355.7 97.3L360.6 93.2L365.4 89.1L370.3 84.9L375.2 80.8L380.1 76.7L385 101.2L389.8 97.5L394.7 93.7L399.6 89.9L404.5 86.1L409.4 82.3L414.2 78.5L419.1 101.1L424 97.6L428.9 94.1L433.8 90.5L438.6 87L443.5 83.5L448.4 79.9L453.3 76.4L458.2 97.7L463 94.4L467.9 91.1L472.8 87.8L477.7 84.5L482.6 81.2L487.4 78L492.3 97.8L497.2 94.7L502.1 91.6L507 88.5L511.8 85.5L516.7 82.4L521.6 79.3L526.5 76.2L531.4 95L536.2 92.1L541.1 89.2L546 86.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1 1/2 in balusters (2x2)</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">3 1/2 in balusters (2x4 flat)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The gap the tool gives for rails from 20 in to 120 in, for two baluster widths. Each drop is where one more baluster is added; the dashed line is the 4 in sphere limit. Recomputed from the tool's own code.</figcaption></figure>
<!-- /fig:gap -->

## Where it is used

- **Decks and porches.** The most common use, with posts about 6 ft apart.
- **Stair rails.** The same arithmetic works on the level length, though stairs often have extra rules, so check your code.
- **Balconies and mezzanines.** Often with metal pickets and a strict inspection.
- **Garden gates and fences.** Not usually regulated, but even gaps look better.

## Common mistakes

- **Using the nominal width.** A 2x2 is 1 1/2 in, not 2 in. Measure one.
- **Measuring from post centre to post centre.** Use the clear opening, face to face.
- **Rounding the gap up.** A gap of exactly 4 in still lets the sphere through, so stay under.
- **Spacing by eye.** Small errors add up and the last gap ends up odd.
- **Skipping the code check.** Rules differ, and an inspector can ask you to redo a rail.

## Questions people ask

**Why do the end gaps matter as much as the others?** A child can reach the gap next to a post as easily as any other, so the sphere rule applies to it too.

**Can I make the gaps smaller than the limit?** Yes. More balusters give a tighter rail, at the cost of more wood and time.

**What about a sloping stair rail?** Use the level (horizontal) length and the same method, then check the code for stairs, which can have other limits.
