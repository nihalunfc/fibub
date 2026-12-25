---
title: "How tape-measure fractions work: sixteenths, rounding and decimal feet"
seoTitle: "Tape measure fractions: sixteenths, rounding, decimals"
summary: "How feet, inches and fractions fit together, why answers round to the nearest sixteenth, and how to move between tape readings, decimal feet and millimetres."
tools: [feet-inches-calculator, fraction-calculator, cut-list, board-foot-calculator]
updated: 2026-12-08
sources:
  - "Standard arithmetic. 1 inch = 25.4 mm exactly and 1 foot = 12 inches (the international yard and pound agreement of 1959). No outside rates or rules; not re-opened, so check the official source (NIST) if you need a citation."
---

Imperial measurements are easy to read and awkward to calculate. A board is 5 feet 3 and a half inches, the cut is 2 feet 7 and three quarters inches, and the sum has three kinds of numbers in it. This guide explains how those parts fit, so the answers from the feet and inches tool make sense. For the fractions alone use the [[fraction-calculator]], to plan the cuts use the [[cut-list]] tool, and to price the wood use the [[board-foot-calculator]].

## What it is

A length in feet and inches has three parts: **feet** (12 inches each), **whole inches**, and a **fraction of an inch**. On a tape measure the fraction is a count of tiny steps: halves, quarters, eighths and sixteenths, and on good tapes thirty-seconds. The tool turns everything into **inches** first, does the sum, then writes the result back.

**Total inches = feet × 12 + inches + fraction.** So 5' 3 1/2" is 5 × 12 + 3 + 0.5 = 63.5 inches.

Going back, divide by 12 for feet, keep the remainder as inches, and round the leftover fraction to the nearest step you choose. A fraction is reduced, so 8/16 is written 1/2. Metric follows from **1 inch = 25.4 mm exactly**, so 63.5 inches is 1,612.9 mm.

**Rounding** is the cost of fitting an answer to a tape. Divide a foot by 7 and you get 1.7142857 inches, which no mark on a tape matches. The nearest sixteenth is 1 11/16" (1.6875 in), 0.68 mm short; rounding to eighths gives 1 3/4", 0.91 mm long.

## How to use it

1. Type the first length: 5' 3 1/2" or 5 ft 3 1/2 in. A bare number is inches.
2. Pick + − × or ÷.
3. For add and subtract, type a second length. For multiply and divide, type a plain number.
4. Choose how finely to round: 1/16 suits most work.
5. Read the tape-style answer, then the decimal feet, inches, metres and millimetres.
6. Use "Use as first length" to carry a result into the next step.

## A worked example

You are fitting five equal shelf supports along an 8' 1/4" board. The board is 96.25 inches, and divided by 5 each is **1' 7 1/4"** (19.25 in, 488.95 mm). A rail of 9' 10 3/4" less a 4' 6 5/8" offcut leaves **5' 4 1/8"** (64.125 in or 5.3438 ft). Three posts of 2' 4 3/8" each total **7' 1 1/8"** (85.125 in, about 2,162.2 mm).

## Checked with the tools

Every number was run through `calc()` in `src/lib/everyday/feet-inches-calculator.ts`, the same code as the page. The three examples came back exact, and one foot divided by 7 gave 1 11/16" at sixteenths (0.68 mm off) and 1 3/4" at eighths (0.91 mm off).

To see how much rounding can matter, the chart divides one foot by every whole number from 1 to 400 and records the worst gap at each tape step.

<!-- fig:round -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Rounding to the nearest 1/2 inch can be up to 6.35 mm off, 1/16 inch up to 0.794 mm and 1/64 inch up to 0.198 mm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How far rounding can move a length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How far rounding can move a length</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">32</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">64</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Tape reads to 1/n inch (n)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Worst gap (mm)</text><path d="M58 68.8L155.6 160.4L253.2 206.2L350.8 229.1L448.4 240.5L546 246.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 68.8L155.6 160.4L253.2 206.2L350.8 229.1L448.4 240.5L546 246.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Largest gap found</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="222.4" y="40" style="fill:var(--muted)">Half a step (the limit)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From calc() in the feet and inches calculator: 1 foot divided by every whole number from 1 to 400, rounded at each tape-measure step, and the biggest gap to the exact length. The gap never passes half a step, so each finer step cuts the worst error in half.</figcaption></figure>
<!-- /fig:round -->

The worst gap follows half a step: about 6.35 mm at halves and about 0.2 mm at sixty-fourths. Each finer step halves the worst-case error. For furniture, sixteenths (up to 0.8 mm) are plenty; for fine joinery, go finer.

## Where it is used

- **Woodwork and carpentry.** Adding offcuts and splitting a board into equal parts.
- **Building plans and framing.** US plans are in feet and inches, parts catalogues in millimetres.
- **Sewing and upholstery.** Hems and panels in inches and eighths.
- **Pipework and fencing.** Spacing posts or pipe runs along a given length.

## Common mistakes

- **Writing 5.3 for 5' 3".** 5.3 feet is 5' 3.6". Use the inches symbol, not a decimal point.
- **Adding fractions with different bottoms.** 3/8 + 1/4 is 5/8, not 4/12.
- **Rounding before adding.** Round at the end; rounding each part can drift by a sixteenth or more.
- **Forgetting the saw kerf.** The blade removes 3 mm or more, so each cut is shorter than the sum.

## Questions people ask

**Why sixteenths and not decimals?** Tape measures are marked in halves, so the fractions line up with the marks you can see.

**Is the metric answer exact?** Yes, 25.4 mm per inch is a definition. It is the rounded fraction that is not exact.

**Can I multiply feet by feet?** That gives square feet, an area. The tool multiplies a length by a plain number.
